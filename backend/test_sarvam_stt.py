import os
from pathlib import Path
from sarvamai import SarvamAI

# Read API key from .env
env_path = Path(__file__).parent / ".env"

for line in env_path.read_text(encoding="utf-8").splitlines():
    if line.strip().startswith("SARVAM_API_KEY="):
        os.environ["SARVAM_API_KEY"] = line.split("=", 1)[1].strip().strip('"').strip("'")

api_key = os.getenv("SARVAM_API_KEY")

if not api_key:
    raise ValueError("SARVAM_API_KEY not found in backend/.env")

client = SarvamAI(api_subscription_key=api_key)

audio_path = Path(__file__).parent / "gayathri.m4a"

if not audio_path.exists():
    raise FileNotFoundError(f"Audio file not found: {audio_path}")

with audio_path.open("rb") as audio:
    response = client.speech_to_text.transcribe(
        file=audio,
        model="saaras:v4",
        language_code="te-IN",
        mode="transcribe"
    )

print("\nTelugu Transcription:")
print(response.transcript)