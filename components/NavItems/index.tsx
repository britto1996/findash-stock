"use client";

import { NAV_ITEMS } from "@/app/constants/nav_items";
import { PATH } from "@/app/constants/path";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SearchCommand from "../SearchCommand";
import { useEffect, useState } from "react";
import { Badge } from "../ui/badge";

const NavItems = ({
  initialStocks,
}: {
  initialStocks: StockWithWatchlistStatus[];
}) => {
  const pathname = usePathname();
  const [badgeCount, setBadgeCount] = useState(0);
  const isActive = (path: string) => {
    if (path === PATH.HOME) return pathname === PATH.HOME;
    return pathname.startsWith(path);
  };

  useEffect(() => {
    const saved = localStorage.getItem("badgeCount");
    if (saved !== null) {
      setBadgeCount(JSON.parse(saved));
    }
  }, []);

  return (
    <ul className="flex flex-col sm:flex-row p-2 gap-3 sm:gap-10 font-medium">
      {NAV_ITEMS.map(({ _id, label, href }) => {
        if (href === PATH.SEARCH) {
          return (
            <li key="search-trigger">
              <SearchCommand
                renderAs="text"
                label="Search"
                initialStocks={initialStocks}
                badgeCount={badgeCount}
                setBadgeCount={setBadgeCount}
              />
            </li>
          );
        }
        return (
          <li key={_id}>
            <Link
              href={href}
              className={`hover:text-yellow-500 transition-colors ${isActive(href) ? "text-gray-100" : ""}`}
            >
              {label}
              {badgeCount > 0 && label === "Watchlist" && (
                <Badge variant="secondary" className="ml-1">
                  {badgeCount}
                </Badge>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default NavItems;
