
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.user_profile import UserProfile
from app.schemas.settings_schema import SettingsUpdate
from app.services.dependencies import get_current_user


router = APIRouter(
    prefix="/api/settings",
    tags=["Settings"]
)


@router.get("/")
def get_settings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_profile = db.query(UserProfile).filter(
        UserProfile.user_id == current_user.user_id
    ).first()

    return {
        "message": "Settings retrieved successfully",
        "user_id": current_user.user_id,
        "preferred_language": (
            user_profile.preferred_language
            if user_profile else "English"
        ),
        "notifications": (
            user_profile.notifications
            if user_profile else True
        )
    }


@router.put("/update")
def update_settings(
    settings_data: SettingsUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_profile = db.query(UserProfile).filter(
        UserProfile.user_id == current_user.user_id
    ).first()

    if user_profile is None:
        user_profile = UserProfile(
            user_id=current_user.user_id
        )
        db.add(user_profile)

    user_profile.preferred_language = settings_data.preferred_language
    user_profile.notifications = settings_data.notifications

    db.commit()
    db.refresh(user_profile)

    return {
        "message": "Settings updated successfully",
        "user_id": current_user.user_id,
        "preferred_language": user_profile.preferred_language,
        "notifications": user_profile.notifications
    }
