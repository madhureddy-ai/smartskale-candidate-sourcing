from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import Date, DateTime, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class JobRequisition(Base):
    """A job opening created and managed by an administrator."""

    __tablename__ = "job_requisitions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    requisition_id: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    job_title: Mapped[str] = mapped_column(String(150))
    department: Mapped[str] = mapped_column(String(100))
    location: Mapped[str] = mapped_column(String(150))
    employment_type: Mapped[str] = mapped_column(String(50))
    experience_range: Mapped[str] = mapped_column(String(100))
    number_of_openings: Mapped[int] = mapped_column(Integer)
    hiring_manager: Mapped[str] = mapped_column(String(150))
    maximum_salary_budget: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    hiring_completion_date: Mapped[date] = mapped_column(Date)
    job_description: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(20), default="Draft", index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
