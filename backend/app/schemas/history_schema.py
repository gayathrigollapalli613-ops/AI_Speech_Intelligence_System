from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class HistoryResponse(BaseModel):
    history_id: int
    module_type: str
    input_text: Optional[str] = None
    output_text: Optional[str] = None
    source_language: Optional[str] = None
    target_language: Optional[str] = None
    translation_text: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True