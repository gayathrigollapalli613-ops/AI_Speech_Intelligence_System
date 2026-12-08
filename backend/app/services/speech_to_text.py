
import os
import tempfile
import traceback
from pathlib import Path

import speech_recognition as sr
from sarvamai import SarvamAI
from pydub import AudioSegment


# Load Faster-Whisper only when required
model = None


def get_whisper_model():
    global model

    if model is None:
        print("Loading Faster-Whisper model...")

        from faster_whisper import WhisperModel

        model = WhisperModel(
            "small",
            device="cpu",
            compute_type="int8"
        )

    return model


# Languages handled by Google Speech Recognition first
GOOGLE_LANGUAGES = {
    "hi": "hi-IN",
    "te": "te-IN",
    "ta": "ta-IN",
    "kn": "kn-IN",
}


# Languages supported by Sarvam fallback
SARVAM_LANGUAGES = {
    "te": "te-IN",
    "ta": "ta-IN",
    "kn": "kn-IN",
}


def get_sarvam_api_key():
    """Read Sarvam API key from environment or backend/.env."""

    api_key = os.getenv("SARVAM_API_KEY")

    if not api_key:
        base_dir = Path(__file__).resolve().parents[2]
        env_path = base_dir / ".env"

        if env_path.exists():
            for line in env_path.read_text(
                encoding="utf-8"
            ).splitlines():

                if line.strip().startswith("SARVAM_API_KEY="):
                    api_key = (
                        line.split("=", 1)[1]
                        .strip()
                        .strip('"')
                        .strip("'")
                    )
                    break

    if not api_key:
        raise ValueError(
            "SARVAM_API_KEY not found in environment or backend/.env"
        )

    return api_key


def merge_transcriptions(texts):
    """Combine chunk results and remove repeated overlapping words."""

    final_words = []

    for text in texts:
        words = text.strip().split()

        if not words:
            continue

        overlap = 0
        max_overlap = min(len(final_words), len(words))

        for size in range(max_overlap, 0, -1):
            if final_words[-size:] == words[:size]:
                overlap = size
                break

        final_words.extend(words[overlap:])

    return " ".join(final_words)


def transcribe_google(audio_path: str, language_code: str):
    """Transcribe audio using Google Speech Recognition."""

    recognizer = sr.Recognizer()

    audio = AudioSegment.from_file(audio_path)

    # Prepare audio in mono, 16 kHz WAV format
    audio = audio.set_channels(1).set_frame_rate(16000)

    chunk_duration = 25 * 1000
    overlap_duration = 1000
    step = chunk_duration - overlap_duration

    transcriptions = []

    with tempfile.TemporaryDirectory() as temp_dir:

        chunk_number = 1

        for start in range(0, len(audio), step):

            end = min(start + chunk_duration, len(audio))
            chunk = audio[start:end]

            if len(chunk) == 0:
                continue

            chunk_path = os.path.join(
                temp_dir,
                f"google_chunk_{chunk_number}.wav"
            )

            chunk.export(chunk_path, format="wav")

            print(
                f"Processing Google audio chunk {chunk_number}: "
                f"{start / 1000:.1f}s - {end / 1000:.1f}s"
            )

            with sr.AudioFile(chunk_path) as source:
                audio_data = recognizer.record(source)

            transcript = recognizer.recognize_google(
                audio_data,
                language=language_code
            )

            if not transcript or not transcript.strip():
                raise ValueError(
                    "Google returned an empty transcription"
                )

            transcriptions.append(transcript)

            print(
                f"GOOGLE {language_code} TRANSCRIPT:",
                repr(transcript)
            )

            chunk_number += 1

            if end >= len(audio):
                break

    final_transcription = merge_transcriptions(transcriptions)

    if not final_transcription.strip():
        raise ValueError("Google returned no usable transcription")

    return final_transcription


