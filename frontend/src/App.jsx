import { useState, useEffect } from "react";
import {
  Sun, Moon, Cloud, CloudSun, CloudMoon,
  CloudRain, CloudSnow, CloudLightning,
  CloudFog, Search, Droplets, Wind,
  Thermometer, Sunrise, Sunset, LoaderCircle, Star
} from "lucide-react";

import "./App.css";

const API_URL = "http://127.0.0.1:5000";

function weatherDescription(code) {
  if (code === 0) return "Clear";
  if (code <= 2) return "Partly Cloudy";
  if (code === 3) return "Overcast";
  if (code <= 48) return "Foggy";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain Showers";
  if (code <= 86) return "Snow Showers";
  return "Thunderstorm";
}

function WeatherIcon({ code, size = 32, isDay = 1 }) {
  let Icon = Sun;

  if (code === 0) Icon = isDay ? Sun : Moon;
  else if (code <= 2) Icon = isDay ? CloudSun : CloudMoon;
  else if (code === 3) Icon = Cloud;
  else if (code <= 48) Icon = CloudFog;
  else if (code <= 67) Icon = CloudRain;
  else if (code <= 77) Icon = CloudSnow;
  else if (code <= 82) Icon = CloudRain;
  else if (code <= 86) Icon = CloudSnow;
  else Icon = CloudLightning;

  return <Icon size={size} strokeWidth={1.5} />;
}

function formatTime(time) {
  return new Date(time).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit"
  });
}

function formatDay(date) {
  return new Date(date + "T12:00:00").toLocaleDateString(
    "en-US", { weekday: "short" }
  );
}

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [favorites, setFavorites] = useState([]);
  const [favoriteError, setFavoriteError] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadFavorites() {
    try {
      const response = await fetch(`${API_URL}/favorites`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error("Unable to load favorites.");
      }

      setFavorites(data);
      setFavoriteError("");

    } catch (err) {
      setFavoriteError(err.message);
    }
  }

  useEffect(() => {
    loadFavorites();
  }, []);

  const isFavorite = weather && favorites.some(
    (favorite) =>
      favorite.city.toLowerCase() === weather.city.toLowerCase()
  );

  async function saveFavorite() {
    if (!weather || isFavorite || saving) return;

    setSaving(true);
    setFavoriteError("");

    try {
      const response = await fetch(`${API_URL}/favorites`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          city: weather.city
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save city.");
      }

      await loadFavorites();

    } catch (err) {
      setFavoriteError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function fetchWeather(cityName) {
    setError("");

    if (!cityName.trim()) {
      setError("Please enter a city.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/weather/${encodeURIComponent(cityName.trim())}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to fetch weather.");
      }

      setWeather(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function searchWeather(e) {
    e.preventDefault();
    fetchWeather(city);
  }

  function selectFavorite(cityName) {
    setCity(cityName);
    fetchWeather(cityName);
  }

  let theme = "default";

  if (weather) {
    if (!weather.is_day) theme = "night";
    else if (weather.weather_code <= 2) theme = "sunny";
    else if (weather.weather_code <= 48) theme = "cloudy";
    else theme = "rainy";
  }

  return (
    <div className={`dashboard ${theme}`}>
      <main className="container">

        <header>
          <div className="brand">
            <CloudSun size={30} />
            <span>Atmosphere</span>
          </div>
          <span className="subtitle">
            Your weather, simplified.
          </span>
        </header>

        <form className="search-bar" onSubmit={searchWeather}>
          <Search size={22} />

          <input
            placeholder="Search for a city..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />

          <button disabled={loading}>
            {loading ? (
              <LoaderCircle className="spinner" size={20} />
            ) : "Search"}
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        {favoriteError && (
          <p className="error">{favoriteError}</p>
        )}

        {favorites.length > 0 && (
          <section className="glass favorites-section">
            <h3 className="section-title">
              FAVORITE CITIES
            </h3>

            <div className="favorites-list">
              {favorites.map((favorite, index) => (
                <button
                  key={index}
                  className="favorite-city"
                  disabled={loading}
                  onClick={() => selectFavorite(favorite.city)}
                >
                  <Star size={16} />
                  {favorite.city}
                </button>
              ))}
            </div>
          </section>
        )}

        {!weather && !loading && (
          <div className="welcome">
            <CloudSun size={100} strokeWidth={1} />
            <h1>Explore the weather</h1>
            <p>
              Search any city to see its current
              conditions and forecast.
            </p>
          </div>
        )}

        {weather && (
          <div className="weather-content">

            <section className="hero glass">
              <div>
                <p className="eyebrow">CURRENT WEATHER</p>

                <div className="city-heading">
                  <h1>{weather.city}</h1>

                  <button
                    className={`favorite-button ${isFavorite ? "saved" : ""}`}
                    onClick={saveFavorite}
                    disabled={saving || isFavorite || loading}
                    aria-label="Save city to favorites"
                    title={isFavorite ? "Already saved" : "Save to favorites"}
                  >
                    <Star
                      size={26}
                      fill={isFavorite ? "currentColor" : "none"}
                    />
                  </button>
                </div>

                <div className="temperature">
                  {weather.temperature}°
                </div>

                <h2>
                  {weatherDescription(weather.weather_code)}
                </h2>

                <p>Feels like {weather.feels_like}°</p>

                <p>
                  H: {weather.high}° &nbsp;
                  L: {weather.low}°
                </p>
              </div>

              <div className="hero-icon">
                <WeatherIcon
                  code={weather.weather_code}
                  isDay={weather.is_day}
                  size={150}
                />
              </div>
            </section>

            <section className="glass">
              <h3 className="section-title">
                HOURLY FORECAST
              </h3>

              <div className="hourly">
                {weather.hourly.map((hour) => (
                  <div className="hour" key={hour.time}>
                    <span>{formatTime(hour.time)}</span>
                    <WeatherIcon code={hour.weather_code} />
                    <strong>{hour.temperature}°</strong>
                    <small>{hour.rain}% rain</small>
                  </div>
                ))}
              </div>
            </section>

            <div className="details-grid">

              <section className="glass metric">
                <Droplets />
                <span>HUMIDITY</span>
                <strong>{weather.humidity}%</strong>
              </section>

              <section className="glass metric">
                <Wind />
                <span>WIND SPEED</span>
                <strong>{weather.wind} mph</strong>
              </section>

              <section className="glass metric">
                <Thermometer />
                <span>FEELS LIKE</span>
                <strong>{weather.feels_like}°</strong>
              </section>

              <section className="glass metric">
                <Sun />
                <span>UV INDEX</span>
                <strong>{weather.uv_index}</strong>
              </section>

              <section className="glass metric">
                <Sunrise />
                <span>SUNRISE</span>
                <strong>{formatTime(weather.sunrise)}</strong>
              </section>

              <section className="glass metric">
                <Sunset />
                <span>SUNSET</span>
                <strong>{formatTime(weather.sunset)}</strong>
              </section>

            </div>

            <section className="glass">
              <h3 className="section-title">
                7-DAY FORECAST
              </h3>

              {weather.daily.map((day, index) => (
                <div className="daily-row" key={day.date}>
                  <span>
                    {index === 0 ? "Today" : formatDay(day.date)}
                  </span>

                  <WeatherIcon code={day.weather_code} />

                  <span className="low">{day.low}°</span>

                  <div className="temperature-bar">
                    <div />
                  </div>

                  <strong>{day.high}°</strong>
                </div>
              ))}
            </section>

          </div>
        )}

        <footer>Weather data provided by Open-Meteo</footer>

      </main>
    </div>
  );
}

export default App;