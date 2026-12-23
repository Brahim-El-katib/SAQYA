const OPEN_METEO_BASE = 'https://api.open-meteo.com/v1/forecast';

// WMO Weather Code mappings
const WMO_CODES = {
  0: { condition: 'clear', icon: 'sun' },
  1: { condition: 'partlyCloudy', icon: 'cloud-sun' },
  2: { condition: 'partlyCloudy', icon: 'cloud-sun' },
  3: { condition: 'overcast', icon: 'cloud' },
  45: { condition: 'fog', icon: 'cloud-fog' },
  48: { condition: 'fog', icon: 'cloud-fog' },
  51: { condition: 'drizzle', icon: 'cloud-drizzle' },
  53: { condition: 'drizzle', icon: 'cloud-drizzle' },
  55: { condition: 'drizzle', icon: 'cloud-drizzle' },
  56: { condition: 'drizzle', icon: 'cloud-drizzle' },
  57: { condition: 'drizzle', icon: 'cloud-drizzle' },
  61: { condition: 'rain', icon: 'cloud-rain' },
  63: { condition: 'rain', icon: 'cloud-rain' },
  65: { condition: 'heavyRain', icon: 'cloud-rain-wind' },
  66: { condition: 'rain', icon: 'cloud-rain' },
  67: { condition: 'heavyRain', icon: 'cloud-rain-wind' },
  71: { condition: 'snow', icon: 'cloud-snow' },
  73: { condition: 'snow', icon: 'cloud-snow' },
  75: { condition: 'snow', icon: 'cloud-snow' },
  77: { condition: 'snow', icon: 'cloud-snow' },
  80: { condition: 'rain', icon: 'cloud-rain' },
  81: { condition: 'rain', icon: 'cloud-rain' },
  82: { condition: 'heavyRain', icon: 'cloud-rain-wind' },
  85: { condition: 'snow', icon: 'cloud-snow' },
  86: { condition: 'snow', icon: 'cloud-snow' },
  95: { condition: 'thunderstorm', icon: 'cloud-lightning' },
  96: { condition: 'thunderstorm', icon: 'cloud-lightning' },
  99: { condition: 'thunderstorm', icon: 'cloud-lightning' },
};

export function getWeatherInfo(code) {
  return WMO_CODES[code] || { condition: 'unknown', icon: 'cloud' };
}

export async function fetchWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
      'wind_direction_10m',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'et0_fao_evapotranspiration',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  });

  const response = await fetch(`${OPEN_METEO_BASE}?${params}`);

  if (!response.ok) {
    throw new Error(`Weather API returned ${response.status}`);
  }

  const data = await response.json();
  return transformWeatherData(data);
}

function transformWeatherData(raw) {
  const current = {
    temperature: raw.current?.temperature_2m,
    humidity: raw.current?.relative_humidity_2m,
    feelsLike: raw.current?.apparent_temperature,
    precipitation: raw.current?.precipitation,
    weatherCode: raw.current?.weather_code,
    windSpeed: raw.current?.wind_speed_10m,
    windDirection: raw.current?.wind_direction_10m,
    ...getWeatherInfo(raw.current?.weather_code),
  };

  const daily = [];
  if (raw.daily) {
    const days = raw.daily.time?.length || 0;
    for (let i = 0; i < days; i++) {
      daily.push({
        date: raw.daily.time[i],
        weatherCode: raw.daily.weather_code?.[i],
        tempMax: raw.daily.temperature_2m_max?.[i],
        tempMin: raw.daily.temperature_2m_min?.[i],
        precipitationSum: raw.daily.precipitation_sum?.[i],
        precipitationProbability: raw.daily.precipitation_probability_max?.[i],
        windSpeedMax: raw.daily.wind_speed_10m_max?.[i],
        evapotranspiration: raw.daily.et0_fao_evapotranspiration?.[i],
        ...getWeatherInfo(raw.daily.weather_code?.[i]),
      });
    }
  }

  return {
    current,
    daily,
    fetchedAt: new Date().toISOString(),
    timezone: raw.timezone,
  };
}

export default { fetchWeather, getWeatherInfo };
