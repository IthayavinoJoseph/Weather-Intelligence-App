import React from 'react';
import { Star, X, MapPin, Plus } from 'lucide-react';
import { LocationResult } from '../types/weather';

interface FavoritesBarProps {
  favorites: LocationResult[];
  activeLocation: LocationResult | null;
  onSelectFavorite: (city: LocationResult) => void;
  onRemoveFavorite: (cityId: number) => void;
  onAddCurrentToFavorite: () => void;
  isCurrentSaved: boolean;
}

export const FavoritesBar: React.FC<FavoritesBarProps> = ({
  favorites,
  activeLocation,
  onSelectFavorite,
  onRemoveFavorite,
  onAddCurrentToFavorite,
  isCurrentSaved,
}) => {
  if (favorites.length === 0) return null;

  return (
    <div className="w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-2xl p-3 border border-slate-200/60 dark:border-slate-800 shadow-sm my-4">
      <div className="flex items-center justify-between mb-2 px-1">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
          <span>Saved Favorite Cities ({favorites.length})</span>
        </div>

        {activeLocation && !isCurrentSaved && (
          <button
            onClick={onAddCurrentToFavorite}
            className="flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline"
          >
            <Plus className="w-3 h-3" /> Save current city
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
        {favorites.map((city) => {
          const isActive = activeLocation?.id === city.id;
          return (
            <div
              key={city.id}
              onClick={() => onSelectFavorite(city)}
              className={`flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                isActive
                  ? 'bg-sky-500 text-white border-sky-600 shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border-slate-200/80 dark:border-slate-700/80'
              }`}
            >
              <MapPin className={`w-3 h-3 ${isActive ? 'text-white' : 'text-sky-500'}`} />
              <span className="font-semibold">{city.name}</span>
              {city.country_code && (
                <span className={`text-[10px] ${isActive ? 'text-sky-100' : 'text-slate-400'}`}>
                  {city.country_code}
                </span>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveFavorite(city.id);
                }}
                className={`p-0.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors ml-1 ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-rose-500'
                }`}
                title="Remove from favorites"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
