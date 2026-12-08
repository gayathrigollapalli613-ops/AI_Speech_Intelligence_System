from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.database import Base


class GeneratedFile(Base):
    __tablename__ = "generated_files"

    file_id = Column(Integer, primary_key=True, index=True)

    history_id = Column(
        Integer,
        ForeignKey("conversion_history.history_id"),
        nullable=False
    )

    file_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_type = Column(String(50), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    history = relationship("ConversionHistory", backref="files")