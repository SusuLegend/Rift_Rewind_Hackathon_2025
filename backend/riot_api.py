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
print(RIOT_API_KEY)

PLATFORM_TO_REGION = {
    "br1": "americas",
    "eun1": "europe",
    "euw1": "europe",
    "jp1": "asia",
    "kr": "asia",
    "la1": "americas",
    "la2": "americas",
    "na1": "americas",
    "oc1": "sea",
    "tr1": "europe",
    "ru": "europe",
    "ph2": "sea",
    "sg2": "sea",
    "th2": "sea",
    "tw2": "sea",
    "vn2": "sea"
}

def get_region_from_platform(platform_code: str):
    return PLATFORM_TO_REGION.get(platform_code.lower())

def get_account_by_puuid(game_name, tag_line, region="americas"):
    """
    Fetch account info from Riot API using gameName and tagLine.
    region: Use 'asia', 'americas', or 'europe' as appropriate for the account route.
    """
    try:
        url = f"https://{region}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/{game_name}/{tag_line}"
        response = requests.get(url, headers={"X-Riot-Token": RIOT_API_KEY})
        response.raise_for_status()
        data = response.json()
        puuid = data.get("puuid")
        print(puuid)
        if not puuid:
            return {"error": "No puuid found in response", "response": data}
        return puuid
    except Exception as e:
        return {"error": str(e)}

# Print champion mastery for the player
def get_champion_mastery(puuid, platform, top_k=5):
    """
    Fetch champion mastery data for a player by PUUID.

    Parameters:
        puuid (str): Player's PUUID.
        platform (str): Platform routing region (e.g., 'na1', 'euw1', 'kr').
        top_k (int, optional): Number of top champions to return (by mastery points).

    Returns:
        list[dict] | dict: List of champion mastery entries or an error message.
    """
    try:
        url = f"https://{platform}.api.riotgames.com/lol/champion-mastery/v4/champion-masteries/by-puuid/{puuid}"
        headers = {"X-Riot-Token": RIOT_API_KEY}
        response = requests.get(url, headers=headers)
        response.raise_for_status()

        mastery_data = response.json()

        # If top_k is specified, slice the list
        if top_k is not None and isinstance(top_k, int):
            mastery_data = mastery_data[:top_k]

        return mastery_data

    except requests.exceptions.HTTPError as err:
        return {"error": f"HTTP {response.status_code}: {response.text}"}
    except Exception as e:
        return {"error": str(e)}

def get_recent_matches(puuid, region="asia", count=5):
    """
    Fetch a list of recent match IDs for a player.
    Riot API max 'count' is 100 per call.
    """
    url = f"https://{region}.api.riotgames.com/lol/match/v5/matches/by-puuid/{puuid}/ids"
    headers = {"X-Riot-Token": RIOT_API_KEY}
    params = {"start": 0, "count": count}

    try:
        response = requests.get(url, headers=headers, params=params)
        response.raise_for_status()
        return response.json()
    except Exception as e:
        print(f"[ERROR] Fetching match IDs failed: {e}")
        return []

def get_recent_match_ids(puuid, platform, count=10):
    """
    Fetch recent match IDs for a player using platform to determine region.
    This is the function used by app.py. Now filters for specific queue types.
    """
    region = get_region_from_platform(platform)
    
    # Define allowed queue IDs
    allowed_queues = [420, 440, 400, 430, 450, 900]  # Ranked Solo/Duo, Ranked Flex, Normal Draft, Normal Blind, ARAM, URF
    
    # Fetch more matches initially to account for filtering
    all_matches = get_recent_matches(puuid, region, count * 3)  # Get 3x more to ensure we have enough after filtering
    
    if not all_matches:
        return []
    
    # Filter matches by queue type
    filtered_matches = []
    for match_id in all_matches:
        try:
            # Fetch match data to check queue ID
            match_data = get_match_data(match_id, region)
            queue_id = match_data.get("info", {}).get("queueId")
            
            if queue_id in allowed_queues:
                filtered_matches.append(match_id)
                
            # Stop when we have enough matches
            if len(filtered_matches) >= count:
                break
                
        except Exception as e:
            print(f"[ERROR] Failed to fetch match {match_id} for filtering: {e}")
            continue
    
    return filtered_matches[:count]

