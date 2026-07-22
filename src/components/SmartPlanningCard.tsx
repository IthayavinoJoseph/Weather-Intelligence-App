import React, { useState } from 'react';
import {
  Sparkles,
  Umbrella,
  Sun,
  SunMedium,
  Shirt,
  Wind,
  Droplets,
  Footprints,
  Bike,
  Utensils,
  Camera,
  CheckCircle2,
  AlertTriangle,
  Info,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { FullWeatherData, Recommendation, ActivityScore } from '../types/weather';
import {
  generateSmartRecommendations,
  calculateActivityScores,
} from '../utils/weatherIntelligence';

interface SmartPlanningCardProps {
  weatherData: FullWeatherData;
}

export const SmartPlanningCard: React.FC<SmartPlanningCardProps> = ({ weatherData }) => {
  const [activeTab, setActiveTab] = useState<'recommendations' | 'activities'>('recommendations');

  const recommendations = generateSmartRecommendations(
    weatherData.current,
    weatherData.hourly,
    weatherData.daily
  );

  const activities = calculateActivityScores(
    weatherData.current,
    weatherData.hourly,
    weatherData.daily
  );

  // Icon selector helper for recommendations
  const renderRecommendationIcon = (iconName: string, severity: Recommendation['severity']) => {
    const classNames = `w-5 h-5 shrink-0 ${
      severity === 'alert'
        ? 'text-rose-500'
        : severity === 'warning'
        ? 'text-amber-500'
        : severity === 'success'
        ? 'text-emerald-500'
        : 'text-sky-500'
    }`;

    switch (iconName) {
      case 'Umbrella':
        return <Umbrella className={classNames} />;
      case 'Sun':
        return <Sun className={classNames} />;
      case 'SunMedium':
        return <SunMedium className={classNames} />;
      case 'Shirt':
        return <Shirt className={classNames} />;
      case 'Wind':
        return <Wind className={classNames} />;
      case 'Droplets':
        return <Droplets className={classNames} />;
      default:
        return <Info className={classNames} />;
    }
  };

  // Icon selector helper for activities
  const renderActivityIcon = (iconName: string) => {
    const cls = 'w-5 h-5 text-sky-500';
    switch (iconName) {
      case 'Footprints':
        return <Footprints className={cls} />;
      case 'Bike':
        return <Bike className={cls} />;
      case 'Utensils':
        return <Utensils className={cls} />;
      case 'Camera':
        return <Camera className={cls} />;
      case 'Sparkles':
        return <Sparkles className={cls} />;
      case 'Wind':
        return <Wind className={cls} />;
      default:
        return <CheckCircle2 className={cls} />;
    }
  };

  const getBadgeStyle = (status: ActivityScore['status']) => {
    switch (status) {
      case 'ideal':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'good':
        return 'bg-sky-100 text-sky-800 dark:bg-sky-950/80 dark:text-sky-300 border-sky-200 dark:border-sky-800';
      case 'moderate':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'poor':
      case 'unfavorable':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border-rose-200 dark:border-rose-800';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 65) return 'bg-sky-500';
    if (score >= 45) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  return (
    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl my-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/60 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <Sparkles className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Smart Weather Intelligence
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Contextual AI recommendations & outdoor activity scores
            </p>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 text-xs font-semibold self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('recommendations')}
            className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
              activeTab === 'recommendations'
                ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            <span>Action Guidance</span>
            {recommendations.length > 0 && (
              <span className="px-1.5 py-0.2 bg-sky-500 text-white rounded-full text-[10px]">
                {recommendations.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('activities')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'activities'
                ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            Activity Ratings
          </button>
        </div>
      </div>

      {/* Tab Content 1: Recommendations */}
      {activeTab === 'recommendations' && (
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {recommendations.length === 0 ? (
            <div className="col-span-2 p-6 text-center text-slate-500 text-sm bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
              No special weather alerts or clothing changes required. Conditions are mild!
            </div>
          ) : (
            recommendations.map((rec) => (
              <div
                key={rec.id}
                className={`p-4 rounded-2xl border flex items-start gap-3.5 transition-all hover:scale-[1.01] ${
                  rec.severity === 'alert'
                    ? 'bg-rose-500/5 border-rose-500/30'
                    : rec.severity === 'warning'
                    ? 'bg-amber-500/5 border-amber-500/30'
                    : rec.severity === 'success'
                    ? 'bg-emerald-500/5 border-emerald-500/30'
                    : 'bg-sky-500/5 border-sky-500/30'
                }`}
              >
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-200/50 dark:border-slate-700/50 shrink-0 mt-0.5">
                  {renderRecommendationIcon(rec.iconName, rec.severity)}
                </div>

                <div className="space-y-1">
                  <div className="font-semibold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    <span>{rec.title}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rec.description}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab Content 2: Outdoor Activity Scores */}
      {activeTab === 'activities' && (
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activities.map((act) => (
            <div
              key={act.id}
              className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-white dark:bg-slate-700 shadow-sm border border-slate-200/50 dark:border-slate-600">
                      {renderActivityIcon(act.iconName)}
                    </div>
                    <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                      {act.name}
                    </span>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full border uppercase tracking-wider ${getBadgeStyle(
                      act.status
                    )}`}
                  >
                    {act.status}
                  </span>
                </div>

                {/* Score bar */}
                <div className="mt-3 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                    <span>Suitability Score</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{act.score}/100</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${getScoreColor(
                        act.score
                      )}`}
                      style={{ width: `${act.score}%` }}
                    />
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 bg-white/70 dark:bg-slate-800/80 p-2.5 rounded-xl border border-slate-200/40 dark:border-slate-700/40">
                {act.reason}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
