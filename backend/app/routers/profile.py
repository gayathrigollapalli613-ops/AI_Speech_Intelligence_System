
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.user_profile import UserProfile
from app.schemas.profile_schema import ProfileUpdate
from app.services.dependencies import get_current_user

router = APIRouter(
    prefix="/api/profile",
    tags=["User Profile"]
)


@router.get("/")
def get_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_profile = db.query(UserProfile).filter(
        UserProfile.user_id == current_user.user_id
    ).first()

    return {
        "message": "Profile accessed successfully",
        "user_id": current_user.user_id,
        "name": current_user.name,
        "email": current_user.email,
        "preferred_language": (
            user_profile.preferred_language
            if user_profile else "English"
        )
    }


@router.put("/update")
def update_profile(
    profile_data: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    current_user.name = profile_data.name

    user_profile = db.query(UserProfile).filter(
        UserProfile.user_id == current_user.user_id
    ).first()

    if user_profile is None:
        user_profile = UserProfile(
            user_id=current_user.user_id
        )
        db.add(user_profile)

    user_profile.preferred_language = profile_data.preferred_language

    db.commit()
    db.refresh(current_user)
    db.refresh(user_profile)

    return {
        "message": "Profile updated successfully",
        "user_id": current_user.user_id,
        "name": current_user.name,
        "email": current_user.email,
        "preferred_language": user_profile.preferred_language
    }
