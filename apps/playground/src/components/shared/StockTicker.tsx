"use client";

import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts";
import { cn } from "@/lib/utils";

export interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  marketCap: string;
  history: number[];
}

export interface StockTickerProps {
  stocks: StockData[];
}

function MiniSparkline({ data, positive }: { data: number[]; positive: boolean }) {
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width={80} height={36}>
      <LineChart data={chartData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
        <Line
          type="monotone"
          dataKey="v"
          stroke={positive ? "#22c55e" : "#ef4444"}
          strokeWidth={1.5}
          dot={false}
          isAnimationActive={false}
        />
        <Tooltip
          contentStyle={{ display: "none" }}
          cursor={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function StockTicker({ stocks }: StockTickerProps) {
  return (
    <div className="rounded-2xl bg-gray-900 border border-gray-700 overflow-hidden shadow-2xl w-full max-w-2xl">
      <div className="px-5 py-4 border-b border-gray-700 flex items-center justify-between">
        <h2 className="text-white font-semibold text-lg">📈 Market Overview</h2>
        <span className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded-full">Live · Demo</span>
      </div>

      <div className="divide-y divide-gray-800">
        {stocks.map((stock) => {
          const positive = stock.change >= 0;
          return (
            <div
              key={stock.symbol}
              className="flex items-center px-5 py-3 hover:bg-gray-800/50 transition-colors"
            >
              {/* Symbol + name */}
              <div className="w-32">
                <p className="text-white font-bold text-sm">{stock.symbol}</p>
                <p className="text-gray-400 text-xs truncate w-28">{stock.name}</p>
              </div>

              {/* Sparkline */}
              <div className="flex-1 flex justify-center">
                <MiniSparkline data={stock.history} positive={positive} />
              </div>

              {/* Price + change */}
              <div className="w-28 text-right">
                <p className="text-white font-semibold text-sm">${stock.price.toLocaleString()}</p>
                <p className={cn("text-xs font-medium", positive ? "text-green-400" : "text-red-400")}>
                  {positive ? "+" : ""}
                  {stock.change.toFixed(2)} ({positive ? "+" : ""}
                  {stock.changePct.toFixed(2)}%)
                </p>
              </div>

              {/* Market cap */}
              <div className="w-20 text-right hidden sm:block">
                <p className="text-gray-400 text-xs">{stock.marketCap}</p>
                <p className="text-gray-500 text-xs">Mkt Cap</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
