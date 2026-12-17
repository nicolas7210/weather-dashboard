import requests
from flask import Flask, jsonify, request
from flask_cors import CORS
from geocoding import get_coordinates
from weather import get_weather
from utils import celsius_to_fahrenheit, kmh_to_mph
from database import favorites

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173"])


@app.route("/")
def home():
    return "Weather API is running!"


@app.route("/weather/<city>")
def weather(city):
    try:
        latitude, longitude = get_coordinates(city)

        if latitude is None or longitude is None:
            return jsonify({"error": "City not found"}), 404

        data = get_weather(latitude, longitude)

        def fahrenheit(temp):
            return round(celsius_to_fahrenheit(temp))

        hourly = []

        for i, time in enumerate(data["hourly"]["time"]):
            if time >= data["time"]:
                hourly.append({
                    "time": time,
                    "temperature": fahrenheit(
                        data["hourly"]["temperature_2m"][i]
                    ),
                    "weather_code": data["hourly"]["weather_code"][i],
                    "rain": data["hourly"]["precipitation_probability"][i]
                })

            if len(hourly) == 24:
                break

        daily = []

        for i, date in enumerate(data["daily"]["time"]):
            daily.append({
                "date": date,
                "high": fahrenheit(
                    data["daily"]["temperature_2m_max"][i]
                ),
                "low": fahrenheit(
                    data["daily"]["temperature_2m_min"][i]
                ),
                "weather_code": data["daily"]["weather_code"][i],
                "rain": data["daily"]["precipitation_probability_max"][i]
            })

        return jsonify({
            "city": city,
            "temperature": fahrenheit(data["temperature"]),
            "feels_like": fahrenheit(data["feels_like"]),
            "humidity": data["humidity"],
            "wind": round(kmh_to_mph(data["wind"]), 1),
            "weather_code": data["weather_code"],
            "is_day": data["is_day"],
            "high": fahrenheit(data["high"]),
            "low": fahrenheit(data["low"]),
            "sunrise": data["sunrise"],
            "sunset": data["sunset"],
            "uv_index": data["uv_index"],
            "timezone": data["timezone"],
            "hourly": hourly,
            "daily": daily
        })

    except requests.exceptions.RequestException:
        return jsonify({
            "error": "Unable to fetch weather data"
        }), 502


@app.route("/favorites", methods=["POST"])
def add_favorite():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON data"}), 400

    city = data.get("city")

    if not isinstance(city, str) or not city.strip():
        return jsonify({"error": "City is required"}), 400

    city = city.strip()

    favorites.insert_one({"city": city})

    return jsonify({"message": "City saved successfully"}), 201

@app.route("/favorites", methods=["GET"])
def get_favorites():
    cities = list(favorites.find({}, {"_id": 0}))
    return jsonify(cities)


if __name__ == "__main__":
    app.run(debug=True)