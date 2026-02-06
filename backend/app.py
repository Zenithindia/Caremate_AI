
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_socketio import SocketIO
import os
import uuid
import subprocess
import json
import soundfile as sf
import vosk
from dotenv import load_dotenv
from handlers import process_user_text
import zipfile
import urllib.request
import threading
import time

# ================================
# Download Vosk model if not present
# ================================
def download_vosk_model():
    model_dir = "vosk-model-small-en-us-0.15"
    if not os.path.exists(model_dir):
        print("🔽 Downloading Vosk model...")
        url = "https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip"
        zip_path = "model.zip"
        urllib.request.urlretrieve(url, zip_path)
        print("✅ Downloaded model ZIP. Extracting...")
        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            zip_ref.extractall(".")
        os.remove(zip_path)
        print("📦 Model ready.")

# ================================
# Load Environment Variables
# ================================
load_dotenv()
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
VOSK_MODEL_PATH = os.getenv("VOSK_MODEL_PATH", "vosk-model-small-en-us-0.15")

# ================================
# Flask + SocketIO Setup
# ================================
app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

TEMP_DIR = "temp_audio"
os.makedirs(TEMP_DIR, exist_ok=True)

# ================================
# Load Vosk Model
# ================================
download_vosk_model()

if not OPENROUTER_API_KEY:
    raise EnvironmentError("OPENROUTER_API_KEY is missing in .env")

if not os.path.exists(VOSK_MODEL_PATH):
    raise FileNotFoundError(f"VOSK model not found at {VOSK_MODEL_PATH}")

vosk_model = vosk.Model(VOSK_MODEL_PATH)

# ================================
# Dashboard API
# ================================
@app.route("/dashboard-data")
def dashboard_data():
    return {
        "medicine": "Next medicine at 8:00 PM",
        "tip": "Drink water every 2 hours"
    }

# ================================
# Voice + Text Query API
# ================================
@app.route("/voice-query", methods=["POST"])
def handle_voice_query():

    # TEXT INPUT
    if 'text' in request.form:
        text = request.form['text'].strip()
        if not text:
            return jsonify({"error": "Empty text query"}), 400

        print("Received Typed Query:", text)
        reply = process_user_text(text)

        socketio.emit("voice_status", {"status": "Processing"})

        return jsonify({
            "transcript": text,
            "reply": reply
        })

    # AUDIO INPUT
    if 'audio' not in request.files:
        return jsonify({"error": "Missing audio file"}), 400

    audio_file = request.files['audio']
    input_filename = f"{uuid.uuid4()}.3gp"
    output_filename = input_filename.replace(".3gp", ".wav")
    input_path = os.path.join(TEMP_DIR, input_filename)
    output_path = os.path.join(TEMP_DIR, output_filename)

    audio_file.save(input_path)

    try:
        subprocess.run([
            "ffmpeg", "-i", input_path,
            "-ar", "16000", "-ac", "1", output_path, "-y"
        ], check=True)

        with sf.SoundFile(output_path) as wf:
            rec = vosk.KaldiRecognizer(vosk_model, wf.samplerate)
            while True:
                data = wf.buffer_read(4000, dtype='int16')
                if len(data) == 0:
                    break
                rec.AcceptWaveform(bytes(data))

        result = rec.FinalResult()
        result_json = json.loads(result)
        text = result_json.get("text", "")

        print("Transcripted Text:", text)

        if not text:
            return jsonify({"error": "Could not understand audio"}), 400

        reply = process_user_text(text)

        socketio.emit("voice_status", {"status": "Responded"})

        return jsonify({
            "transcript": text,
            "reply": reply
        })

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

    finally:
        try:
            if os.path.exists(input_path):
                os.remove(input_path)
            if os.path.exists(output_path):
                os.remove(output_path)
        except:
            pass

# ================================
# SocketIO Events
# ================================
@socketio.on("connect")
def handle_connect():
    print("🟢 Frontend Connected")
    socketio.emit("voice_status", {"status": "Idle"})

# ================================
# Fake Real-Time Updates (Testing)
# ================================
def fake_updates():
    while True:
        time.sleep(20)
        socketio.emit("voice_status", {"status": "Listening"})
        socketio.emit("medicine_update", "Take Vitamin D at 7 PM")

threading.Thread(target=fake_updates, daemon=True).start()

# ================================
# Run App
# ================================
if __name__ == "__main__":
    socketio.run(app, debug=True, port=5000)




