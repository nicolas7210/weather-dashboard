import os
import certifi
from pathlib import Path
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv(Path(__file__).with_name(".env"))

client = MongoClient(
    os.environ["MONGODB_URI"],
    tlsCAFile=certifi.where(),
    serverSelectionTimeoutMS=5000
)

db = client["weather_dashboard"]
favorites = db["favorites"]

if __name__ == "__main__":
    client.admin.command("ping")
    print("Successfully connected to MongoDB!")