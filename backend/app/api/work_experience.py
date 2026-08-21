from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.api.application_drafts import get_draft, get_published_requisition
from app.api.auth import get_current_candidate
from app.db.database import get_db
from app.models.candidate import Candidate
from app.models.work_experience import WorkExperience
from app.schemas.work_experience import WorkExperienceDraftResponse, WorkExperienceSave


router = APIRouter(prefix="/api/candidate/application-drafts", tags=["candidate work experience"])


def require_draft(code: str, candidate: Candidate, db: Session):
    requisition = get_published_requisition(code, db)
    draft = get_draft(candidate.id, requisition.id, db)
    if draft is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Save Bio-Data before adding work experience.")
    return draft


def total_years(records) -> float:
    months = sum(((record.end_date or date.today()).year - record.start_date.year) * 12 + ((record.end_date or date.today()).month - record.start_date.month) for record in records)
    return round(max(months, 0) / 12, 1)


@router.get("/{requisition_code}/work-experience", response_model=WorkExperienceDraftResponse)
def get_work_experience(requisition_code: str, candidate: Candidate = Depends(get_current_candidate), db: Session = Depends(get_db)):
    draft = require_draft(requisition_code, candidate, db)
    records = db.scalars(select(WorkExperience).where(WorkExperience.application_draft_id == draft.id).order_by(WorkExperience.id)).all()
    return {"is_fresher": draft.is_fresher, "total_experience_years": total_years(records), "records": records}


@router.put("/{requisition_code}/work-experience", response_model=WorkExperienceDraftResponse)
def save_work_experience(requisition_code: str, payload: WorkExperienceSave, candidate: Candidate = Depends(get_current_candidate), db: Session = Depends(get_db)):
    draft = require_draft(requisition_code, candidate, db)
    db.execute(delete(WorkExperience).where(WorkExperience.application_draft_id == draft.id))
    records = [] if payload.is_fresher else [WorkExperience(application_draft_id=draft.id, **record.model_dump(exclude={"end_date"}) , end_date=None if record.currently_working else record.end_date) for record in payload.records]
    db.add_all(records)
    draft.is_fresher = payload.is_fresher
    db.commit()
    for record in records: db.refresh(record)
    return {"is_fresher": draft.is_fresher, "total_experience_years": total_years(records), "records": records}
