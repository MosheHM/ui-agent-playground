"use client";

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export interface WeatherDashboardProps {
  city: string;
  country: string;
  unit: "C" | "F";
  current: {
    temp: number;
    feels_like: number;
    humidity: number;
    wind_speed: number;
    condition: string;
    icon: string;
  };
  forecast: {
    day: string;
    high: number;
    low: number;
    condition: string;
    icon: string;
  }[];
}

export function WeatherDashboard({ city, country, unit, current, forecast }: WeatherDashboardProps) {
  const chartData = forecast.map((f) => ({ day: f.day, High: f.high, Low: f.low }));

  return (
    <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-sky-800 to-indigo-900 text-white shadow-2xl w-full max-w-2xl">
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-3xl font-bold">{city}</h2>
            <p className="text-sky-300 text-sm mt-0.5">{country}</p>
          </div>
          <span className="text-6xl" aria-label={current.condition}>{current.icon}</span>
        </div>

        <div className="mt-4 flex items-end gap-6">
          <div>
            <p className="text-7xl font-thin tracking-tighter">
              {current.temp}°<span className="text-4xl">{unit}</span>
            </p>
            <p className="text-sky-200 mt-1">{current.condition}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm text-sky-200 pb-2">
            <span>Feels like</span><span className="text-white font-medium">{current.feels_like}°{unit}</span>
            <span>Humidity</span><span className="text-white font-medium">{current.humidity}%</span>
            <span>Wind</span><span className="text-white font-medium">{current.wind_speed} km/h</span>
          </div>
        </div>
      </div>

      {/* 7-Day forecast strip */}
      <div className="bg-white/10 backdrop-blur-sm px-4 py-3 flex justify-between overflow-x-auto gap-2">
        {forecast.map((f) => (
          <div key={f.day} className="flex flex-col items-center gap-1 min-w-[48px]">
            <span className="text-xs text-sky-300">{f.day}</span>
            <span className="text-xl">{f.icon}</span>
            <span className="text-sm font-semibold">{f.high}°</span>
            <span className="text-xs text-sky-300">{f.low}°</span>
          </div>
        ))}
      </div>

      {/* Temperature chart */}
      <div className="px-4 pt-4 pb-6 bg-white/5">
        <p className="text-xs text-sky-300 mb-2 uppercase tracking-wider">7-Day Temperature Range</p>
        <ResponsiveContainer width="100%" height={100}>
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -30, bottom: 0 }}>
            <defs>
              <linearGradient id="highGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="day" tick={{ fill: "#7dd3fc", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#7dd3fc", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: "#1e3a5f", border: "none", borderRadius: 8, color: "#fff", fontSize: 12 }}
            />
            <Area type="monotone" dataKey="High" stroke="#38bdf8" fill="url(#highGrad)" strokeWidth={2} dot={false} />
            <Area type="monotone" dataKey="Low" stroke="#818cf8" fill="none" strokeWidth={1.5} strokeDasharray="4 2" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
