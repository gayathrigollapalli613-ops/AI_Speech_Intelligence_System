
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pathlib import Path

from app.database import get_db
from app.models.user import User
from app.models.conversion_history import ConversionHistory
from app.models.generated_files import GeneratedFile
from app.schemas.history_schema import HistoryResponse
from app.services.dependencies import get_current_user


router = APIRouter(
    prefix="/api/history",
    tags=["Conversion History"]
)

# Project storage folders
BASE_DIR = Path(__file__).resolve().parents[2] / "storage"

UPLOAD_DIR = (BASE_DIR / "uploads").resolve()
GENERATED_DIR = (BASE_DIR / "generated").resolve()


def delete_stt_audio(filename: str) -> bool:
    """Delete an STT uploaded audio file safely."""

    try:
        # Only accept a filename, not a folder path
        if not filename or Path(filename).name != filename:
            return False

        file_path = (UPLOAD_DIR / filename).resolve()

        if not file_path.is_relative_to(UPLOAD_DIR):
            return False

        if file_path.is_file():
            file_path.unlink()
            return True

        return False

    except OSError:
        raise HTTPException(
            status_code=500,
            detail="Unable to delete uploaded STT audio file"
        )


def delete_tts_audio(file_path: str) -> bool:
    """Delete a TTS generated audio file safely."""

    try:
        path = Path(file_path).resolve()

        if not path.is_relative_to(GENERATED_DIR):
            return False

        if path.is_file():
            path.unlink()
            return True

        return False

    except OSError:
        raise HTTPException(
            status_code=500,
            detail="Unable to delete generated TTS audio file"
        )


# Get logged-in user's history

@router.get("/", response_model=list[HistoryResponse])
def get_history(
    module_type: str = None,
    search: str = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(ConversionHistory).filter(
        ConversionHistory.user_id == current_user.user_id
    )

    if module_type:
        query = query.filter(
            ConversionHistory.module_type == module_type.upper()
        )

    if search:
        query = query.filter(
            ConversionHistory.input_text.ilike(f"%{search}%") |
            ConversionHistory.output_text.ilike(f"%{search}%") |
            ConversionHistory.translation_text.ilike(f"%{search}%")
        )

    return query.order_by(
        ConversionHistory.created_at.desc()
    ).all()


# Clear all history belonging to the logged-in user

@router.delete("/clear-all")
def clear_all_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    history_records = db.query(ConversionHistory).filter(
        ConversionHistory.user_id == current_user.user_id
    ).all()

    generated_files = db.query(GeneratedFile).join(
        ConversionHistory,
        GeneratedFile.history_id == ConversionHistory.history_id
    ).filter(
        ConversionHistory.user_id == current_user.user_id
    ).all()

    deleted_stt_count = 0
    deleted_tts_count = 0

    try:
        for record in history_records:

            # Delete original STT uploaded audio
            if record.module_type == "STT":
                if delete_stt_audio(record.input_text):
                    deleted_stt_count += 1

        # Delete generated TTS audio
        for generated_file in generated_files:
            if delete_tts_audio(generated_file.file_path):
                deleted_tts_count += 1

            db.delete(generated_file)

        for record in history_records:
            db.delete(record)

        db.commit()

    except Exception:
        db.rollback()
        raise

    return {
        "message": "All history and associated audio files deleted successfully",
        "deleted_history_records": len(history_records),
        "deleted_stt_audio_files": deleted_stt_count,
        "deleted_tts_audio_files": deleted_tts_count
    }


# Delete one history record and its associated audio

@router.delete("/{history_id}")
def delete_history(
    history_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    history_record = db.query(ConversionHistory).filter(
        ConversionHistory.history_id == history_id,
        ConversionHistory.user_id == current_user.user_id
    ).first()

    if not history_record:
        raise HTTPException(
            status_code=404,
            detail="History record not found"
        )

    generated_files = db.query(GeneratedFile).filter(
        GeneratedFile.history_id == history_id
    ).all()

    deleted_stt_count = 0
    deleted_tts_count = 0

    try:
        # Delete original STT uploaded audio
        if history_record.module_type == "STT":
            if delete_stt_audio(history_record.input_text):
                deleted_stt_count += 1

        # Delete associated TTS generated audio
        for generated_file in generated_files:
            if delete_tts_audio(generated_file.file_path):
                deleted_tts_count += 1

            db.delete(generated_file)

        db.delete(history_record)
        db.commit()

    except Exception:
        db.rollback()
        raise

    return {
        "message": "History and associated audio files deleted successfully",
        "history_id": history_id,
        "deleted_stt_audio_files": deleted_stt_count,
        "deleted_tts_audio_files": deleted_tts_count
    }
