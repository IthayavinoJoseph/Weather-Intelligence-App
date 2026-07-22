import { FullWeatherData, LocationResult, CurrentWeatherData, HourlyDataPoint, DailyForecast } from '../types/weather';

const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_BASE_URL = 'https://api.open-meteo.com/v1/forecast';

export async function searchCities(query: string): Promise<LocationResult[]> {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) return [];

  const url = `${GEOCODING_BASE_URL}?name=${encodeURIComponent(trimmed)}&count=10&language=en&format=json`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Geocoding failed with status ${res.status}`);
    }
    const data = await res.json();
    if (!data.results || !Array.isArray(data.results)) {
      return [];
    }
    return data.results;
  } catch (err: any) {
    console.error('Error in searchCities:', err);
    throw new Error(err.message || 'Failed to search for city. Please check your connection.');
  }
}

export async function fetchWeatherData(
  location: LocationResult
): Promise<FullWeatherData> {
  const { latitude: lat, longitude: lon } = location;

  const url = new URL(FORECAST_BASE_URL);
  url.searchParams.append('latitude', lat.toString());
  url.searchParams.append('longitude', lon.toString());
  url.searchParams.append(
    'current',
    'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m'
  );
  url.searchParams.append(
    'hourly',
    'temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,weather_code,pressure_msl,cloud_cover,visibility,wind_speed_10m,uv_index'
  );
  url.searchParams.append(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant'
  );
  url.searchParams.append('timezone', 'auto');

  try {
    const res = await fetch(url.toString());
    if (!res.ok) {
      throw new Error(`Weather service returned HTTP ${res.status}`);
    }
    const raw = await res.json();

    // Map current
    const current: CurrentWeatherData = {
      time: raw.current.time,
      temperature: raw.current.temperature_2m,
      windspeed: raw.current.wind_speed_10m,
      winddirection: raw.current.wind_direction_10m,
      weathercode: raw.current.weather_code,
      is_day: raw.current.is_day,
      relative_humidity: raw.current.relative_humidity_2m,
      apparent_temperature: raw.current.apparent_temperature,
      pressure: raw.current.pressure_msl,
      uv_index: raw.hourly?.uv_index?.[0] || 0,
      precipitation: raw.current.precipitation,
      cloud_cover: raw.current.cloud_cover,
    };

    // Map hourly array
    const hourlyTimes: string[] = raw.hourly.time || [];
    const hourly: HourlyDataPoint[] = hourlyTimes.slice(0, 48).map((t, idx) => ({
      time: t,
      temperature_2m: raw.hourly.temperature_2m?.[idx] ?? 0,
      apparent_temperature: raw.hourly.apparent_temperature?.[idx] ?? 0,
      precipitation_probability: raw.hourly.precipitation_probability?.[idx] ?? 0,
      weather_code: raw.hourly.weather_code?.[idx] ?? 0,
      relative_humidity: raw.hourly.relative_humidity_2m?.[idx] ?? 0,
      pressure_msl: raw.hourly.pressure_msl?.[idx] ?? 0,
      cloud_cover: raw.hourly.cloud_cover?.[idx] ?? 0,
      visibility: raw.hourly.visibility?.[idx] ?? 10000,
      wind_speed_10m: raw.hourly.wind_speed_10m?.[idx] ?? 0,
      uv_index: raw.hourly.uv_index?.[idx] ?? 0,
    }));

    // Map daily forecast array
    const dailyDates: string[] = raw.daily.time || [];
    const daily: DailyForecast[] = dailyDates.map((d, idx) => ({
      date: d,
      weather_code: raw.daily.weather_code?.[idx] ?? 0,
      temp_max: raw.daily.temperature_2m_max?.[idx] ?? 0,
      temp_min: raw.daily.temperature_2m_min?.[idx] ?? 0,
      apparent_temp_max: raw.daily.apparent_temperature_max?.[idx] ?? 0,
      apparent_temp_min: raw.daily.apparent_temperature_min?.[idx] ?? 0,
      sunrise: raw.daily.sunrise?.[idx] ?? '',
      sunset: raw.daily.sunset?.[idx] ?? '',
      uv_index_max: raw.daily.uv_index_max?.[idx] ?? 0,
      precipitation_sum: raw.daily.precipitation_sum?.[idx] ?? 0,
      precipitation_probability_max: raw.daily.precipitation_probability_max?.[idx] ?? 0,
      wind_speed_max: raw.daily.wind_speed_10m_max?.[idx] ?? 0,
      wind_gusts_max: raw.daily.wind_gusts_10m_max?.[idx] ?? 0,
      wind_direction_dominant: raw.daily.wind_direction_10m_dominant?.[idx] ?? 0,
    }));

    return {
      latitude: raw.latitude,
      longitude: raw.longitude,
      timezone: raw.timezone,
      timezone_abbreviation: raw.timezone_abbreviation,
      current,
      hourly,
      daily,
      location,
    };
  } catch (err: any) {
    console.error('Error fetching forecast data:', err);
    throw new Error(err.message || 'Unable to fetch weather forecast. Please try again.');
  }
}

export async function getLocationFromCoords(
  lat: number,
  lon: number
): Promise<LocationResult> {
  // Use reverse geocoding via Open-Meteo or fallback
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${lat.toFixed(2)},${lon.toFixed(2)}&count=1`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (data.results && data.results[0]) {
        return data.results[0];
      }
    }
  } catch (e) {
    // ignore, fall back
  }

  // Fallback location object if reverse geocoding is unavailable
  return {
    id: Date.now(),
    name: 'Current Location',
    latitude: lat,
    longitude: lon,
    country: 'Local Device',
  };
}
