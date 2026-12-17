import requests

def get_coordinates(city):

    url = f"https://geocoding-api.open-meteo.com/v1/search?name={city}"
    response = requests.get(url, timeout=10)
    response.raise_for_status()

    data = response.json()
    if not data.get("results"):
        return None, None

    results = data["results"]
    first_results = results[0]
    latitude = first_results["latitude"]
    longitude = first_results["longitude"]

    return latitude, longitude