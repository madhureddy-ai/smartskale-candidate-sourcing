from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.requisition import JobRequisition
from app.schemas.public_job import PublicJobResponse


router = APIRouter(prefix="/api/jobs", tags=["public jobs"])


@router.get("", response_model=list[PublicJobResponse])
def list_published_jobs(
    search: Annotated[str | None, Query(max_length=150)] = None,
    department: Annotated[str | None, Query(max_length=100)] = None,
    location: Annotated[str | None, Query(max_length=150)] = None,
    experience_range: Annotated[str | None, Query(max_length=100)] = None,
    db: Session = Depends(get_db),
):
    """Return published jobs only; filters are intentionally public and read-only."""
    statement = select(JobRequisition).where(JobRequisition.status == "Published")
    if search:
        phrase = f"%{search.strip()}%"
        statement = statement.where(or_(JobRequisition.job_title.ilike(phrase), JobRequisition.job_description.ilike(phrase)))
    if department:
        statement = statement.where(JobRequisition.department == department)
    if location:
        statement = statement.where(JobRequisition.location == location)
    if experience_range:
        statement = statement.where(JobRequisition.experience_range == experience_range)
    return db.scalars(statement.order_by(JobRequisition.created_at.desc())).all()


@router.get("/{requisition_code}", response_model=PublicJobResponse)
def get_published_job(requisition_code: str, db: Session = Depends(get_db)):
    """Return one job only when it remains published."""
    job = db.scalar(
        select(JobRequisition).where(
            JobRequisition.requisition_id == requisition_code,
            JobRequisition.status == "Published",
        )
    )
    if job is None:
        raise HTTPException(status_code=404, detail="Published job not found.")
    return job