def get_match_timeline(match_id, region="asia"):
    url = f"https://{region}.api.riotgames.com/lol/match/v5/matches/{match_id}/timeline"
    r = requests.get(url, headers={"X-Riot-Token": RIOT_API_KEY})
    r.raise_for_status()
    return r.json()

def get_match_data(match_id, region="asia"):
    url = f"https://{region}.api.riotgames.com/lol/match/v5/matches/{match_id}"
    r = requests.get(url, headers={"X-Riot-Token": RIOT_API_KEY})
    r.raise_for_status()
    return r.json()

# -----------------------------
# Data Dragon (DDragon) helpers
# -----------------------------
# These functions fetch the static champion data from Riot's Data Dragon CDN
# and build a mapping from numeric champion ID (key) to champion name (id).
# The mapping is cached in-memory to avoid repeated network calls.
CHAMPION_MAP = None

def fetch_ddragon_champion_map(locale: str = "en_US", force_refresh: bool = False) -> dict:
    """
    Fetch the champion mapping from Data Dragon and return a dict[int->str].

    Parameters:
        locale: Locale to use for Data Dragon (default en_US).
        force_refresh: If True, bypass the in-memory cache and refetch.

    Returns:
        A mapping where keys are champion numeric IDs (int) and values are champion names (str).
    """
    global CHAMPION_MAP
    if CHAMPION_MAP is not None and not force_refresh:
        return CHAMPION_MAP

    try:
        versions_url = "https://ddragon.leagueoflegends.com/api/versions.json"
        vresp = requests.get(versions_url, timeout=8)
        vresp.raise_for_status()
        versions = vresp.json()
        latest = versions[0] if isinstance(versions, list) and versions else "15.21.1"

        champ_url = f"https://ddragon.leagueoflegends.com/cdn/{latest}/data/{locale}/champion.json"
        r = requests.get(champ_url, timeout=8)
        r.raise_for_status()
        data = r.json()

        mapping = {}
        # Data structure: data['data'] is a dict keyed by champion id string (like 'Aatrox'), each value has 'key' (numeric id as string) and 'id' (name)
        for champ_key, champ_val in data.get("data", {}).items():
            key = champ_val.get("key")
            name = champ_val.get("id")
            if key and name:
                try:
                    mapping[int(key)] = name
                except Exception:
                    # ignore malformed keys
                    continue

        CHAMPION_MAP = mapping
        return CHAMPION_MAP
    except Exception as e:
        print(f"[ERROR] Fetching DDragon champion data failed: {e}")
        # Fallback: empty mapping
        CHAMPION_MAP = {}
        return CHAMPION_MAP

def get_champion_name(champion_id, locale: str = "en_US") -> str:
    """
    Return the champion name for a given numeric champion ID using Data Dragon mapping.

    If the mapping cannot be fetched or the ID is not found, returns the ID as string.
    """
    try:
        mapping = fetch_ddragon_champion_map(locale)
        return mapping.get(int(champion_id), str(champion_id))
    except Exception:
        return str(champion_id)

    
if __name__ == "__main__":
    # Example usage
    player_puuid = get_account_by_puuid("Hai", "NA1", region="americas")
    print("Account Info:", player_puuid)


    all_masteries = get_champion_mastery(player_puuid, "na1")
    #print("All Champion Masteries:", all_masteries)
    
    get_recent_matches = get_recent_matches(player_puuid, region="americas", count=10)
    #print("Recent Matches:", get_recent_matches)
    
    match_id = get_recent_matches[0]
    match_data = get_match_data(match_id, region="americas")
    print("Match Data:", match_data)

    timeline = get_match_timeline(match_id, region="americas")
    print("Match Timeline:", timeline)
