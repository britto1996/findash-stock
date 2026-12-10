"use client";

import { TechnicalAnalysis } from 'react-ts-tradingview-widgets'
import { cn } from '@/lib/utils';
import { memo } from 'react';

interface TradingViewWidgetDetailsProps {
    title?: string;
    scriptUrl?: string;
    config: Record<string, unknown>;
    height?: number;
    className?: string;
}

const TechnicalAnalysisWidget = ({ title, config, height=600, className }: TradingViewWidgetDetailsProps) => {  

  return (
    <div className="w-full">
            {title && <h3 className="font-semibold text-2xl text-gray-100 mb-5">{title}</h3>}
            <div className={cn('tradingview-widget-container', className)}>
                <div className="tradingview-widget-container__widget" style={{ height, width: "100%" }}>
                <TechnicalAnalysis symbol={`NASDAQ:${config.symbol}`} colorTheme="dark" width="100%"></TechnicalAnalysis>
            </div>
            </div>
        </div>
  )
}

export default memo(TechnicalAnalysisWidget)