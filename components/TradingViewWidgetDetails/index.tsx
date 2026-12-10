"use client";

import useTradingViewWidgetDetails from '@/Hooks/UseTradingViewWidgetDetails';
import { cn } from '@/lib/utils';
import { memo } from 'react';

interface TradingViewWidgetDetailsProps {
    title?: string;
    scriptUrl: string;
    config: Record<string, unknown>;
    height?: number;
    className?: string;
}

const TradingViewWidgetDetails = ({ title, scriptUrl, config, height=600, className }: TradingViewWidgetDetailsProps) => {
  const containerRef = useTradingViewWidgetDetails(scriptUrl, config, height);
  
  return (
    <div className="w-full">
            {title && <h3 className="font-semibold text-2xl text-gray-100 mb-5">{title}</h3>}
            <div className={cn('tradingview-widget-container', className)} ref={containerRef}>
                <div className="tradingview-widget-container__widget" style={{ height, width: "100%" }} />
            </div>
        </div>
  )
}

export default memo(TradingViewWidgetDetails)