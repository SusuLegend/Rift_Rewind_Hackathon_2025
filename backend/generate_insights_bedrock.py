import re
import os
import json
import requests

# Utility to clean LLM output of [Assistant] and [User] tags
def clean_llm_output(text):
    # Remove leading [Assistant] or [User] tags (and possible duplicates)
    return re.sub(r'^(\[Assistant\]|\[User\])+\s*', '', text).strip()

def _call_bedrock_api(prompt):
    """
    Helper function to make API calls to Bedrock.
    """
    bedrock_api_key = os.environ.get("BEDROCK_API_KEY")
    if not bedrock_api_key:
        return {"error": "Bedrock API key not found in environment variables"}
    bedrock_url = "https://bedrock-runtime.us-east-1.amazonaws.com/model/meta.llama3-70b-instruct-v1:0/invoke"
    headers = {
        "Authorization": f"Bearer {bedrock_api_key}",
        "Content-Type": "application/json"
    }
    payload = {
        "prompt": prompt,
        "temperature": 0.7,
        "top_p": 0.9
    }
    try:
        response = requests.post(bedrock_url, headers=headers, data=json.dumps(payload))
        if response.status_code != 200:
            return {"error": f"Bedrock API error: {response.status_code} {response.text}"}
        result = response.json()
        insight = result.get("generation") or result.get("output") or result.get("completion") or result.get("text") or str(result)
        return {
            "insight": insight,
            "feedback": "See insight for detailed feedback."
        }
    except Exception as e:
        return {"error": f"Exception calling Bedrock API: {str(e)}"}

def format_messages(messages):
    if not messages:
        return ""
    formatted = []
    for m in messages:
        role = m.get('role', 'user').capitalize()
        content = m.get('content', '')
        formatted.append(f"[{role}] {content}")
    return '\n'.join(formatted) + '\n'


# --- Mode-specific insight functions ---
def generate_player_insight_bedrock(player_data_json, champion_name, messages=None):
    if messages is None:
        messages = []
    if not player_data_json or not champion_name:
        return {"error": "Missing player_data_json or champion_name for player insight."}
    user_prompt = (
        f"You are a League of Legends coach AI. Analyze the following player's stats and champion mastery for {champion_name}. "
        f"Compare them to high-elo or pro player stats for the same champion. Give actionable feedback and insights to help the player improve. Be specific and constructive.\n\n"
        f"Player Data (JSON):\n{json.dumps(player_data_json, indent=2)}\n\n"
        f"Your response should include:\n"
        f"- A summary of the player's strengths and weaknesses on {champion_name}\n"
        f"- How they compare to top players on this champion\n"
        f"- 2-3 actionable tips to improve\n\n"
        f"Keep your response concise and under 300 words."
    )
    messages.append({"role": "user", "content": user_prompt})
    prompt = format_messages(messages)
    response = _call_bedrock_api(prompt)
    if "insight" in response:
        cleaned = clean_llm_output(response["insight"])
        messages.append({"role": "assistant", "content": cleaned})
    response["messages"] = messages
    return response

