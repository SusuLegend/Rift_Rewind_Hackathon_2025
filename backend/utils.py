import requests
import os
import matplotlib.pyplot as plt
import dotenv
from datetime import datetime
from collections import defaultdict
import json
import pandas as pd 

dotenv.load_dotenv()  # Load environment variables from .env file
RIOT_API_KEY = os.environ.get("RIOT_API_KEY")


def get_player_participant_id(match_data, puuid):
    for idx, p in enumerate(match_data["metadata"]["participants"]):
        if p == puuid:
            return idx + 1

def extract_item_timeline(match_timeline, participant_id):
    events = []
    for frame in match_timeline["info"]["frames"]:
        for event in frame["events"]:
            if event.get("participantId") == participant_id and event["type"] in ["ITEM_PURCHASED", "ITEM_SOLD", "ITEM_UNDO"]:
                time_min = event["timestamp"] / 60000
                events.append({
                    "time_min": round(time_min, 2),
                    "event": event["type"],
                    "itemId": event["itemId"]
                })
    return pd.DataFrame(events)

def get_champion_data(champion_name):
    """
    Fetch champion data from Data Dragon for a given champion name.
    """
    try:
        url = f"https://ddragon.leagueoflegends.com/cdn/15.21.1/data/en_US/champion/{champion_name}.json"
        response = requests.get(url)
        response.raise_for_status()
        return json.dumps(response.json())
    except Exception as e:
        return json.dumps({"error": str(e)}), 500