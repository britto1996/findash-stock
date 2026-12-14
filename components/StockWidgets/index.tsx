
"use client";

import dynamic from "next/dynamic";

const TradingViewWidgetDetails = dynamic(
  () => import("@/components/TradingViewWidgetDetails"),
  {
    ssr: false,
    loading: () => <div className="h-42.5 animate-pulse rounded-lg bg-gray-800" />,
  }
);

const TechnicalAnalysisWidget = dynamic(
  () => import("@/components/TechnicalAnalysis"),
  {
    ssr: false,
    loading: () => <div className="h-150 animate-pulse rounded-lg bg-gray-800" />,
  }
);

const CompanyProfileWidget = dynamic(
  () => import("@/components/CompanyProfile"),
  {
    ssr: false,
    loading: () => <div className="h-75 animate-pulse rounded-lg bg-gray-800" />,
  }
);

export {
  TradingViewWidgetDetails,
  TechnicalAnalysisWidget,
  CompanyProfileWidget,
};
