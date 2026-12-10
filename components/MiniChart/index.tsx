"use client";

import { MiniChart } from 'react-ts-tradingview-widgets'

const MiniChartWidget = ({symbol}: {symbol: string}) => {
  return (
    <MiniChart colorTheme="dark" width="100%" symbol={symbol}></MiniChart>
  )
}

export default MiniChartWidget