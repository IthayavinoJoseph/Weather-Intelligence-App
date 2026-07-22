import React, { useState } from 'react';
import {
  Clock,
  CloudRain,
  Sun,
  Wind,
  BarChart2,
  List,
  ChevronRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Bar,
  ComposedChart,
} from 'recharts';
import { HourlyDataPoint, TemperatureUnit, SpeedUnit } from '../types/weather';
import { getWeatherInfo, formatTemp, formatSpeed } from '../utils/weatherCodes';

interface HourlyForecastCardProps {
  hourly: HourlyDataPoint[];
  tempUnit: TemperatureUnit;
  speedUnit: SpeedUnit;
}

export const HourlyForecastCard: React.FC<HourlyForecastCardProps> = ({
  hourly,
  tempUnit,
  speedUnit,
}) => {
  const [viewMode, setViewMode] = useState<'cards' | 'chart'>('cards');
  const [hoursLimit, setHoursLimit] = useState<24 | 48>(24);

  const displayHours = hourly.slice(0, hoursLimit);

  // Format chart data
  const chartData = displayHours.map((item) => {
    const timeObj = new Date(item.time);
    const hourLabel = timeObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tempConverted =
      tempUnit === 'fahrenheit'
        ? Math.round((item.temperature_2m * 9) / 5 + 32)
        : Math.round(item.temperature_2m);

    return {
      time: hourLabel,
      temp: tempConverted,
      rainProb: item.precipitation_probability || 0,
      uv: item.uv_index || 0,
      wind: Math.round(item.wind_speed_10m),
    };
  });

  return (
    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl my-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/60 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-2xl bg-sky-500/10 text-sky-500 border border-sky-500/20">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Hourly Weather Forecast
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Precipitation risk & temperature progression
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 24h vs 48h selector */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 text-xs font-semibold">
            <button
              onClick={() => setHoursLimit(24)}
              className={`px-2.5 py-1 rounded-xl transition-all ${
                hoursLimit === 24
                  ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              24h
            </button>
            <button
              onClick={() => setHoursLimit(48)}
              className={`px-2.5 py-1 rounded-xl transition-all ${
                hoursLimit === 48
                  ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              48h
            </button>
          </div>

          {/* Cards vs Chart View Toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 text-xs font-semibold">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-xl transition-all flex items-center gap-1 ${
                viewMode === 'cards'
                  ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
              title="Timeline Cards View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('chart')}
              className={`p-1.5 rounded-xl transition-all flex items-center gap-1 ${
                viewMode === 'chart'
                  ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
              title="Interactive Chart View"
            >
              <BarChart2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mode 1: Scrollable Cards */}
      {viewMode === 'cards' ? (
        <div className="mt-5 flex items-center gap-3 overflow-x-auto pb-3 pt-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
          {displayHours.map((item, idx) => {
            const info = getWeatherInfo(item.weather_code);
            const IconComp = info.icon;
            const timeDate = new Date(item.time);
            const isNow = idx === 0;
            const hourStr = isNow
              ? 'Now'
              : timeDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            return (
              <div
                key={`${item.time}-${idx}`}
                className={`flex-shrink-0 w-28 sm:w-32 p-3.5 rounded-2xl border flex flex-col items-center text-center transition-all hover:scale-105 ${
                  isNow
                    ? 'bg-gradient-to-b from-sky-500/10 to-indigo-500/10 border-sky-500/40 shadow-md'
                    : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/60 dark:border-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {hourStr}
                </span>

                <div className="my-2 p-2 rounded-xl bg-white/80 dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 text-sky-500">
                  <IconComp className="w-7 h-7" />
                </div>

                <div className="text-lg font-black text-slate-900 dark:text-white">
                  {formatTemp(item.temperature_2m, tempUnit)}
                </div>

                <div className="mt-2 w-full pt-2 border-t border-slate-200/50 dark:border-slate-700/50 space-y-1 text-[11px]">
                  {/* Rain Probability */}
                  <div
                    className={`flex items-center justify-between font-semibold ${
                      item.precipitation_probability > 30
                        ? 'text-sky-600 dark:text-sky-400'
                        : 'text-slate-400'
                    }`}
                  >
                    <span className="flex items-center gap-0.5">
                      <CloudRain className="w-3 h-3" />
                    </span>
                    <span>{item.precipitation_probability}%</span>
                  </div>

                  {/* Wind speed */}
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="flex items-center gap-0.5">
                      <Wind className="w-3 h-3" />
                    </span>
                    <span>{Math.round(item.wind_speed_10m)} km/h</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Mode 2: Recharts Composed Area Chart */
        <div className="mt-6 w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284c7" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="time"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                yAxisId="left"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                unit={tempUnit === 'fahrenheit' ? '°F' : '°C'}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#38bdf8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={[0, 100]}
                unit="%"
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="p-3 bg-slate-900/95 text-white backdrop-blur-md rounded-xl border border-slate-700 shadow-xl text-xs space-y-1">
                        <p className="font-bold text-sky-400">{label}</p>
                        <p className="flex items-center justify-between gap-4">
                          <span className="text-slate-300">Temperature:</span>
                          <span className="font-bold">{data.temp}°{tempUnit === 'fahrenheit' ? 'F' : 'C'}</span>
                        </p>
                        <p className="flex items-center justify-between gap-4">
                          <span className="text-slate-300">Rain Chance:</span>
                          <span className="font-bold text-sky-300">{data.rainProb}%</span>
                        </p>
                        <p className="flex items-center justify-between gap-4">
                          <span className="text-slate-300">Wind Speed:</span>
                          <span>{data.wind} km/h</span>
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="temp"
                stroke="#0284c7"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#tempGradient)"
              />
              <Bar
                yAxisId="right"
                dataKey="rainProb"
                fill="#38bdf8"
                radius={[4, 4, 0, 0]}
                opacity={0.5}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
