import {
  BASELINE_WIDGET_CONFIG,
  CANDLE_CHART_WIDGET_CONFIG,
  COMPANY_FINANCIALS_WIDGET_CONFIG,
  SYMBOL_INFO_WIDGET_CONFIG,
  TECHNICAL_ANALYSIS_WIDGET_CONFIG,
} from "@/app/constants/trading_view_widget";
import { CompanyProfileWidget, TechnicalAnalysisWidget, TradingViewWidgetDetails } from "@/components/StockWidgets";
import WatchListButton from "@/components/WatchListButton";
import { WatchlistItem } from "@/database/Models/Watchlist.models";
import { getStocksDetails } from "@/lib/Actions/finnhub.actions";
import { getUserWatchlist } from "@/lib/Actions/watchlist.actions";
import { notFound } from "next/navigation";

export const instant = false;

const StockDetails = async ({ params }: StockDetailsPageProps) => {
  const { symbol } = await params;
  const scriptUrl = `https://s3.tradingview.com/external-embedding/embed-widget-`;

  const stockData = await getStocksDetails(symbol.toUpperCase());

  const watchlist = await getUserWatchlist();

  const isInWatchlist = watchlist.some(
    (item: WatchlistItem) => item.symbol === symbol.toUpperCase()
  );

  if (!stockData) notFound();

  return (
    <>
    <div className="flex min-h-screen p-4 md:p-6 lg:p-8">
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        <div className="flex flex-col gap-6">
          <TradingViewWidgetDetails
            scriptUrl={`${scriptUrl}symbol-info.js`}
            config={SYMBOL_INFO_WIDGET_CONFIG(symbol)}
            height={170}
          />

          <TradingViewWidgetDetails
            scriptUrl={`${scriptUrl}advanced-chart.js`}
            config={CANDLE_CHART_WIDGET_CONFIG(symbol)}
            className="custom-chart"
            height={600}
          />

          <TradingViewWidgetDetails
            scriptUrl={`${scriptUrl}advanced-chart.js`}
            config={BASELINE_WIDGET_CONFIG(symbol)}
            className="custom-chart"
            height={600}
          />
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <WatchListButton
              symbol={symbol}
              company={stockData.company}
              isInWatchlist={isInWatchlist}
              type='button'
            />
          </div>
          <TechnicalAnalysisWidget
            className="custom-chart"
            config={TECHNICAL_ANALYSIS_WIDGET_CONFIG(symbol)}
            height={600}
          />
          <CompanyProfileWidget symbol={symbol} />
          <TradingViewWidgetDetails
            scriptUrl={`${scriptUrl}financials.js`}
            config={COMPANY_FINANCIALS_WIDGET_CONFIG(symbol)}
            height={464}
          />
        </div>
      </section>
    </div>
    </>
  );
};

export default StockDetails;
