
from faster_whisper import WhisperModel
from pathlib import Path

# Load Faster-Whisper model
print("Loading Faster-Whisper model...")

model = WhisperModel(
    "base",
    device="cpu",
    compute_type="int8"
)

# Enter audio file path
audio_path = input("Enter audio file path: ").strip().strip('"')

if not Path(audio_path).exists():
    print("Audio file not found!")
    exit()

# Select language
language = input(
    "Enter language code (te/en/hi/ta/kn/ml) or press Enter for auto detection: "
).strip().lower()

if language == "":
    language = None

print("\nTranscribing audio... Please wait.\n")

segments, info = model.transcribe(
    audio_path,
    language=language,
    task="transcribe",
    beam_size=5,
    vad_filter=True,
    condition_on_previous_text=False
)

transcription = " ".join(
    segment.text.strip() for segment in segments
)

print("\n---------- RESULTS ----------")
print("Detected language:", info.language)
print("Language probability:", info.language_probability)
print("\nTranscription:")
print(transcription)
print("-----------------------------")
