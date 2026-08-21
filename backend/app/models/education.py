from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class EducationRecord(Base):
    """An education entry saved against one candidate application draft."""

    __tablename__ = "education_records"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    application_draft_id: Mapped[int] = mapped_column(ForeignKey("application_drafts.id"), index=True)
    degree: Mapped[str] = mapped_column(String(150))
    specialization: Mapped[str | None] = mapped_column(String(150), nullable=True)
    institution: Mapped[str] = mapped_column(String(200))
    year_of_passing: Mapped[int] = mapped_column(Integer)
    grade: Mapped[str | None] = mapped_column(String(50), nullable=True)
    education_level: Mapped[str] = mapped_column(String(30))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
