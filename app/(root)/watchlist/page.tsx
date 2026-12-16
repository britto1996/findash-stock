import SearchCommand from "@/components/SearchCommand";
import { WatchlistTable } from "@/components/WatchlistTable";
import { searchStocks } from "@/lib/Actions/finnhub.actions";
import { getWatchListWithData } from "@/lib/Actions/watchlist.actions";
import { Star } from "lucide-react";

export const instant = false;

const WatchList = async () => {
  const watchList = await getWatchListWithData();
  const initialStocks = await searchStocks();

  if (watchList?.length === 0) {
    return (
      <section className="flex watchlist-empty-container">
        <div className="watchlist-empty">
          <Star className="watchlist-star" />
          <h2 className="empty-title">Your Watchlist is Empty</h2>
          <p className="empty-description">
            Start building your watchlist by searching for stocks and clicking
            the star icon to add them.
          </p>
        </div>
        <SearchCommand initialStocks={initialStocks} />
      </section>
    );
  }

  return (
    <section className="watchlist py-4">
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h2 className="watchlist-title">
                    Watchlist
                </h2>
                <SearchCommand initialStocks={initialStocks} />
            </div>
            <WatchlistTable watchlist={watchList} />
        </div>
    </section>
  )
};

export default WatchList;
