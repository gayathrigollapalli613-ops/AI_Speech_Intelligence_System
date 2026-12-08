
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.user_profile import UserProfile
from app.services.dependencies import get_current_user

router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard"]
)


@router.get("/")
def get_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    user_profile = db.query(UserProfile).filter(
        UserProfile.user_id == current_user.user_id
    ).first()

    preferred_language = (
        user_profile.preferred_language
        if user_profile
        else "English"
    )

    return {
        "message": "Dashboard loaded successfully",
        "user_id": current_user.user_id,
        "name": current_user.name,
        "email": current_user.email,
        "preferred_language": preferred_language
    }
