
from pydantic import BaseModel, Field


class SettingsUpdate(BaseModel):
    preferred_language: str = Field(
        min_length=2,
        max_length=50
    )
    notifications: bool = True
