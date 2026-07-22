import { CurrentWeatherData, DailyForecast, HourlyDataPoint, Recommendation, ActivityScore } from '../types/weather';
import { getWeatherInfo } from './weatherCodes';

export function generateSmartRecommendations(
  current: CurrentWeatherData,
  hourly: HourlyDataPoint[],
  daily: DailyForecast[]
): Recommendation[] {
  const recommendations: Recommendation[] = [];
  const today = daily[0];
  const info = getWeatherInfo(current.weathercode);

  // 1. Umbrella / Rain Advisory
  const next8Hours = hourly.slice(0, 8);
  const maxRainProbNext8h = Math.max(...next8Hours.map((h) => h.precipitation_probability || 0), 0);
  const isRainyNow = info.isRain;

  if (isRainyNow) {
    recommendations.push({
      id: 'umbrella-now',
      category: 'umbrella',
      title: 'Rain in Progress — Umbrella Required',
      description: 'Active precipitation detected. Waterproof outerwear and an umbrella are essential right now.',
      severity: 'alert',
      iconName: 'Umbrella',
    });
  } else if (maxRainProbNext8h >= 40) {
    const rainyHour = next8Hours.find((h) => h.precipitation_probability >= 40);
    const rainTime = rainyHour ? new Date(rainyHour.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'later today';
    recommendations.push({
      id: 'umbrella-later',
      category: 'umbrella',
      title: `High Rain Chance Around ${rainTime} (${maxRainProbNext8h}%)`,
      description: 'Rain is likely in the coming hours. Pack an umbrella before leaving home.',
      severity: 'warning',
      iconName: 'Umbrella',
    });
  }

  // 2. UV Index Advisory
  const currentUv = current.uv_index ?? today?.uv_index_max ?? 0;
  if (currentUv >= 8) {
    recommendations.push({
      id: 'uv-extreme',
      category: 'uv',
      title: 'Very High UV Warning (UV ' + Math.round(currentUv) + ')',
      description: 'Extreme solar radiation. Apply SPF 50+ sunscreen, wear UV sunglasses and a wide-brim hat.',
      severity: 'alert',
      iconName: 'Sun',
    });
  } else if (currentUv >= 5) {
    recommendations.push({
      id: 'uv-moderate',
      category: 'uv',
      title: 'Moderate to High UV Level (UV ' + Math.round(currentUv) + ')',
      description: 'Sun protection recommended during midday hours. Seek shade during peak sun.',
      severity: 'warning',
      iconName: 'SunMedium',
    });
  }

  // 3. Clothing & Layering Advisory
  const feelsLike = current.apparent_temperature ?? current.temperature;
  if (feelsLike < 0) {
    recommendations.push({
      id: 'cloth-freezing',
      category: 'clothing',
      title: 'Freezing Conditions — Bundle Up',
      description: 'Sub-zero temperatures felt. Wear heavy winter down jacket, thermal baselayers, insulated gloves, and beanie.',
      severity: 'alert',
      iconName: 'Shirt',
    });
  } else if (feelsLike < 10) {
    recommendations.push({
      id: 'cloth-cold',
      category: 'clothing',
      title: 'Chilly Weather Apparel',
      description: 'Cold breeze present. A warm wool coat or insulated jacket with a scarf is recommended.',
      severity: 'info',
      iconName: 'Shirt',
    });
  } else if (feelsLike < 18) {
    recommendations.push({
      id: 'cloth-mild',
      category: 'clothing',
      title: 'Cool & Mild — Layer Up',
      description: 'Comfortable cool conditions. A light jacket, hoodie, or cozy sweater will keep you comfortable.',
      severity: 'info',
      iconName: 'Shirt',
    });
  } else if (feelsLike <= 25) {
    recommendations.push({
      id: 'cloth-warm',
      category: 'clothing',
      title: 'Optimal Warmth',
      description: 'Pleasant temperatures! Breathable t-shirt and jeans or light trousers are perfect.',
      severity: 'success',
      iconName: 'Shirt',
    });
  } else {
    recommendations.push({
      id: 'cloth-hot',
      category: 'clothing',
      title: 'Warm & Sunny Outfit',
      description: 'High heat. Wear light-colored, loose cotton apparel and stay hydrated with plenty of fluids.',
      severity: 'info',
      iconName: 'Shirt',
    });
  }

  // 4. Wind & Gust Advisory
  if (current.windspeed >= 30) {
    recommendations.push({
      id: 'wind-strong',
      category: 'wind',
      title: `Breezy Wind Speed (${Math.round(current.windspeed)} km/h)`,
      description: 'Strong gusts detected. Secure loose balcony items, outdoor furniture, and drive carefully.',
      severity: 'warning',
      iconName: 'Wind',
    });
  }

  // 5. High Humidity or Freeze Caution
  if ((current.relative_humidity ?? 0) >= 85 && current.temperature >= 22) {
    recommendations.push({
      id: 'humidity-high',
      category: 'health',
      title: 'Muggy & High Humidity',
      description: 'High moisture levels make it feel warmer. Paces yourself during heavy physical exertion.',
      severity: 'info',
      iconName: 'Droplets',
    });
  }

  return recommendations;
}

export function calculateActivityScores(
  current: CurrentWeatherData,
  hourly: HourlyDataPoint[],
  daily: DailyForecast[]
): ActivityScore[] {
  const temp = current.temperature;
  const feelsLike = current.apparent_temperature ?? temp;
  const wind = current.windspeed;
  const humidity = current.relative_humidity ?? 50;
  const info = getWeatherInfo(current.weathercode);
  const next6hRainProb = Math.max(...hourly.slice(0, 6).map((h) => h.precipitation_probability || 0), 0);
  const uv = current.uv_index ?? daily[0]?.uv_index_max ?? 3;
  const isDay = current.is_day === 1;

  const activities: ActivityScore[] = [];

  // Helper score calculator
  const getStatus = (score: number): ActivityScore['status'] => {
    if (score >= 85) return 'ideal';
    if (score >= 70) return 'good';
    if (score >= 50) return 'moderate';
    if (score >= 30) return 'poor';
    return 'unfavorable';
  };

  // 1. 🏃 Running / Jogging
  let runScore = 100;
  if (temp < 0) runScore -= 35;
  else if (temp < 8) runScore -= 15;
  else if (temp > 22 && temp <= 28) runScore -= 20;
  else if (temp > 28) runScore -= 45;

  if (info.isRain) runScore -= 50;
  else if (next6hRainProb > 40) runScore -= 25;

  if (wind > 25) runScore -= 20;
  if (humidity > 80) runScore -= 15;
  if (uv > 8) runScore -= 15;
  runScore = Math.max(0, Math.min(100, runScore));

  activities.push({
    id: 'running',
    name: 'Outdoor Running',
    iconName: 'Footprints',
    score: runScore,
    status: getStatus(runScore),
    reason:
      runScore >= 80
        ? 'Crisp air and low rain risk make this an ideal time for a workout run.'
        : info.isRain
        ? 'Wet roads and active rainfall increase slip risk.'
        : temp > 28
        ? 'High heat causes elevated heart strain. Prefer early morning or indoor treadmills.'
        : 'Moderate conditions. Keep a steady pace and hydrate.',
  });

  // 2. 🚴 Cycling / Biking
  let bikeScore = 100;
  if (wind > 35) bikeScore -= 60;
  else if (wind > 20) bikeScore -= 30;

  if (info.isRain) bikeScore -= 65;
  else if (next6hRainProb > 30) bikeScore -= 30;

  if (feelsLike < 5) bikeScore -= 30;
  if (feelsLike > 32) bikeScore -= 35;
  bikeScore = Math.max(0, Math.min(100, bikeScore));

  activities.push({
    id: 'cycling',
    name: 'Cycling & Biking',
    iconName: 'Bike',
    score: bikeScore,
    status: getStatus(bikeScore),
    reason:
      bikeScore >= 80
        ? 'Calm winds and clear pavement offer smooth riding conditions.'
        : wind > 25
        ? 'Headwinds and strong cross-gusts will make pedaling tough.'
        : info.isRain
        ? 'Slippery tarmac and low visibility reduce safety.'
        : 'Fair conditions for a recreational ride.',
  });

  // 3. 🧺 Picnic & Outdoor Dining
  let picnicScore = 100;
  if (!isDay) picnicScore -= 40;
  if (temp < 15) picnicScore -= (15 - temp) * 5;
  if (temp > 30) picnicScore -= (temp - 30) * 5;
  if (info.isRain) picnicScore -= 80;
  else if (next6hRainProb > 25) picnicScore -= 40;
  if (wind > 25) picnicScore -= 30;
  picnicScore = Math.max(0, Math.min(100, picnicScore));

  activities.push({
    id: 'picnic',
    name: 'Outdoor Dining / Picnic',
    iconName: 'Utensils',
    score: picnicScore,
    status: getStatus(picnicScore),
    reason:
      picnicScore >= 80
        ? 'Warm, pleasant breeze and dry conditions — perfect for patio dining or park picnics.'
        : info.isRain
        ? 'Rainfall makes outdoor dining impractical.'
        : !isDay
        ? 'Cooler evening temperatures outdoors.'
        : 'Fair weather, but bring a jacket or outdoor shelter.',
  });

  // 4. 📸 Outdoor Photography
  let photoScore = 100;
  const cloudCover = current.cloud_cover ?? 30;
  if (info.isSevere) photoScore -= 70;
  if (cloudCover > 20 && cloudCover < 70) photoScore += 10; // Dynamic sky!
  if (info.isRain) photoScore -= 35;
  photoScore = Math.max(0, Math.min(100, photoScore));

  activities.push({
    id: 'photography',
    name: 'Landscape Photography',
    iconName: 'Camera',
    score: photoScore,
    status: getStatus(photoScore),
    reason:
      photoScore >= 80
        ? 'Great ambient lighting and atmospheric cloud texture for crisp outdoor shots.'
        : info.isSevere
        ? 'Severe weather limits outdoor equipment camera safety.'
        : 'Decent shooting conditions available.',
  });

  // 5. 🌌 Stargazing / Astronomy
  let starScore = 100;
  if (isDay) starScore = 10; // Stargazing is best at night!
  else {
    if (cloudCover > 70) starScore -= 70;
    else if (cloudCover > 30) starScore -= 40;
    if (info.isRain || info.isSnow) starScore -= 80;
  }
  starScore = Math.max(0, Math.min(100, starScore));

  activities.push({
    id: 'stargazing',
    name: 'Stargazing / Night Sky',
    iconName: 'Sparkles',
    score: starScore,
    status: getStatus(starScore),
    reason:
      isDay
        ? 'Wait until after dusk/nightfall for celestial viewing.'
        : starScore >= 75
        ? 'Clear nocturnal sky with minimal cloud obstruction for star viewing.'
        : 'Cloud haze will obscure fainter constellations.',
  });

  // 6. 👕 Laundry Outdoor Drying
  let laundryScore = 100;
  if (info.isRain || next6hRainProb > 20) laundryScore -= 85;
  if (humidity > 70) laundryScore -= 40;
  if (temp < 12) laundryScore -= 30;
  if (wind < 5) laundryScore -= 15;
  laundryScore = Math.max(0, Math.min(100, laundryScore));

  activities.push({
    id: 'laundry',
    name: 'Outdoor Line Drying',
    iconName: 'Wind',
    score: laundryScore,
    status: getStatus(laundryScore),
    reason:
      laundryScore >= 80
        ? 'Dry air, warm sun, and gentle airflow will dry laundry quickly outdoors.'
        : info.isRain
        ? 'Rain risk makes outdoor line drying unsuitable.'
        : 'Drying will take longer due to elevated air moisture.',
  });

  return activities;
}
