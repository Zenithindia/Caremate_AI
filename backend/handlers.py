# handlers.py
import requests
import os
import traceback
from dotenv import load_dotenv
import firebase_admin
from firebase_admin import credentials, db

# Load environment variables
load_dotenv()

# Keys and global vars
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
conversation_history = []

# Initialize Firebase Admin
if not firebase_admin._apps:
    cred = credentials.Certificate("firebase-admin-key.json")
    firebase_admin.initialize_app(cred, {
        'databaseURL': 'https://caremate-2025-default-rtdb.firebaseio.com'
    })

SYSTEM_PROMPT = """
You are CareMate AI — a kind, elderly-focused voice assistant.
Only respond to questions about medications, diet, yoga, wellness, health tips, emergencies, and reminders.
"""

def get_next_medicine_info(uid: str) -> str:
    try:
        user_ref = db.reference(f"users/{uid}/profile/medicines")
        medicines = user_ref.get()

        if not medicines:
            return "You have no active medicines in your profile."

        upcoming = []
        for med, data in medicines.items():
            doses = data.get("doses", {})
            for dose_id, dose_info in doses.items():
                if not dose_info.get("acknowledged", False):
                    time = dose_info.get("time", "--:--")
                    upcoming.append(f"{med} at {time}")

        missed_ref = db.reference(f"users/{uid}/missedReminders")
        missed_reminders = missed_ref.get() or {}
        missed_total = sum(int(v) for v in missed_reminders.values())

        if not upcoming:
            return f"✅ No upcoming medicines. Missed doses so far: {missed_total}"
        
        return f"🕒 Next medicines:\n" + "\n".join(upcoming) + f"\n\n❗Missed doses: {missed_total}"

    except Exception as e:
        return f"Error fetching medicine info: {str(e)}"

def process_user_text(user_text: str, user_uid: str = "5ROeXrTk4gQkBKRvLdHsjlBunFa2") -> str:
    global conversation_history

    # Short-circuit logic for custom query
    if "next medicine" in user_text.lower() or "dose" in user_text.lower():
        return get_next_medicine_info(user_uid)

    if not OPENROUTER_API_KEY:
        return "Missing OpenRouter API key."

    conversation_history.append({"role": "user", "content": user_text})
    messages = [{"role": "system", "content": SYSTEM_PROMPT}] + conversation_history[-10:]

    try:
        response = requests.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "model": "moonshotai/kimi-k2:free",
                "messages": messages,
                "temperature": 0.7,
                "max_tokens": 200
            }
        )
        print("🔍 Raw Response:", response.text)
        response.raise_for_status()
        reply = response.json()["choices"][0]["message"]["content"].strip()
        conversation_history.append({"role": "assistant", "content": reply})
        print("🧠 Kimi K2 says:", reply)
        return reply

    except Exception as e:
        traceback.print_exc()
        return "Sorry, Kimi AI is not responding right now."
