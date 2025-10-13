
'use server';

interface WeatherData {
  temp: number;
  feels_like: number;
  description: string;
  wind_speed: number;
  rain_chance: number;
  weatherSummary: string;
}

export async function getWeatherForCity(city: string): Promise<WeatherData | null> {
  const apiKey = process.env.NEXT_PUBLIC_WEATHER_API_KEY;
  if (!apiKey) {
    console.error("WEATHER_API_KEY is not set.");
    return null;
  }

  const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

  try {
    const [weatherResponse, forecastResponse] = await Promise.all([
      fetch(weatherUrl),
      fetch(forecastUrl),
    ]);

    if (!weatherResponse.ok) {
        console.error(`Failed to fetch current weather data: ${weatherResponse.statusText}`);
        return null;
    }
    if (!forecastResponse.ok) {
        console.error(`Failed to fetch forecast data: ${forecastResponse.statusText}`);
        return null;
    }

    const weatherData = await weatherResponse.json();
    const forecastData = await forecastResponse.json();
    
    if (!weatherData || !forecastData || !forecastData.list) {
        console.error(`Invalid weather or forecast data for city: ${city}`);
        return null;
    }

    const next24Hours = forecastData.list.slice(0, 8); // 8 * 3-hour intervals = 24 hours

    const maxRainChance = next24Hours.reduce((max: number, interval: any) => {
      // 'pop' is the probability of precipitation, value between 0 and 1.
      return Math.max(max, interval.pop || 0);
    }, 0);
    
    const weatherSummary = `
      Current temperature: ${weatherData.main.temp}°C (feels like ${weatherData.main.feels_like}°C).
      Weather: ${weatherData.weather[0].description}.
      Wind: ${weatherData.wind.speed} m/s.
      Humidity: ${weatherData.main.humidity}%.
      Cloudiness: ${weatherData.clouds.all}%.
      Rain chance over next 24 hours: ${Math.round(maxRainChance * 100)}%.
      Forecast for next 24 hours:
      ${next24Hours.map((f:any) => `- ${new Date(f.dt * 1000).toLocaleTimeString()}: ${f.main.temp}°C, ${f.weather[0].description}, Rain chance: ${Math.round((f.pop || 0) * 100)}%`).join('\n')}
    `;

    return {
      temp: Math.round(weatherData.main.temp),
      feels_like: Math.round(weatherData.main.feels_like),
      description: weatherData.weather[0]?.description || 'N/A',
      wind_speed: weatherData.wind.speed,
      rain_chance: Math.round(maxRainChance * 100),
      weatherSummary: weatherSummary.trim().replace(/\s+/g, ' '),
    };

  } catch (error) {
    console.error("Error fetching weather data:", error);
    return null;
  }
}
