from datetime import date, datetime

from sqlalchemy import Date, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class ApplicationDraft(Base):
    """In-progress candidate application, beginning with the Bio-Data step."""

    __tablename__ = "application_drafts"
    __table_args__ = (UniqueConstraint("candidate_id", "requisition_id", name="uq_candidate_requisition_draft"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    candidate_id: Mapped[int] = mapped_column(ForeignKey("candidates.id"), index=True)
    requisition_id: Mapped[int] = mapped_column(ForeignKey("job_requisitions.id"), index=True)
    first_name: Mapped[str] = mapped_column(String(100))
    last_name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(255))
    mobile_number: Mapped[str] = mapped_column(String(30))
    current_location: Mapped[str] = mapped_column(String(150))
    gender: Mapped[str | None] = mapped_column(String(50), nullable=True)
    date_of_birth: Mapped[date | None] = mapped_column(Date, nullable=True)
    current_company: Mapped[str | None] = mapped_column(String(150), nullable=True)
    notice_period: Mapped[str | None] = mapped_column(String(100), nullable=True)
    current_address: Mapped[str | None] = mapped_column(Text, nullable=True)
    profile_photo_path: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_fresher: Mapped[bool] = mapped_column(default=False)
    cover_note: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_submitted: Mapped[bool] = mapped_column(default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
