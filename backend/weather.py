import requests

def get_weather(latitude, longitude):
    weather_url = "https://api.open-meteo.com/v1/forecast"

    params = {
        "latitude": latitude,
        "longitude": longitude,
        "current": (
            "temperature_2m,"
            "relative_humidity_2m,"
            "wind_speed_10m,"
            "apparent_temperature,"
            "weather_code,"
            "is_day"
        ),
        "hourly": (
            "temperature_2m,"
            "weather_code,"
            "precipitation_probability"
        ),
        "daily": (
            "temperature_2m_max,"
            "temperature_2m_min,"
            "weather_code,"
            "sunrise,"
            "sunset,"
            "uv_index_max,"
            "precipitation_probability_max"
        ),
        "timezone": "auto",
        "forecast_days": 7
    }

    response = requests.get(
        weather_url, params=params, timeout=10
    )
    response.raise_for_status()

    weather_data = response.json()

    current = weather_data["current"]
    hourly = weather_data["hourly"]
    daily = weather_data["daily"]

    return {
        "temperature": current["temperature_2m"],
        "humidity": current["relative_humidity_2m"],
        "wind": current["wind_speed_10m"],
        "feels_like": current["apparent_temperature"],
        "weather_code": current["weather_code"],
        "is_day": current["is_day"],
        "time": current["time"],
        "timezone": weather_data["timezone"],
        "high": daily["temperature_2m_max"][0],
        "low": daily["temperature_2m_min"][0],
        "sunrise": daily["sunrise"][0],
        "sunset": daily["sunset"][0],
        "uv_index": daily["uv_index_max"][0],
        "hourly": hourly,
        "daily": daily
    }