import React from 'react';
import { CloudSun, RefreshCw, Thermometer, Wind } from 'lucide-react';
import { TemperatureUnit, SpeedUnit } from '../types/weather';

interface HeaderProps {
  tempUnit: TemperatureUnit;
  onToggleTempUnit: (unit: TemperatureUnit) => void;
  speedUnit: SpeedUnit;
  onToggleSpeedUnit: (unit: SpeedUnit) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  lastUpdated: string | null;
}

export const Header: React.FC<HeaderProps> = ({
  tempUnit,
  onToggleTempUnit,
  speedUnit,
  onToggleSpeedUnit,
  onRefresh,
  isRefreshing,
  lastUpdated,
}) => {
  return (
    <header className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-4 px-1 border-b border-slate-200/60 dark:border-slate-800/80 mb-6">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-gradient-to-tr from-sky-500 to-indigo-600 rounded-2xl text-white shadow-lg shadow-sky-500/20">
          <CloudSun className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-slate-900 via-sky-900 to-indigo-900 dark:from-white dark:via-sky-200 dark:to-indigo-200 bg-clip-text text-transparent">
            Weather Intelligence
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Smart forecasting & activity planning
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {/* Temperature Unit Toggle */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800/90 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-xs font-semibold">
          <button
            onClick={() => onToggleTempUnit('celsius')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              tempUnit === 'celsius'
                ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            °C
          </button>
          <button
            onClick={() => onToggleTempUnit('fahrenheit')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              tempUnit === 'fahrenheit'
                ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            °F
          </button>
        </div>

        {/* Speed Unit Toggle */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800/90 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-xs font-semibold">
          <button
            onClick={() => onToggleSpeedUnit('kmh')}
            className={`px-2 py-1 rounded-lg transition-all ${
              speedUnit === 'kmh'
                ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            km/h
          </button>
          <button
            onClick={() => onToggleSpeedUnit('mph')}
            className={`px-2 py-1 rounded-lg transition-all ${
              speedUnit === 'mph'
                ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            mph
          </button>
        </div>

        {/* Refresh Button */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-xs font-medium transition-all active:scale-95 disabled:opacity-50"
          title="Refresh forecast data"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-sky-500' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>

        {lastUpdated && (
          <span className="text-[11px] text-slate-600 dark:text-slate-300 ml-1">
            Updated: {lastUpdated}
          </span>
        )}
      </div>
    </header>
  );
};
