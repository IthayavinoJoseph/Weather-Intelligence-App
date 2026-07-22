export interface LocationResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  feature_code?: string;
  country_code?: string;
  admin1?: string; // State or province
  admin2?: string;
  country?: string;
  timezone?: string;
  population?: number;
}

export interface CurrentWeatherData {
  time: string;
  temperature: number;
  windspeed: number;
  winddirection: number;
  weathercode: number;
  is_day: number;
  relative_humidity?: number;
  apparent_temperature?: number;
  pressure?: number;
  uv_index?: number;
  precipitation?: number;
  cloud_cover?: number;
}

export interface HourlyDataPoint {
  time: string;
  temperature_2m: number;
  apparent_temperature: number;
  precipitation_probability: number;
  weather_code: number;
  relative_humidity: number;
  pressure_msl: number;
  cloud_cover: number;
  visibility: number;
  wind_speed_10m: number;
  uv_index: number;
}

export interface DailyForecast {
  date: string;
  weather_code: number;
  temp_max: number;
  temp_min: number;
  apparent_temp_max: number;
  apparent_temp_min: number;
  sunrise: string;
  sunset: string;
  uv_index_max: number;
  precipitation_sum: number;
  precipitation_probability_max: number;
  wind_speed_max: number;
  wind_gusts_max: number;
  wind_direction_dominant: number;
}

export interface FullWeatherData {
  latitude: number;
  longitude: number;
  timezone: string;
  timezone_abbreviation: string;
  current: CurrentWeatherData;
  hourly: HourlyDataPoint[];
  daily: DailyForecast[];
  location: LocationResult;
}

export type TemperatureUnit = 'celsius' | 'fahrenheit';
export type SpeedUnit = 'kmh' | 'mph' | 'ms';

export interface ActivityScore {
  id: string;
  name: string;
  iconName: string;
  score: number; // 0 to 100
  status: 'ideal' | 'good' | 'moderate' | 'poor' | 'unfavorable';
  reason: string;
}

export interface Recommendation {
  id: string;
  category: 'clothing' | 'umbrella' | 'uv' | 'wind' | 'health' | 'activities';
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'alert' | 'success';
  iconName: string;
}