def generate_match_insight_bedrock(match_data_json, player_puuid=None, messages=None):
    if messages is None:
        messages = []
    if not match_data_json:
        return {"error": "Missing match_data_json for match insight."}
    match_info = match_data_json.get('match', {}).get('info', {})
    timeline_info = match_data_json.get('timeline', {}).get('info', {})
    participants = match_info.get('participants', [])
    game_duration = match_info.get('gameDuration', 0)
    game_mode = match_info.get('gameMode', 'Unknown')
    target_player = None
    if player_puuid:
        target_player = next((p for p in participants if p.get('puuid') == player_puuid), None)
    if not target_player and participants:
        target_player = participants[0]
    if not target_player:
        return {"error": "No player data found in match"}
    timeline_events = []
    if timeline_info and timeline_info.get('frames'):
        participant_id = target_player.get('participantId')
        for frame in timeline_info.get('frames', []):
            for event in frame.get('events', []):
                if (event.get('participantId') == participant_id or 
                    event.get('killerId') == participant_id or 
                    event.get('victimId') == participant_id):
                    timeline_events.append(event)
    user_prompt = (
        f"You are an expert League of Legends coach AI. Analyze this match performance in detail and provide actionable insights.\n\n"
        f"MATCH OVERVIEW:\n"
        f"- Game Mode: {game_mode}\n"
        f"- Duration: {game_duration // 60}:{(game_duration % 60):02d}\n"
        f"- Result: {'Victory' if target_player.get('win') else 'Defeat'}\n\n"
        f"PLAYER PERFORMANCE:\n"
        f"- Champion: {target_player.get('championName', 'Unknown')}\n"
        f"- Role: {target_player.get('teamPosition', 'Unknown')}\n"
        f"- Level: {target_player.get('champLevel', 0)}\n"
        f"- KDA: {target_player.get('kills', 0)}/{target_player.get('deaths', 0)}/{target_player.get('assists', 0)}\n"
        f"- CS: {target_player.get('totalMinionsKilled', 0) + target_player.get('neutralMinionsKilled', 0)}\n"
        f"- Gold Earned: {target_player.get('goldEarned', 0):,}\n"
        f"- Damage to Champions: {target_player.get('totalDamageDealtToChampions', 0):,}\n"
        f"- Damage Taken: {target_player.get('totalDamageTaken', 0):,}\n"
        f"- Vision Score: {target_player.get('visionScore', 0)}\n"
        f"- Wards Placed: {target_player.get('wardsPlaced', 0)}\n"
        f"- Control Wards Purchased: {target_player.get('visionWardsBoughtInGame', 0)}\n\n"
        f"ITEMS BUILT:\n"
        f"{[f'Item {i}: {target_player.get(f'item{i}', 0)}' for i in range(7) if target_player.get(f'item{i}', 0) > 0]}\n\n"
        f"TIMELINE EVENTS: {len(timeline_events)} events recorded (kills, deaths, item purchases, etc.)\n\n"
        f"TEAM PERFORMANCE:\n"
        f"- Team had {len([p for p in participants[:5] if p.get('win')])} players who won\n"
        f"- Average team KDA: {sum(p.get('kills', 0) + p.get('assists', 0) for p in participants[:5]) / max(sum(p.get('deaths', 0) for p in participants[:5]), 1):.2f}\n\n"
        f"Provide a detailed analysis covering:\n\n"
        f"1. **PERFORMANCE SUMMARY** (2-3 sentences)\n   - Overall performance rating and key highlights\n\n"
        f"2. **STRENGTHS** (2-3 specific points)\n   - What they did well this match\n\n"
        f"3. **AREAS FOR IMPROVEMENT** (2-3 specific points)\n   - Concrete issues to work on\n\n"
        f"4. **STRATEGIC INSIGHTS** (2-3 points)\n   - Build analysis, positioning, game impact\n\n"
        f"5. **ACTIONABLE RECOMMENDATIONS** (3-4 specific tips)\n   - Practical steps to improve performance\n\n"
        f"Focus on data-driven insights and be specific about numbers when relevant. Keep response under 400 words but be thorough."
    )
    messages.append({"role": "user", "content": user_prompt})
    prompt = format_messages(messages)
    response = _call_bedrock_api(prompt)
    if "insight" in response:
        cleaned = clean_llm_output(response["insight"])
        messages.append({"role": "assistant", "content": cleaned})
    response["messages"] = messages
    return response

def generate_compare_insight_bedrock(player1_data_json, player2_data_json, player1_name="Player 1", player2_name="Player 2", messages=None):
    if messages is None:
        messages = []
    if not player1_data_json or not player2_data_json:
        return {"error": "Missing player1_data_json or player2_data_json for comparative insight."}
    user_prompt = (
        f"You are a League of Legends coach AI. Compare the following two players' stats and champion mastery. "
        f"Analyze their strengths, weaknesses, and playstyles. Highlight key differences and similarities. Give actionable feedback for each player and suggest what each can learn from the other.\n\n"
        f"Player 1 ({player1_name}) Data (JSON):\n{json.dumps(player1_data_json, indent=2)}\n\n"
        f"Player 2 ({player2_name}) Data (JSON):\n{json.dumps(player2_data_json, indent=2)}\n\n"
        f"Your response should include:\n"
        f"- A summary comparing both players\n"
        f"- Strengths and weaknesses for each\n"
        f"- 2-3 actionable tips for each player\n"
        f"- What each can learn from the other\n\n"
        f"Keep your response concise and under 400 words."
    )
    messages.append({"role": "user", "content": user_prompt})
    prompt = format_messages(messages)
    response = _call_bedrock_api(prompt)
    if "insight" in response:
        cleaned = clean_llm_output(response["insight"])
        messages.append({"role": "assistant", "content": cleaned})
    response["messages"] = messages
    return response

def generate_normal_chat_bedrock(messages=None):
    """
    Simple chat mode: just continue the conversation from history.
    """
    if messages is None:
        messages = []
    system_context = "You are a League of Legends coach AI. Answer as a helpful, expert LoL coach, in a conversational manner. The answer should be short,effective,and with example (maximum: 10 sentences).\n"
    prompt = system_context + format_messages(messages)
    response = _call_bedrock_api(prompt)
    if "insight" in response:
        cleaned = clean_llm_output(response["insight"])
        messages.append({"role": "assistant", "content": cleaned})
    response["messages"] = messages
    return response

# Unified dispatcher
def generate_insights_bedrock(
    mode,
    player_data_json=None,
    champion_name=None,
    match_data_json=None,
    player_puuid=None,
    player1_data_json=None,
    player2_data_json=None,
    player1_name="Player 1",
    player2_name="Player 2",
    messages=None
):
    if mode == "player":
        return generate_player_insight_bedrock(player_data_json, champion_name, messages)
    elif mode == "match":
        return generate_match_insight_bedrock(match_data_json, player_puuid, messages)
    elif mode == "compare":
        return generate_compare_insight_bedrock(player1_data_json, player2_data_json, player1_name, player2_name, messages)
    elif mode == "normal":
        return generate_normal_chat_bedrock(messages)
    else:
        return {"error": "Invalid mode. Use 'player', 'match', 'compare', or 'normal'."}