"use client";

import { useEffect, useState } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandInput,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Loader2, Star, TrendingUp } from "lucide-react";
import Link from "next/link";
import { searchStocks } from "@/lib/Actions/finnhub.actions";
import { useDebounce } from "@/Hooks/UseDebounce";
import { getCurrentUserEmail } from "@/lib/Actions/user.actions";
import {
  addToWatchList,
  getWatchlistSymbolsByEmail,
  removeFromWatchList,
} from "@/lib/Actions/watchlist.actions";
import { toast } from "../ui/toast";

export default function SearchCommand({
  renderAs = "button",
  label = "Add stock",
  initialStocks,
  setBadgeCount,
}: SearchCommandProps) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [stocks, setStocks] =
    useState<StockWithWatchlistStatus[]>(initialStocks);
  const [watchList, setWatchlist] = useState<Set<string>>(new Set());
  const [email, setEmail] = useState<string | null>(null);
  const [saving, setSaving] = useState<Set<string>>(new Set());
  const [watchlistLoaded, setWatchlistLoaded] = useState(false);
  const isSearchMode = !!searchTerm.trim();
  const displayStocks = isSearchMode ? stocks : stocks?.slice(0, 10);

  useEffect(() => {
    const loadWatchList = async () => {
      try {
        const userEmail = await getCurrentUserEmail();
        if (!userEmail) return;
        setEmail(userEmail);
        const symbols = await getWatchlistSymbolsByEmail(userEmail);
        setWatchlist(new Set(symbols.map((symbol) => symbol.toUpperCase())));
      } catch (error) {
        console.error("Error loading watchlist:", error);
      } finally {
        setWatchlistLoaded(true);
      }
    };
    loadWatchList();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSearch = async () => {
    if (!isSearchMode) return setStocks(initialStocks);

    setLoading(true);
    try {
      const results = await searchStocks(searchTerm.trim());
      setStocks(results);
    } catch {
      setStocks([]);
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = useDebounce(handleSearch, 300);

  useEffect(() => {
    debouncedSearch();
  }, [searchTerm]);

  const handleSelectStock = () => {
    setOpen(false);
    setSearchTerm("");
    setStocks(initialStocks);
  };

  useEffect(() => {
    const loadWatchList = async () => {
      try {
        const userEmail = await getCurrentUserEmail();
        if (!userEmail) return;

        setEmail(userEmail);

        const symbols = await getWatchlistSymbolsByEmail(userEmail);

        setWatchlist(new Set(symbols.map((symbol) => symbol.toUpperCase())));

        // Restore badge count after browser refresh
        setBadgeCount(window.localStorage.getItem("badgeCount"));
      } catch (error) {
        console.error("Error loading watchlist:", error);
      } finally {
        setWatchlistLoaded(true);
      }
    };

    loadWatchList();
  }, [setBadgeCount]);

  const handleWatchlistToggle = async (
    e: React.MouseEvent,
    stock: StockWithWatchlistStatus,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (!email) {
      return;
    }
    const symbol = stock.symbol.toUpperCase();
    if (saving.has(symbol)) return;
    const alreadyAdded = watchList.has(symbol);
    if (alreadyAdded === false) {
      toast.add({
        type: "success",
        description: `${symbol} added to your watchlist.`,
      });
    } else {
      toast.add({
        type: "error",
        description: `${symbol} removed from your watchlist.`,
      });
    }
    setSaving((prev) => new Set(prev).add(symbol));
    try {
      const result = alreadyAdded
        ? await removeFromWatchList(email, symbol)
        : await addToWatchList(email, symbol, stock.name);
       setBadgeCount(result.count);
       window.localStorage.setItem("badgeCount", JSON.stringify(result?.count));
      if (!result.success) {
        return;
      }
      setWatchlist((prev) => {
        const updated = new Set(prev);
        if (alreadyAdded) {
          updated.delete(symbol);
        } else {
          updated.add(symbol);
        }
        return updated;
      });
    } catch (error) {
      console.log("Watchlist update failed:", error);
    } finally {
      setSaving((prev) => {
        const updated = new Set(prev);
        updated.delete(symbol);
        return updated;
      });
    }
  };

  return (
    <>
      {renderAs === "text" ? (
        <span onClick={() => setOpen(true)} className="search-text">
          {label}
        </span>
      ) : (
        <Button onClick={() => setOpen(true)} className="search-btn">
          {label}
        </Button>
      )}
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        className="search-dialog"
      >
        <div className="search-field">
          <CommandInput
            value={searchTerm}
            onValueChange={setSearchTerm}
            placeholder="Search stocks..."
            className="search-input"
          />
          {loading && <Loader2 className="search-loader" />}
        </div>
        <CommandList className="search-list">
          {loading ? (
            <CommandEmpty className="search-list-empty">
              Loading stocks...
            </CommandEmpty>
          ) : displayStocks?.length === 0 ? (
            <div className="search-list-indicator">
              {isSearchMode ? "No results found" : "No stocks available"}
            </div>
          ) : (
            <ul>
              <div className="search-count">
                {isSearchMode ? "Search results" : "Popular stocks"}
                {` `}({displayStocks?.length || 0})
              </div>
              {displayStocks?.map((stock) => {
                const symbol = stock.symbol.toUpperCase();
                const isAdded = watchList.has(symbol);
                const isSaving = saving.has(symbol);
                return (
                  <li
                    key={stock.symbol}
                    className="search-item flex items-center px-4"
                  >
                    <Link
                      href={`/stocks/${stock.symbol}`}
                      onClick={handleSelectStock}
                      className="search-item-link"
                    >
                      <TrendingUp className="h-4 w-4 text-white" />
                      <div className="flex-1">
                        <div className="search-item-name">{stock.name}</div>
                        <div className="text-sm text-gray-500">
                          {stock.symbol} | {stock.exchange} | {stock.type}
                        </div>
                      </div>
                      <Star
                        className={`h-5 w-5 cursor-pointer transition-colors ${
                          isSaving || !watchlistLoaded ? "opacity-50" : ""
                        } ${
                          isAdded
                            ? "fill-yellow-400 text-yellow-400"
                            : "fill-none text-gray-400"
                        }`}
                        onClick={(e) => handleWatchlistToggle(e, stock)}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
