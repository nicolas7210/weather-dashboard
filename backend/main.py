from geocoding import get_coordinates
from weather import get_weather
from utils import celsius_to_fahrenheit
from utils import kmh_to_mph

def main():
    city = input("Enter a city: ")
    print(f"Fetching weather for {city}...")

    latitude, longitude = get_coordinates(city)

    weather = get_weather(latitude, longitude)

    fahrenheit = celsius_to_fahrenheit(weather["temperature"])
    mph = kmh_to_mph(weather["wind"])

    print(f"The temperature is {fahrenheit:.2f}°F")
    print(f"The humidity is {weather['humidity']}%")
    print(f"The wind speed is {mph:.2f} mph")

if __name__ == "__main__":
    main()