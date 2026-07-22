import React from 'react';
import {
  MapPin,
  Star,
  Wind,
  Compass,
  Droplets,
  Sun,
  Eye,
  Gauge,
  Cloud,
  ArrowUp,
  ArrowDown,
  Clock,
} from 'lucide-react';
import { FullWeatherData, TemperatureUnit, SpeedUnit } from '../types/weather';
import { getWeatherInfo, formatTemp, formatSpeed } from '../utils/weatherCodes';

interface CurrentWeatherCardProps {
  weatherData: FullWeatherData;
  tempUnit: TemperatureUnit;
  speedUnit: SpeedUnit;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({
  weatherData,
  tempUnit,
  speedUnit,
  isFavorite,
  onToggleFavorite,
}) => {
  const { current, daily, location } = weatherData;
  const todayForecast = daily[0];
  const weatherInfo = getWeatherInfo(current.weathercode);
  const IconComponent = weatherInfo.icon;

  const formattedTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Compass direction generator
  const getWindDirectionLabel = (deg: number) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return directions[Math.round(deg / 45) % 8];
  };

  // UV level text & color
  const getUvLevel = (uv: number) => {
    if (uv <= 2) return { text: 'Low', color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' };
    if (uv <= 5) return { text: 'Moderate', color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40' };
    if (uv <= 7) return { text: 'High', color: 'text-orange-500 bg-orange-50 dark:bg-orange-950/40' };
    if (uv <= 10) return { text: 'Very High', color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/40' };
    return { text: 'Extreme', color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/40' };
  };

  const uvInfo = getUvLevel(current.uv_index || 0);

  return (
    <div className={`relative overflow-hidden rounded-3xl p-6 sm:p-8 border ${weatherInfo.cardTheme} backdrop-blur-xl shadow-xl transition-all`}>
      {/* Dynamic ambient gradient lighting */}
      <div className={`absolute -right-20 -top-20 w-80 h-80 bg-gradient-to-br ${weatherInfo.bgGradient} rounded-full blur-3xl pointer-events-none opacity-60`} />

      {/* Header Info: Location & Favorites */}
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
            <MapPin className="w-5 h-5 text-sky-500 shrink-0" />
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {location.name}
            </h2>
            {location.country_code && (
              <span className="px-2 py-0.5 text-xs font-mono font-semibold bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md">
                {location.country_code}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
            {location.admin1 && <span>{location.admin1},</span>}
            {location.country && <span>{location.country}</span>}
            <span className="inline-block w-1 h-1 rounded-full bg-slate-400" />
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" /> {formattedTime}
            </span>
          </p>
        </div>

        <button
          onClick={onToggleFavorite}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl border transition-all text-xs font-semibold ${
            isFavorite
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20'
              : 'bg-white/80 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-amber-500'
          }`}
        >
          <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
          <span>{isFavorite ? 'Saved' : 'Save City'}</span>
        </button>
      </div>

      {/* Hero Temperature & Condition */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 my-6 items-center">
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="p-4 sm:p-5 rounded-3xl bg-white/80 dark:bg-slate-800/80 shadow-md border border-slate-100 dark:border-slate-700/60 text-sky-500 dark:text-sky-400">
            <IconComponent className="w-16 h-16 sm:w-20 sm:h-20 animate-pulse" />
          </div>

          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl sm:text-7xl font-black text-slate-900 dark:text-white tracking-tight">
                {formatTemp(current.temperature, tempUnit)}
              </span>
            </div>

            <div className="text-sm sm:text-base font-semibold text-slate-700 dark:text-slate-200 mt-1">
              {weatherInfo.label}
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {weatherInfo.description}
            </p>
          </div>
        </div>

        {/* High/Low & Feels Like Badges */}
        <div className="flex flex-col gap-3 justify-center md:items-end">
          <div className="flex flex-wrap items-center gap-2">
            {todayForecast && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 text-xs font-semibold shadow-sm">
                <span className="flex items-center text-rose-500">
                  <ArrowUp className="w-3.5 h-3.5 mr-0.5" />
                  {formatTemp(todayForecast.temp_max, tempUnit)}
                </span>
                <span className="text-slate-300 dark:text-slate-600">|</span>
                <span className="flex items-center text-sky-500">
                  <ArrowDown className="w-3.5 h-3.5 mr-0.5" />
                  {formatTemp(todayForecast.temp_min, tempUnit)}
                </span>
              </div>
            )}

            {current.apparent_temperature !== undefined && (
              <div className="px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 text-xs font-medium text-slate-600 dark:text-slate-300 shadow-sm">
                Feels like{' '}
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatTemp(current.apparent_temperature, tempUnit)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Detailed Metrics Grid */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-4 border-t border-slate-200/60 dark:border-slate-700/60">
        {/* Wind */}
        <div className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Wind</span>
            <Wind className="w-4 h-4 text-sky-500" />
          </div>
          <div className="mt-2">
            <div className="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
              {formatSpeed(current.windspeed, speedUnit)}
            </div>
            <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
              <Compass className="w-3 h-3 text-sky-400" />
              <span>{getWindDirectionLabel(current.winddirection)} ({current.winddirection}°)</span>
            </div>
          </div>
        </div>

        {/* Humidity */}
        <div className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Humidity</span>
            <Droplets className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-2">
            <div className="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
              {current.relative_humidity ?? '--'}%
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {(current.relative_humidity ?? 0) > 70 ? 'High Moisture' : 'Comfortable'}
            </div>
          </div>
        </div>

        {/* UV Index */}
        <div className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>UV Index</span>
            <Sun className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2">
            <div className="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base flex items-center gap-1.5">
              <span>{current.uv_index ? current.uv_index.toFixed(1) : '0'}</span>
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${uvInfo.color}`}>
                {uvInfo.text}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Max today: {todayForecast?.uv_index_max?.toFixed(1) ?? 'N/A'}
            </div>
          </div>
        </div>

        {/* Cloud Cover */}
        <div className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Cloud Cover</span>
            <Cloud className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-2">
            <div className="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
              {current.cloud_cover ?? '--'}%
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {(current.cloud_cover ?? 0) > 80 ? 'Overcast Sky' : (current.cloud_cover ?? 0) > 30 ? 'Partial Clouds' : 'Clear Sky'}
            </div>
          </div>
        </div>

        {/* Pressure */}
        <div className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Pressure</span>
            <Gauge className="w-4 h-4 text-teal-500" />
          </div>
          <div className="mt-2">
            <div className="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
              {current.pressure ? Math.round(current.pressure) : '--'} hPa
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {(current.pressure ?? 1013) > 1013 ? 'High Pressure' : 'Low Pressure'}
            </div>
          </div>
        </div>

        {/* Visibility / Day Phase */}
        <div className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Visibility</span>
            <Eye className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2">
            <div className="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
              {weatherData.hourly[0]?.visibility ? `${(weatherData.hourly[0].visibility / 1000).toFixed(1)} km` : '10 km'}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {current.is_day === 1 ? '☀️ Daylight' : '🌙 Night time'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
