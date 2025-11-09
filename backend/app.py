
from flask import Flask, request, jsonify
from flask_cors import CORS
from riot_api import get_account_by_puuid, get_champion_mastery, get_region_from_platform, get_recent_match_ids, get_champion_name, get_match_data
from generate_insights_bedrock import generate_insights_bedrock

app = Flask(__name__)
CORS(app)  # Allow frontend requests


@app.route("/api/player", methods=["GET"])
def player():
    riot_id = request.args.get("riot_id")
    tag = request.args.get("tag")
    platform = request.args.get("platform")

    if not riot_id or not tag or not platform:
        return jsonify({"error": "Missing parameters"}), 400

    try:
        # Step 1: Get PUUID
        region = get_region_from_platform(platform)
        puuid = get_account_by_puuid(riot_id, tag, region)
        
        if not puuid or isinstance(puuid, dict) and puuid.get("error"):
            return jsonify({"error": "Failed to get PUUID", "details": puuid}), 500
        
        # Step 2: Get champion mastery (top 5)
        mastery = get_champion_mastery(puuid, platform, top_k=5)
        print(mastery)

        # Step 3: Get recent 5 match IDs for match-by-match stats
        recent_matches = get_recent_match_ids(puuid, platform, count=20)

        # Gather match-by-match stats for last 20 matches
        match_stats = []
        for match_id in recent_matches:
            try:
                match = get_match_data(match_id, get_region_from_platform(platform))
                info = match.get("info", {})
                participants = info.get("participants", [])
                p = next((x for x in participants if x.get("puuid") == puuid), None)
                if p:
                    kills = p.get("kills", 0)
                    deaths = p.get("deaths", 0)
                    assists = p.get("assists", 0)
                    cs = p.get("totalMinionsKilled", 0) + p.get("neutralMinionsKilled", 0)
                    dmg = p.get("totalDamageDealtToChampions", 0)
                    minutes = info.get("gameDuration", 0) / 60.0 if info.get("gameDuration", 0) else 1
                    dpm = round(dmg / minutes, 1) if minutes else 0
                    kda = f"{kills}/{deaths}/{assists}"
                    win = p.get("win", False)
                    match_stats.append({
                        "matchId": match_id,
                        "kda": kda,
                        "kills": kills,
                        "deaths": deaths,
                        "assists": assists,
                        "cs": cs,
                        "dpm": dpm,
                        "win": win
                    })
            except Exception as e:
                print(f"[WARN] Could not fetch match {match_id}: {e}")

        # Map mastery data for frontend using DDragon
        mapped_mastery = []
        for champ in mastery:
            champ_id = champ.get("championId")
            mapped_mastery.append({
                "championId": champ_id,
                "championName": get_champion_name(champ_id),
                "championPoints": champ.get("championPoints", 0),
                "rank": champ.get("championLevel", 0)
            })
        print(mapped_mastery)
        return jsonify({
            "puuid": puuid,
            "top_champion_mastery": mapped_mastery,
            "recent_matches": recent_matches,
            "match_stats": match_stats
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500



@app.route("/api/bedrock-insight", methods=["POST"])
def bedrock_insight():
    try:
        data = request.get_json()
        mode = data.get("mode")
        player_data_json = data.get("player_data_json")
        champion_name = data.get("champion_name")
        match_data_json = data.get("match_data_json")
        player_puuid = data.get("player_puuid")
        player1_data_json = data.get("player1_data_json")
        player2_data_json = data.get("player2_data_json")
        player1_name = data.get("player1_name", "Player 1")
        player2_name = data.get("player2_name", "Player 2")
        messages = data.get("messages")

        if not mode:
            return jsonify({"error": "Missing mode parameter"}), 400

        result = generate_insights_bedrock(
            mode=mode,
            player_data_json=player_data_json,
            champion_name=champion_name,
            match_data_json=match_data_json,
            player_puuid=player_puuid,
            player1_data_json=player1_data_json,
            player2_data_json=player2_data_json,
            player1_name=player1_name,
            player2_name=player2_name,
            messages=messages
        )
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# New API endpoint for match data
@app.route("/api/match/<match_id>", methods=["GET"])
def match_data(match_id):
    try:
        platform = request.args.get("platform", "na1")
        region = get_region_from_platform(platform)
        from riot_api import get_match_data, get_match_timeline
        
        # Fetch both match data and timeline
        match_data = get_match_data(match_id, region)
        timeline_data = get_match_timeline(match_id, region)

        # --- Patch: Add summoner spell IDs to each participant ---
        try:
            participants = match_data.get("info", {}).get("participants", [])
            for p in participants:
                # These fields are already present in Riot API, but ensure they are included
                p["summoner1Id"] = p.get("summoner1Id")
                p["summoner2Id"] = p.get("summoner2Id")
        except Exception as e:
            print(f"[WARN] Could not patch summoner spell IDs: {e}")

        # Combine both in the response
        response = {
            "match": match_data,
            "timeline": timeline_data
        }

        return jsonify(response)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# New API endpoint for AI match analysis
@app.route("/api/match-analysis", methods=["POST"])
def match_analysis():
    try:
        data = request.get_json()
        match_data = data.get("match_data")
        puuid = data.get("puuid")
        
        if not match_data or not puuid:
            return jsonify({"error": "Missing match_data or puuid"}), 400
        
        # Generate AI analysis using unified Bedrock function
        result = generate_insights_bedrock(
            mode="match",
            match_data_json=match_data,
            player_puuid=puuid
        )
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    


# For local development
if __name__ == "__main__":
    app.run(debug=True)