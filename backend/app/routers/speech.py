
from app.database import get_db
from app.models.conversion_history import ConversionHistory
from sqlalchemy.orm import Session
from app.schemas.translation_schema import TranslationRequest
from app.services.translation import translate_text
import traceback

from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, Form
from pathlib import Path
import uuid

from pydub import AudioSegment

from app.services.speech_to_text import transcribe_audio
from app.models.user import User
from app.services.dependencies import get_current_user


router = APIRouter(
    prefix="/api/speech",
    tags=["Speech-to-Text"]
)

# Audio upload directory
UPLOAD_DIR = Path(__file__).resolve().parents[2] / "storage" / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# Supported audio formats
ALLOWED_EXTENSIONS = {
    ".mp3", ".wav", ".m4a", ".aac", ".mp4"
}

# Supported audio languages
ALLOWED_LANGUAGES = {
    "auto", "en", "te", "hi", "ta", "kn"
}


@router.post("/transcribe")
async def transcribe_speech(
    file: UploadFile = File(...),
    language: str = Form("auto"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    print("DEBUG: Speech-to-Text API called!")

    # Validate selected audio language
    if language not in ALLOWED_LANGUAGES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported audio language"
        )

    file_extension = Path(file.filename or "").suffix.lower()

    if file_extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported audio format"
        )

    unique_filename = f"{uuid.uuid4()}{file_extension}"
    file_path = UPLOAD_DIR / unique_filename

    converted_path = None

    try:
        # Save uploaded audio
        with open(file_path, "wb") as audio_file:
            while chunk := await file.read(1024 * 1024):
                audio_file.write(chunk)

        # Convert MP4 audio into WAV for Whisper
        if file_extension == ".mp4":
            converted_path = file_path.with_suffix(".wav")

            audio = AudioSegment.from_file(
                str(file_path),
                format="mp4"
            )

            audio = audio.set_channels(1).set_frame_rate(16000)

            audio.export(
                str(converted_path),
                format="wav"
            )

            result = transcribe_audio(
                str(converted_path),
                selected_language=language
            )

        else:
            result = transcribe_audio(
                str(file_path),
                selected_language=language
            )

        # Save transcription in database
        history_record = ConversionHistory(
            user_id=current_user.user_id,
            module_type="STT",
            input_text=unique_filename,
            output_text=result["transcription"],
            source_language=result["detected_language"]
        )

        db.add(history_record)
        db.commit()
        db.refresh(history_record)

        return {
            "message": "Audio transcribed successfully",
            "user_id": current_user.user_id,
            "history_id": history_record.history_id,
            "filename": unique_filename,
            "detected_language": result["detected_language"],
            "language_probability": result["language_probability"],
            "transcription": result["transcription"]
        }

    except Exception:
        db.rollback()

        traceback.print_exc()

        if converted_path and converted_path.exists():
            converted_path.unlink()

        if file_path.exists():
            file_path.unlink()

        raise HTTPException(
            status_code=500,
            detail="Transcription or history saving failed"
        )

    finally:
        if converted_path and converted_path.exists():
            converted_path.unlink()

        await file.close()


@router.post("/translate")
def translate_speech(
    request: TranslationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        result = translate_text(
            request.text,
            request.source_language,
            request.target_language
        )

        # Save translation in database
        history_record = ConversionHistory(
            user_id=current_user.user_id,
            module_type="TRANSLATION",
            input_text=result["original_text"],
            output_text=result["translated_text"],
            source_language=result["source_language"],
            target_language=result["target_language"],
            translation_text=result["translated_text"]
        )

        db.add(history_record)
        db.commit()
        db.refresh(history_record)

        return {
            "message": "Translation successful",
            "user_id": current_user.user_id,
            "history_id": history_record.history_id,
            "original_text": result["original_text"],
            "translated_text": result["translated_text"],
            "source_language": result["source_language"],
            "target_language": result["target_language"]
        }

    except Exception:
        db.rollback()
        traceback.print_exc()

        raise HTTPException(
            status_code=503,
            detail="Translation or history saving failed"
        )
