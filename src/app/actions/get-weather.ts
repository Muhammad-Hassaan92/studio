'use server';

interface WeatherData {
  temp: number;
  feels_like: number;
  rain_chance: number;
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

    const weatherUrl = `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&exclude=minutely,hourly,daily,alerts&appid=${apiKey}&units=metric`;
    
    const weatherResponse = await fetch(weatherUrl);
     if (!weatherResponse.ok) {
        console.error(`Failed to fetch weather data: ${weatherResponse.statusText}`);
        return null;
    }
    const weatherData = await weatherResponse.json();
    
    const pop = weatherData.current.pop || 0;

    return {
      temp: Math.round(weatherData.current.temp),
      feels_like: Math.round(weatherData.current.feels_like),
      // 'pop' is probability of precipitation
      rain_chance: Math.round(pop * 100),
    };

  } catch (error) {
    console.error("Error fetching weather data:", error);
    return null;
  }
}
