from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class WorkExperience(Base):
    __tablename__ = "work_experiences"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    application_draft_id: Mapped[int] = mapped_column(ForeignKey("application_drafts.id"), index=True)
    employer: Mapped[str] = mapped_column(String(200))
    job_title: Mapped[str] = mapped_column(String(150))
    start_date: Mapped[date] = mapped_column(Date)
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    currently_working: Mapped[bool] = mapped_column(Boolean, default=False)
    responsibilities: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
