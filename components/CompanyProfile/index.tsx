"use client";

import { SymbolOverview } from "react-ts-tradingview-widgets";

const CompanyProfileWidget = ({ symbol }: { symbol: string }) => {
  return (
    <SymbolOverview
      colorTheme="dark"
      autosize
      chartType="candlesticks"
      dateFormat="MMM dd, yyyy"
      downColor="#800080"
      symbols={[
        [symbol, `NASDAQ:${symbol}|1D`],
        ["", ""],
      ]}
      borderDownColor="#800080"
      wickDownColor="#800080"
    />
  );
};

export default CompanyProfileWidget;
