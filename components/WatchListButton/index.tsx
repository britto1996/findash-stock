"use client";

import { useRouter } from "next/navigation";
import { PATH } from "@/app/constants/path";
import { BookMarked } from "lucide-react";

const WatchlistButton = ({
  symbol,
}: WatchlistButtonProps) => {
  const router = useRouter();

  const normalizedSymbol = symbol.toUpperCase();

  const handleClick = async () => {
    router.push(`${PATH.SEARCH}/stocks/${normalizedSymbol}`);
  };

  return (
    <button
      type={"button"}
      className={`watchlist-btn flex items-center justify-center text-gray-400 gap-2`}
      onClick={handleClick}
    >
      <BookMarked className="w-5 h-5" />
      View WatchList
    </button>
  );
};

export default WatchlistButton;
