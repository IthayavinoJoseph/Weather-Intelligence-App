import React, { useState, useEffect, useCallback } from 'react';
import { Loader2, CloudOff, RefreshCw, Sparkles, MapPin } from 'lucide-react';
import {
  FullWeatherData,
  LocationResult,
  TemperatureUnit,
  SpeedUnit,
  DailyForecast,
} from './types/weather';
import { fetchWeatherData, getLocationFromCoords } from './services/weatherApi';
import { SearchBar, DEFAULT_CITIES } from './components/SearchBar';
import { Header } from './components/Header';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { SmartPlanningCard } from './components/SmartPlanningCard';
import { HourlyForecastCard } from './components/HourlyForecastCard';
import { DailyForecastCard } from './components/DailyForecastCard';
import { DayDetailModal } from './components/DayDetailModal';
import { FavoritesBar } from './components/FavoritesBar';
import { ToastNotice, ToastMessage } from './components/ToastNotice';

const FAVORITES_STORAGE_KEY = 'weather_intelligence_favorites_v1';
const UNITS_TEMP_KEY = 'weather_intelligence_temp_unit';
const UNITS_SPEED_KEY = 'weather_intelligence_speed_unit';

export default function App() {
  // Unit preferences state
  const [tempUnit, setTempUnit] = useState<TemperatureUnit>(() => {
    return (localStorage.getItem(UNITS_TEMP_KEY) as TemperatureUnit) || 'celsius';
  });

  const [speedUnit, setSpeedUnit] = useState<SpeedUnit>(() => {
    return (localStorage.getItem(UNITS_SPEED_KEY) as SpeedUnit) || 'kmh';
  });

  // Favorites state
  const [favorites, setFavorites] = useState<LocationResult[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to parse saved favorites:', e);
    }
    return DEFAULT_CITIES.slice(0, 3); // Preload London, NYC, Tokyo
  });

  // Active location & weather data state
  const [currentLocation, setCurrentLocation] = useState<LocationResult>(DEFAULT_CITIES[0]);
  const [weatherData, setWeatherData] = useState<FullWeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [selectedDetailDay, setSelectedDetailDay] = useState<DailyForecast | null>(null);
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string | null>(null);

  // Save unit preferences
  const handleToggleTempUnit = (unit: TemperatureUnit) => {
    setTempUnit(unit);
    localStorage.setItem(UNITS_TEMP_KEY, unit);
  };

  const handleToggleSpeedUnit = (unit: SpeedUnit) => {
    setSpeedUnit(unit);
    localStorage.setItem(UNITS_SPEED_KEY, unit);
  };

  // Save / Toggle Favorites
  const handleToggleFavorite = (city: LocationResult) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.id === city.id || (f.latitude === city.latitude && f.longitude === city.longitude));
      let updated: LocationResult[];
      if (exists) {
        updated = prev.filter((f) => f.id !== city.id && (f.latitude !== city.latitude || f.longitude !== city.longitude));
        setToast({ id: Date.now().toString(), type: 'info', message: `Removed ${city.name} from favorites` });
      } else {
        updated = [...prev, city];
        setToast({ id: Date.now().toString(), type: 'success', message: `Added ${city.name} to favorites!` });
      }
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const isCityFavorite = (cityId: number) => {
    return favorites.some((f) => f.id === cityId);
  };

  const handleRemoveFavorite = (cityId: number) => {
    setFavorites((prev) => {
      const updated = prev.filter((f) => f.id !== cityId);
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  // Load weather data for a location
  const loadWeather = useCallback(async (loc: LocationResult, isSilentRefresh = false) => {
    if (!isSilentRefresh) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }
    setFetchError(null);

    try {
      const data = await fetchWeatherData(loc);
      setWeatherData(data);
      setCurrentLocation(loc);
      setLastUpdatedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (err: any) {
      console.error('Failed to load weather:', err);
      const errMsg = err.message || 'Unable to fetch weather data. Please check your internet connection.';
      setFetchError(errMsg);
      setToast({
        id: Date.now().toString(),
        type: 'error',
        message: `Failed to load weather for ${loc.name}. ${errMsg}`,
      });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // On initial mount: Load default city
  useEffect(() => {
    loadWeather(currentLocation);
  }, []);

  // Geolocation trigger
  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setToast({
        id: Date.now().toString(),
        type: 'error',
        message: 'Geolocation is not supported by your browser.',
      });
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const loc = await getLocationFromCoords(latitude, longitude);
          loadWeather(loc);
          setToast({
            id: Date.now().toString(),
            type: 'success',
            message: `Located: ${loc.name}`,
          });
        } catch (e) {
          const fallbackLoc: LocationResult = {
            id: Date.now(),
            name: 'Current Location',
            latitude,
            longitude,
          };
          loadWeather(fallbackLoc);
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        console.warn('Geolocation error:', err);
        setIsLocating(false);
        setToast({
          id: Date.now().toString(),
          type: 'warning',
          message: 'Location access denied or unavailable. Please search manually.',
        });
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-blue-600 selection:text-white transition-colors duration-300 relative overflow-x-hidden">
      {/* Soft background ambient glows */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-blue-500/5 dark:bg-sky-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-10 right-1/4 w-96 h-96 bg-indigo-500/5 dark:bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-20">
        {/* Header Navigation */}
        <Header
          tempUnit={tempUnit}
          onToggleTempUnit={handleToggleTempUnit}
          speedUnit={speedUnit}
          onToggleSpeedUnit={handleToggleSpeedUnit}
          onRefresh={() => loadWeather(currentLocation, true)}
          isRefreshing={isRefreshing}
          lastUpdated={lastUpdatedTime}
        />

        {/* Search Bar Section */}
        <div className="my-6">
          <SearchBar
            onSelectCity={(city) => loadWeather(city)}
            onUseLocation={handleUseLocation}
            isLocating={isLocating}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            isFavorite={isCityFavorite}
          />
        </div>

        {/* Saved Favorites Bar */}
        <FavoritesBar
          favorites={favorites}
          activeLocation={currentLocation}
          onSelectFavorite={(city) => loadWeather(city)}
          onRemoveFavorite={handleRemoveFavorite}
          onAddCurrentToFavorite={() => currentLocation && handleToggleFavorite(currentLocation)}
          isCurrentSaved={currentLocation ? isCityFavorite(currentLocation.id) : false}
        />

        {/* Main Body Content */}
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-4 text-slate-400">
            <div className="relative">
              <Loader2 className="w-12 h-12 animate-spin text-sky-500" />
              <Sparkles className="w-5 h-5 text-amber-400 absolute top-0 right-0 animate-pulse" />
            </div>
            <p className="text-sm font-semibold tracking-wide animate-pulse">
              Fetching real-time satellite & weather intelligence...
            </p>
          </div>
        ) : fetchError && !weatherData ? (
          /* Error State */
          <div className="my-12 p-8 bg-slate-900/80 border border-slate-800 rounded-3xl text-center max-w-lg mx-auto shadow-2xl space-y-4">
            <div className="p-4 rounded-2xl bg-rose-500/10 text-rose-500 inline-block">
              <CloudOff className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-white">Weather Data Unavailable</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{fetchError}</p>
            <button
              onClick={() => loadWeather(currentLocation)}
              className="px-6 py-2.5 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs rounded-xl shadow-lg shadow-sky-500/20 transition-all flex items-center gap-2 mx-auto"
            >
              <RefreshCw className="w-4 h-4" /> Try Again
            </button>
          </div>
        ) : weatherData ? (
          /* Dashboard Layout */
          <main className="space-y-6 animate-fade-in">
            {/* 1. Hero Current Weather */}
            <CurrentWeatherCard
              weatherData={weatherData}
              tempUnit={tempUnit}
              speedUnit={speedUnit}
              isFavorite={isCityFavorite(currentLocation.id)}
              onToggleFavorite={() => handleToggleFavorite(currentLocation)}
            />

            {/* 2. Smart AI Weather Intelligence & Activity Suitability */}
            <SmartPlanningCard weatherData={weatherData} />

            {/* 3. Hourly Forecast (Timeline & Recharts Area Chart) */}
            <HourlyForecastCard
              hourly={weatherData.hourly}
              tempUnit={tempUnit}
              speedUnit={speedUnit}
            />

            {/* 4. 7-Day Forecast Grid & Relative Temperature Range */}
            <DailyForecastCard
              daily={weatherData.daily}
              tempUnit={tempUnit}
              speedUnit={speedUnit}
              onSelectDay={(day) => setSelectedDetailDay(day)}
              selectedDate={selectedDetailDay?.date || null}
            />
          </main>
        ) : null}

        {/* Day Details Deep Dive Modal */}
        <DayDetailModal
          day={selectedDetailDay}
          onClose={() => setSelectedDetailDay(null)}
          tempUnit={tempUnit}
          speedUnit={speedUnit}
        />

        {/* Toast Alert Banner */}
        <ToastNotice toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </div>
  );
}
