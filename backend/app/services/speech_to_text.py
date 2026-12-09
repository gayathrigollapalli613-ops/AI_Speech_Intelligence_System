
import os
import tempfile
import traceback
from pathlib import Path

import speech_recognition as sr
from sarvamai import SarvamAI
from pydub import AudioSegment


# Faster-Whisper is enabled only for local development.
# On Render, leave USE_LOCAL_WHISPER=false.
USE_LOCAL_WHISPER = (
    os.getenv("USE_LOCAL_WHISPER", "false").lower() == "true"
)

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


# Google Speech Recognition language codes
GOOGLE_LANGUAGES = {
    "en": "en-US",
    "hi": "hi-IN",
    "te": "te-IN",
    "ta": "ta-IN",
    "kn": "kn-IN",
}


# Sarvam fallback languages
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
                f"Processing Google chunk {chunk_number}: "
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
                f"Processing Sarvam chunk {chunk_number}: "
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

            if not transcript or not transcript.strip():
                raise ValueError("Sarvam returned an empty transcription")

            transcriptions.append(transcript)

            print(
                f"SARVAM {language_code} TRANSCRIPT:",
                repr(transcript)
            )

            chunk_number += 1

            if end >= len(audio):
                break

    final_transcription = merge_transcriptions(transcriptions)

    if not final_transcription.strip():
        raise ValueError("Sarvam returned no usable transcription")

    return final_transcription


def transcribe_groq(audio_path: str, language_code: str):
    """Transcribe audio using Groq Whisper Large v3 Turbo."""

    from groq import Groq

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise ValueError("GROQ_API_KEY is not configured")

    client = Groq(api_key=api_key)

    audio = AudioSegment.from_file(audio_path)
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
                f"groq_chunk_{chunk_number}.wav"
            )

            chunk.export(chunk_path, format="wav")

            print(
                f"Processing Groq chunk {chunk_number}: "
                f"{start / 1000:.1f}s - {end / 1000:.1f}s"
            )

            with open(chunk_path, "rb") as audio_file:

                response = client.audio.transcriptions.create(
                    file=audio_file,
                    model="whisper-large-v3-turbo",
                    language=language_code,
                    response_format="json"
                )

            transcript = response.text.strip()

            if not transcript:
                raise ValueError("Groq returned an empty transcription")

            transcriptions.append(transcript)

            print(
                f"GROQ {language_code} TRANSCRIPT:",
                repr(transcript)
            )

            chunk_number += 1

            if end >= len(audio):
                break

    final_transcription = merge_transcriptions(transcriptions)

    if not final_transcription.strip():
        raise ValueError("Groq returned no usable transcription")

    return final_transcription


def transcribe_local(audio_path: str, selected_language: str):
    """Local transcription using Faster-Whisper and existing fallbacks."""

    whisper_model = get_whisper_model()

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

    whisper_transcription = " ".join(
        segment.text.strip() for segment in segments
    )

    if detected_language in GOOGLE_LANGUAGES and detected_language != "en":

        try:
            transcription = transcribe_google(
                audio_path,
                GOOGLE_LANGUAGES[detected_language]
            )

        except Exception as google_error:

            print("Google STT failed:", repr(google_error))

            if detected_language in SARVAM_LANGUAGES:

                try:
                    transcription = transcribe_sarvam(
                        audio_path,
                        SARVAM_LANGUAGES[detected_language]
                    )

                except Exception as sarvam_error:
                    print("Sarvam STT failed:", repr(sarvam_error))
                    transcription = whisper_transcription

            else:
                transcription = whisper_transcription

    else:
        transcription = whisper_transcription

    return {
        "detected_language": detected_language,
        "language_probability": info.language_probability,
        "transcription": transcription
    }


def transcribe_audio(
    audio_path: str,
    selected_language: str = "auto"
):
    """
    Render:
        1. Google first for all five languages.
        2. Sarvam second for Telugu, Tamil and Kannada.
        3. Groq Whisper as the final cloud fallback.

    Local:
        Faster-Whisper remains available with its existing logic.
    """

    # LOCAL MODE: retain existing Faster-Whisper behavior
    if USE_LOCAL_WHISPER:

        print("Running LOCAL transcription mode")

        return transcribe_local(
            audio_path,
            selected_language
        )

    # CLOUD MODE: never load Faster-Whisper
    print("Running CLOUD transcription mode")

    if selected_language == "auto":
        raise ValueError(
            "Please select a language instead of Auto Detect "
            "when using the deployed application."
        )

    if selected_language not in GOOGLE_LANGUAGES:
        raise ValueError(
            f"Unsupported language: {selected_language}"
        )

    detected_language = selected_language
    google_language_code = GOOGLE_LANGUAGES[detected_language]

    # FIRST: Google Speech Recognition
    try:
        print(
            f"Trying Google Speech Recognition: "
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

        traceback.print_exc()

        # SECOND: Sarvam for Telugu, Tamil and Kannada
        if detected_language in SARVAM_LANGUAGES:

            try:
                print("Trying Sarvam AI fallback")

                transcription = transcribe_sarvam(
                    audio_path,
                    SARVAM_LANGUAGES[detected_language]
                )

                print("Sarvam AI fallback successful")

            except Exception as sarvam_error:

                print(
                    "Sarvam STT failed:",
                    type(sarvam_error).__name__,
                    repr(sarvam_error)
                )

                traceback.print_exc()

                # THIRD: Groq if Sarvam also fails
                try:
                    print("Trying Groq Whisper fallback")

                    transcription = transcribe_groq(
                        audio_path,
                        detected_language
                    )

                    print("Groq Whisper fallback successful")

                except Exception as groq_error:

                    print(
                        "Groq STT failed:",
                        type(groq_error).__name__,
                        repr(groq_error)
                    )

                    traceback.print_exc()

                    raise RuntimeError(
                        "Google, Sarvam and Groq transcription failed."
                    ) from groq_error

        else:

            # English and Hindi: Google -> Groq
            try:
                print("Trying Groq Whisper fallback")

                transcription = transcribe_groq(
                    audio_path,
                    detected_language
                )

                print("Groq Whisper fallback successful")

            except Exception as groq_error:

                print(
                    "Groq STT failed:",
                    type(groq_error).__name__,
                    repr(groq_error)
                )

                traceback.print_exc()

                raise RuntimeError(
                    "Google and Groq transcription failed."
                ) from groq_error

    return {
        "detected_language": detected_language,
        "language_probability": None,
        "transcription": transcription
    }
