import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, X, Loader2, Navigation, Bookmark, Star } from 'lucide-react';
import { LocationResult } from '../types/weather';
import { searchCities } from '../services/weatherApi';

interface SearchBarProps {
  onSelectCity: (city: LocationResult) => void;
  onUseLocation: () => void;
  isLocating: boolean;
  favorites: LocationResult[];
  onToggleFavorite: (city: LocationResult) => void;
  isFavorite: (cityId: number) => boolean;
}

export const DEFAULT_CITIES: LocationResult[] = [
  { id: 2643743, name: 'London', latitude: 51.5085, longitude: -0.1257, country: 'United Kingdom', country_code: 'GB' },
  { id: 5128581, name: 'New York', latitude: 40.7143, longitude: -74.006, country: 'United States', admin1: 'New York', country_code: 'US' },
  { id: 1850147, name: 'Tokyo', latitude: 35.6895, longitude: 139.6917, country: 'Japan', country_code: 'JP' },
  { id: 2988507, name: 'Paris', latitude: 48.8534, longitude: 2.3488, country: 'France', country_code: 'FR' },
  { id: 2147714, name: 'Sydney', latitude: -33.8678, longitude: 151.2073, country: 'Australia', country_code: 'AU' },
];

export const SearchBar: React.FC<SearchBarProps> = ({
  onSelectCity,
  onUseLocation,
  isLocating,
  favorites,
  onToggleFavorite,
  isFavorite,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setErrorMessage(null);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (value.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setIsOpen(true);

    debounceTimerRef.current = setTimeout(async () => {
      try {
        const searchRes = await searchCities(value);
        setResults(searchRes);
        if (searchRes.length === 0) {
          setErrorMessage(`No matching city found for "${value}"`);
        } else {
          setErrorMessage(null);
        }
      } catch (err: any) {
        setErrorMessage(err.message || 'Error searching cities');
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 350);
  };

  const handleSelect = (city: LocationResult) => {
    onSelectCity(city);
    setQuery(`${city.name}${city.country ? `, ${city.country}` : ''}`);
    setIsOpen(false);
    setResults([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < results.length) {
        handleSelect(results[selectedIndex]);
      } else if (results.length > 0) {
        handleSelect(results[0]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <div className="relative flex items-center">
        <div className="absolute left-4 text-slate-400">
          <Search className="w-5 h-5" />
        </div>

        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          placeholder="Search city, state, or country (e.g. Tokyo, Munich, New York)..."
          className="w-full pl-12 pr-28 py-3.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 shadow-lg shadow-slate-900/5 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all text-sm sm:text-base"
        />

        <div className="absolute right-3 flex items-center gap-1.5">
          {query && (
            <button
              onClick={() => {
                setQuery('');
                setResults([]);
                setIsOpen(false);
              }}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full transition-colors"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={onUseLocation}
            disabled={isLocating}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/80 font-medium text-xs rounded-xl border border-sky-200/60 dark:border-sky-800/60 transition-colors disabled:opacity-50"
            title="Use device location"
          >
            {isLocating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Navigation className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">Current</span>
          </button>
        </div>
      </div>

      {/* Dropdown Results */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 transition-all">
          {isLoading && (
            <div className="p-4 flex items-center justify-center gap-2 text-slate-500 text-sm">
              <Loader2 className="w-4 h-4 animate-spin text-sky-500" />
              <span>Searching locations...</span>
            </div>
          )}

          {!isLoading && errorMessage && (
            <div className="p-4 text-center text-amber-600 dark:text-amber-400 text-sm font-medium">
              {errorMessage}
            </div>
          )}

          {!isLoading && results.length > 0 && (
            <ul className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 py-1">
              {results.map((item, idx) => {
                const fav = isFavorite(item.id);
                return (
                  <li key={`${item.id}-${idx}`}>
                    <div
                      onClick={() => handleSelect(item)}
                      className={`w-full px-4 py-3 flex items-center justify-between text-left hover:bg-sky-50/80 dark:hover:bg-slate-800/80 cursor-pointer transition-colors ${
                        selectedIndex === idx ? 'bg-sky-50 dark:bg-slate-800' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500">
                          <MapPin className="w-4 h-4 text-sky-500" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-2">
                            <span>{item.name}</span>
                            {item.country_code && (
                              <span className="text-xs uppercase bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded font-mono">
                                {item.country_code}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                            {item.admin1 && <span>{item.admin1},</span>}
                            {item.country && <span>{item.country}</span>}
                            {item.elevation && <span className="opacity-75">• {item.elevation}m alt</span>}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(item);
                        }}
                        className={`p-2 rounded-lg transition-colors ${
                          fav
                            ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/30'
                            : 'text-slate-300 hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                        title={fav ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        <Star className={`w-4 h-4 ${fav ? 'fill-amber-400' : ''}`} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* Quick Favorite / Default Chips */}
      <div className="flex flex-wrap items-center gap-1.5 mt-3 px-1">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 mr-1 flex items-center gap-1">
          <Bookmark className="w-3 h-3 text-sky-500" /> Quick cities:
        </span>

        {(favorites.length > 0 ? favorites : DEFAULT_CITIES).map((city) => (
          <button
            key={city.id}
            onClick={() => handleSelect(city)}
            className="px-2.5 py-1 text-xs rounded-full bg-slate-100 hover:bg-sky-100 dark:bg-slate-800/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60 transition-all hover:scale-105 active:scale-95 flex items-center gap-1"
          >
            <span>{city.name}</span>
            {city.country_code && <span className="opacity-60 text-[10px]">{city.country_code}</span>}
          </button>
        ))}
      </div>
    </div>
  );
};
