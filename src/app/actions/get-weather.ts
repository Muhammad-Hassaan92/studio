'use server';

interface WeatherData {
  temp: number;
  feels_like: number;
  rain_chance: number;
  weatherSummary: string; // A string summary for the AI
}

export async function getWeatherForCity(city: string): Promise<WeatherData | null> {
  const apiKey = process.env.WEATHER_API_KEY;
  if (!apiKey) {
    console.error("WEATHER_API_KEY is not set.");
    return null;
  }

  const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`;

  try {
    const geoResponse = await fetch(geoUrl);
    if (!geoResponse.ok) {
        console.error(`Failed to fetch geo data: ${geoResponse.statusText}`);
        return null;
    }
    const geoData = await geoResponse.json();

    if (!geoData || geoData.length === 0) {
      console.error(`Could not find coordinates for city: ${city}`);
      return null;
    }

    const { lat, lon } = geoData[0];

    // Fetch current weather and 5-day forecast
    const weatherUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    
    const weatherResponse = await fetch(weatherUrl);
     if (!weatherResponse.ok) {
        console.error(`Failed to fetch weather data: ${weatherResponse.statusText}`);
        return null;
    }
    const forecastData = await weatherResponse.json();
    
    const current = forecastData.list[0];
    const next24Hours = forecastData.list.slice(0, 8); // 8 * 3-hour intervals = 24 hours

    const maxRainChance = next24Hours.reduce((max: number, interval: any) => {
      return Math.max(max, interval.pop || 0);
    }, 0);
    
    const weatherSummary = `
      Current temperature: ${current.main.temp}°C (feels like ${current.main.feels_like}°C).
      Weather: ${current.weather[0].description}.
      Wind: ${current.wind.speed} m/s.
      Humidity: ${current.main.humidity}%.
      Cloudiness: ${current.clouds.all}%.
      Rain chance over next 24 hours: ${Math.round(maxRainChance * 100)}%.
      Forecast for next 24 hours:
      ${next24Hours.map((f:any) => `- ${new Date(f.dt * 1000).toLocaleTimeString()}: ${f.main.temp}°C, ${f.weather[0].description}, Rain chance: ${Math.round((f.pop || 0) * 100)}%`).join('\n')}
    `;

    return {
      temp: Math.round(current.main.temp),
      feels_like: Math.round(current.main.feels_like),
      rain_chance: Math.round(maxRainChance * 100),
      weatherSummary: weatherSummary.trim().replace(/\s+/g, ' '),
    };

  } catch (error) {
    console.error("Error fetching weather data:", error);
    return null;
  }
}
