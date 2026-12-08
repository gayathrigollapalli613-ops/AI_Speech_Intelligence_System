from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pathlib import Path
import uuid

from app.database import get_db
from app.models.user import User
from app.models.conversion_history import ConversionHistory
from app.models.generated_files import GeneratedFile
from app.schemas.tts_schema import TTSRequest
from app.services.dependencies import get_current_user
from app.services.text_to_speech import generate_speech


router = APIRouter(
    prefix="/api/tts",
    tags=["Text-to-Speech"]
)

GENERATED_DIR = Path(__file__).resolve().parents[2] / "storage" / "generated"
GENERATED_DIR.mkdir(parents=True, exist_ok=True)


@router.post("/generate")
async def generate_tts(
    request: TTSRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    filename = f"{uuid.uuid4()}.mp3"
    file_path = GENERATED_DIR / filename

    try:
        await generate_speech(
            request.text,
            request.voice,
            str(file_path)
        )

        history_record = ConversionHistory(
            user_id=current_user.user_id,
            module_type="TTS",
            input_text=request.text,
            output_text=filename,
            target_language=request.language,
            selected_voice=request.voice
        )

        db.add(history_record)
        db.commit()
        db.refresh(history_record)

        generated_file = GeneratedFile(
            history_id=history_record.history_id,
            file_name=filename,
            file_path=str(file_path),
            file_type="audio/mpeg"
        )

        db.add(generated_file)
        db.commit()

        return {
            "message": "Speech generated successfully",
            "history_id": history_record.history_id,
            "filename": filename,
            "language": request.language,
            "voice": request.voice
        }

    except Exception:
        db.rollback()
        if file_path.exists():
            file_path.unlink()
        raise HTTPException(
            status_code=500,
            detail="Speech generation or history saving failed"
        )

@router.get("/download/{filename}")
def download_audio(
    filename: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    generated_file = db.query(GeneratedFile).join(
        ConversionHistory
    ).filter(
        GeneratedFile.file_name == filename,
        ConversionHistory.user_id == current_user.user_id
    ).first()

    if not generated_file:
        raise HTTPException(
            status_code=404,
            detail="Audio file not found"
        )

    file_path = Path(generated_file.file_path)

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Audio file does not exist on server"
        )

    return FileResponse(
        path=file_path,
        media_type="audio/mpeg",
        filename=generated_file.file_name
    )

@router.get("/play/{filename}")
def play_audio(
    filename: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    generated_file = db.query(GeneratedFile).join(
        ConversionHistory
    ).filter(
        GeneratedFile.file_name == filename,
        ConversionHistory.user_id == current_user.user_id
    ).first()

    if not generated_file:
        raise HTTPException(
            status_code=404,
            detail="Audio file not found"
        )

    file_path = Path(generated_file.file_path)

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Audio file does not exist on server"
        )

    return FileResponse(
        path=file_path,
        media_type="audio/mpeg",
        headers={"Content-Disposition": "inline"}
    )
