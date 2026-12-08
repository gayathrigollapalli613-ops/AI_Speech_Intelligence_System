
from sqlalchemy import Column, Integer, String, ForeignKey, Boolean
from sqlalchemy.orm import relationship

from app.database import Base


class UserProfile(Base):
    __tablename__ = "user_profiles"

    profile_id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.user_id"),
        unique=True,
        nullable=False
    )

    profile_image = Column(String(255), nullable=True)
    preferred_language = Column(String(50), default="English")
    notifications = Column(Boolean, default=True, nullable=False)

    user = relationship("User", backref="profile")
