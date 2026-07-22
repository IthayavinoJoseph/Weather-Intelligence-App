import React from 'react';
import { Calendar, CloudRain, Sun, Wind, ChevronRight, Droplets, ArrowUp, ArrowDown } from 'lucide-react';
import { DailyForecast, TemperatureUnit, SpeedUnit } from '../types/weather';
import { getWeatherInfo, formatTemp, formatSpeed } from '../utils/weatherCodes';

interface DailyForecastCardProps {
  daily: DailyForecast[];
  tempUnit: TemperatureUnit;
  speedUnit: SpeedUnit;
  onSelectDay: (day: DailyForecast) => void;
  selectedDate: string | null;
}

export const DailyForecastCard: React.FC<DailyForecastCardProps> = ({
  daily,
  tempUnit,
  speedUnit,
  onSelectDay,
  selectedDate,
}) => {
  // Calculate absolute min and max of the entire 7-day week for relative bar positioning
  const weekMinTemp = Math.min(...daily.map((d) => d.temp_min));
  const weekMaxTemp = Math.max(...daily.map((d) => d.temp_max));
  const tempSpan = Math.max(1, weekMaxTemp - weekMinTemp);

  const getDayLabel = (dateStr: string, idx: number) => {
    if (idx === 0) return 'Today';
    if (idx === 1) return 'Tomorrow';
    const dateObj = new Date(dateStr + 'T00:00:00');
    return dateObj.toLocaleDateString([], { weekday: 'short' });
  };

  const getFormattedDate = (dateStr: string) => {
    const dateObj = new Date(dateStr + 'T00:00:00');
    return dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl my-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/60 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-2xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              7-Day Weather Outlook
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any day for hourly breakdown & sunrise details
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {daily.map((day, idx) => {
          const info = getWeatherInfo(day.weather_code);
          const IconComp = info.icon;
          const isSelected = selectedDate === day.date;

          // Calculate percentage offsets for relative temperature slider bar
          const minPercent = Math.max(0, Math.min(100, ((day.temp_min - weekMinTemp) / tempSpan) * 100));
          const maxPercent = Math.max(0, Math.min(100, ((day.temp_max - weekMinTemp) / tempSpan) * 100));
          const barWidth = Math.max(10, maxPercent - minPercent);

          return (
            <div
              key={day.date}
              onClick={() => onSelectDay(day)}
              className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isSelected
                  ? 'bg-sky-500/10 border-sky-500/50 shadow-md ring-1 ring-sky-500/30'
                  : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              {/* Day & Icon */}
              <div className="flex items-center gap-3 sm:w-52">
                <div className="p-2 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 text-sky-500 shrink-0">
                  <IconComp className="w-6 h-6" />
                </div>

                <div>
                  <div className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                    <span>{getDayLabel(day.date, idx)}</span>
                    <span className="text-xs font-normal text-slate-500">
                      • {getFormattedDate(day.date)}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
                    {info.label}
                  </div>
                </div>
              </div>

              {/* Rain chance badge */}
              <div className="flex items-center gap-4 text-xs font-semibold sm:w-28">
                {day.precipitation_probability_max > 0 ? (
                  <span className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border ${
                    day.precipitation_probability_max >= 50
                      ? 'bg-sky-500/10 text-sky-600 dark:text-sky-300 border-sky-500/20'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200/60 dark:border-slate-700/60'
                  }`}>
                    <CloudRain className="w-3.5 h-3.5 text-sky-500" />
                    <span>{day.precipitation_probability_max}%</span>
                  </span>
                ) : (
                  <span className="text-slate-400 text-[11px]">Dry Day</span>
                )}
              </div>

              {/* Temperature Range Bar */}
              <div className="flex items-center gap-3 flex-1 sm:max-w-xs">
                <span className="text-xs font-bold text-sky-600 dark:text-sky-400 w-10 text-right">
                  {formatTemp(day.temp_min, tempUnit)}
                </span>

                {/* Relative visual bar */}
                <div className="relative flex-1 h-2 bg-slate-200 dark:bg-slate-700/80 rounded-full overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-500"
                    style={{
                      left: `${minPercent}%`,
                      width: `${barWidth}%`,
                    }}
                  />
                </div>

                <span className="text-xs font-bold text-slate-900 dark:text-white w-10">
                  {formatTemp(day.temp_max, tempUnit)}
                </span>
              </div>

              {/* Action arrow */}
              <div className="hidden sm:flex items-center text-slate-400">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