def transcribe_sarvam(audio_path: str, language_code: str):
    """Transcribe Telugu, Tamil or Kannada using Sarvam AI."""

    client = SarvamAI(
        api_subscription_key=get_sarvam_api_key()
    )

    audio = AudioSegment.from_file(audio_path)

    chunk_duration = 25 * 1000
    overlap_duration = 1000
    step = chunk_duration - overlap_duration

    transcriptions = []

    with tempfile.TemporaryDirectory() as temp_dir:

        chunk_number = 1

        for start in range(0, len(audio), step):

            end = min(start + chunk_duration, len(audio))
            chunk = audio[start:end]

            if len(chunk) == 0:
                continue

            chunk_path = os.path.join(
                temp_dir,
                f"sarvam_chunk_{chunk_number}.wav"
            )

            chunk.export(chunk_path, format="wav")

            print(
                f"Processing Sarvam audio chunk {chunk_number}: "
                f"{start / 1000:.1f}s - {end / 1000:.1f}s"
            )

            with open(chunk_path, "rb") as audio_file:

                response = client.speech_to_text.transcribe(
                    file=audio_file,
                    model="saaras:v4",
                    language_code=language_code,
                    mode="transcribe"
                )

            transcript = response.transcript

            transcriptions.append(transcript)

            print(
                f"SARVAM {language_code} RAW TRANSCRIPT:",
                repr(transcript)
            )

            chunk_number += 1

            if end >= len(audio):
                break

    return merge_transcriptions(transcriptions)


def transcribe_audio(
    audio_path: str,
    selected_language: str = "auto"
):

    # Load Whisper only when transcription is requested
    whisper_model = get_whisper_model()

    # Detect language using Faster-Whisper
    whisper_language = (
        None if selected_language == "auto"
        else selected_language
    )

    segments, info = whisper_model.transcribe(
        audio_path,
        language=whisper_language,
        beam_size=5,
        vad_filter=True,
        condition_on_previous_text=False,
        task="transcribe"
    )

    detected_language = (
        selected_language
        if selected_language != "auto"
        else info.language
    )

    # Hindi, Telugu, Tamil and Kannada:
    # Google Speech Recognition first
    if detected_language in GOOGLE_LANGUAGES:

        google_language_code = GOOGLE_LANGUAGES[
            detected_language
        ]

        try:
            print(
                f"Trying Google Speech Recognition for "
                f"{google_language_code}"
            )

            transcription = transcribe_google(
                audio_path,
                google_language_code
            )

            print("Google Speech Recognition successful")

        except Exception as google_error:

            print(
                "Google STT failed:",
                type(google_error).__name__,
                repr(google_error)
            )

            # Telugu, Tamil and Kannada:
            # Sarvam AI is the second fallback
            if detected_language in SARVAM_LANGUAGES:

                sarvam_language_code = SARVAM_LANGUAGES[
                    detected_language
                ]

                print("Trying Sarvam AI as fallback")

                try:
                    transcription = transcribe_sarvam(
                        audio_path,
                        sarvam_language_code
                    )

                    print("Sarvam AI fallback successful")

                except Exception as sarvam_error:

                    print(
                        "Sarvam STT also failed:",
                        type(sarvam_error).__name__,
                        repr(sarvam_error)
                    )

                    traceback.print_exc()

                    print(
                        "Using Faster-Whisper as final fallback"
                    )

                    transcription = " ".join(
                        segment.text.strip()
                        for segment in segments
                    )

            else:
                # Hindi: Google failed, use Faster-Whisper
                print(
                    "Using Faster-Whisper as Hindi fallback"
                )

                transcription = " ".join(
                    segment.text.strip()
                    for segment in segments
                )

    else:

        # English and other languages use Faster-Whisper
        transcription = " ".join(
            segment.text.strip()
            for segment in segments
        )

    return {
        "detected_language": detected_language,
        "language_probability": info.language_probability,
        "transcription": transcription
    }
