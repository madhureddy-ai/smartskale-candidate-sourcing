from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.api.application_drafts import get_draft, get_published_requisition
from app.api.auth import get_current_candidate
from app.db.database import get_db
from app.models.candidate import Candidate
from app.models.education import EducationRecord
from app.schemas.education import EducationRecordResponse, EducationSaveRequest


router = APIRouter(prefix="/api/candidate/application-drafts", tags=["candidate education"])


def require_bio_data_draft(requisition_code: str, candidate: Candidate, db: Session):
    requisition = get_published_requisition(requisition_code, db)
    draft = get_draft(candidate.id, requisition.id, db)
    if draft is None:
        raise HTTPException(status_code=400, detail="Save Bio-Data before adding education.")
    return draft


@router.get("/{requisition_code}/education", response_model=list[EducationRecordResponse])
def list_education_records(
    requisition_code: str,
    candidate: Candidate = Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    draft = require_bio_data_draft(requisition_code, candidate, db)
    return db.scalars(select(EducationRecord).where(EducationRecord.application_draft_id == draft.id).order_by(EducationRecord.id)).all()


@router.put("/{requisition_code}/education", response_model=list[EducationRecordResponse])
def save_education_records(
    requisition_code: str,
    payload: EducationSaveRequest,
    candidate: Candidate = Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    draft = require_bio_data_draft(requisition_code, candidate, db)
    db.execute(delete(EducationRecord).where(EducationRecord.application_draft_id == draft.id))
    records = [EducationRecord(application_draft_id=draft.id, **record.model_dump()) for record in payload.records]
    db.add_all(records)
    db.commit()
    for record in records:
        db.refresh(record)
    return records
