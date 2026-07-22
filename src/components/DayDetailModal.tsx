import React, { useEffect } from 'react';
import { X, Sunrise, Sunset, Sun, Wind, CloudRain, Shield, Thermometer, Calendar } from 'lucide-react';
import { DailyForecast, TemperatureUnit, SpeedUnit } from '../types/weather';
import { getWeatherInfo, formatTemp, formatSpeed } from '../utils/weatherCodes';

interface DayDetailModalProps {
  day: DailyForecast | null;
  onClose: () => void;
  tempUnit: TemperatureUnit;
  speedUnit: SpeedUnit;
}

export const DayDetailModal: React.FC<DayDetailModalProps> = ({
  day,
  onClose,
  tempUnit,
  speedUnit,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!day) return null;

  const info = getWeatherInfo(day.weather_code);
  const IconComp = info.icon;

  const dateObj = new Date(day.date + 'T00:00:00');
  const fullDateLabel = dateObj.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const formatTimeStr = (isoTime: string) => {
    if (!isoTime) return 'N/A';
    const d = new Date(isoTime);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-fade-in">
      <div
        className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient glow */}
        <div className={`absolute -top-16 -right-16 w-60 h-60 bg-gradient-to-br ${info.bgGradient} rounded-full blur-3xl pointer-events-none opacity-50`} />

        {/* Modal Header */}
        <div className="relative z-10 flex items-start justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 shadow-md border border-slate-100 dark:border-slate-700 text-sky-500">
              <IconComp className="w-8 h-8" />
            </div>
            <div>
              <div className="text-xs font-semibold text-sky-600 dark:text-sky-400 uppercase tracking-wider flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Detailed Outlook
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {fullDateLabel}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Condition Overview */}
        <div className="relative z-10 my-5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800 dark:text-slate-100 text-base">
              {info.label}
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300">
              {day.precipitation_probability_max}% Rain Prob
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {info.description}
          </p>
        </div>

        {/* Temperature & Solar cycle grid */}
        <div className="relative z-10 grid grid-cols-2 gap-3 my-4">
          {/* Temperature Range */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 space-y-1">
            <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
              <Thermometer className="w-3.5 h-3.5 text-rose-500" /> Max / Min Temp
            </span>
            <div className="text-lg font-bold text-slate-900 dark:text-white flex items-baseline gap-2 pt-1">
              <span>{formatTemp(day.temp_max, tempUnit)}</span>
              <span className="text-xs text-slate-400 font-normal">
                / {formatTemp(day.temp_min, tempUnit)}
              </span>
            </div>
            <div className="text-[11px] text-slate-500">
              Apparent max: {formatTemp(day.apparent_temp_max, tempUnit)}
            </div>
          </div>

          {/* UV Index */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 space-y-1">
            <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
              <Sun className="w-3.5 h-3.5 text-amber-500" /> Max UV Index
            </span>
            <div className="text-lg font-bold text-slate-900 dark:text-white pt-1">
              {day.uv_index_max.toFixed(1)}
            </div>
            <div className="text-[11px] text-slate-500">
              {day.uv_index_max >= 6 ? 'Sunscreen recommended' : 'Low to moderate solar exposure'}
            </div>
          </div>

          {/* Wind & Gusts */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 space-y-1">
            <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
              <Wind className="w-3.5 h-3.5 text-sky-500" /> Wind Gusts
            </span>
            <div className="text-base font-bold text-slate-900 dark:text-white pt-1">
              {formatSpeed(day.wind_gusts_max, speedUnit)}
            </div>
            <div className="text-[11px] text-slate-500">
              Max speed: {formatSpeed(day.wind_speed_max, speedUnit)}
            </div>
          </div>

          {/* Rain Accumulation */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 space-y-1">
            <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
              <CloudRain className="w-3.5 h-3.5 text-blue-500" /> Rain Sum
            </span>
            <div className="text-base font-bold text-slate-900 dark:text-white pt-1">
              {day.precipitation_sum > 0 ? `${day.precipitation_sum.toFixed(1)} mm` : '0 mm'}
            </div>
            <div className="text-[11px] text-slate-500">
              {day.precipitation_sum > 5 ? 'Heavy accumulation' : 'Minimal or zero precipitation'}
            </div>
          </div>
        </div>

        {/* Sunrise / Sunset */}
        <div className="relative z-10 p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-sky-500/10 to-indigo-500/10 border border-amber-500/20 flex items-center justify-around text-center mt-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 text-xs font-bold justify-center">
              <Sunrise className="w-4 h-4" /> Sunrise
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {formatTimeStr(day.sunrise)}
            </div>
          </div>

          <div className="w-px h-8 bg-slate-200 dark:bg-slate-700" />

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 text-xs font-bold justify-center">
              <Sunset className="w-4 h-4" /> Sunset
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {formatTimeStr(day.sunset)}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-xl transition-all"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};
