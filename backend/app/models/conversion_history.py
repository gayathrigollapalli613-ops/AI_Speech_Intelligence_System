from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.database import Base


class ConversionHistory(Base):
    __tablename__ = "conversion_history"

    history_id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.user_id"),
        nullable=False
    )

    module_type = Column(String(20), nullable=False)

    input_text = Column(Text, nullable=True)
    output_text = Column(Text, nullable=True)

    source_language = Column(String(50), nullable=True)
    target_language = Column(String(50), nullable=True)

    selected_voice = Column(String(100), nullable=True)

    translation_text = Column(Text, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", backref="conversion_history")