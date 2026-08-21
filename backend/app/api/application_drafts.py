from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.auth import get_current_candidate
from app.core.config import UPLOADS_DIR
from app.db.database import get_db
from app.models.application_draft import ApplicationDraft
from app.models.candidate import Candidate
from app.models.requisition import JobRequisition
from app.schemas.application_draft import BioDataDraftLookup, BioDataDraftResponse, BioDataDraftUpdate


router = APIRouter(prefix="/api/candidate/application-drafts", tags=["candidate application drafts"])
PROFILE_PHOTO_DIR = UPLOADS_DIR / "profile_photos"
ALLOWED_PHOTO_TYPES = {"image/jpeg": ".jpg", "image/png": ".png"}
MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024


def get_published_requisition(requisition_code: str, db: Session) -> JobRequisition:
    requisition = db.scalar(select(JobRequisition).where(
        JobRequisition.requisition_id == requisition_code,
        JobRequisition.status == "Published",
    ))
    if requisition is None:
        raise HTTPException(status_code=404, detail="Published job not found.")
    return requisition


def get_draft(candidate_id: int, requisition_id: int, db: Session) -> ApplicationDraft | None:
    return db.scalar(select(ApplicationDraft).where(
        ApplicationDraft.candidate_id == candidate_id,
        ApplicationDraft.requisition_id == requisition_id,
    ))


def serialize_draft(draft: ApplicationDraft, requisition_code: str) -> dict:
    return {
        "requisition_code": requisition_code,
        "first_name": draft.first_name, "last_name": draft.last_name, "email": draft.email,
        "mobile_number": draft.mobile_number, "current_location": draft.current_location,
        "gender": draft.gender, "date_of_birth": draft.date_of_birth,
        "current_company": draft.current_company, "notice_period": draft.notice_period,
        "current_address": draft.current_address,
        "profile_photo_url": f"/uploads/{draft.profile_photo_path}" if draft.profile_photo_path else None,
        "created_at": draft.created_at, "updated_at": draft.updated_at,
    }


@router.get("/{requisition_code}/bio-data", response_model=BioDataDraftLookup)
def get_bio_data_draft(
    requisition_code: str,
    candidate: Candidate = Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    requisition = get_published_requisition(requisition_code, db)
    draft = get_draft(candidate.id, requisition.id, db)
    return {"draft": serialize_draft(draft, requisition.requisition_id) if draft else None}


@router.put("/{requisition_code}/bio-data", response_model=BioDataDraftResponse)
def save_bio_data_draft(
    requisition_code: str,
    payload: BioDataDraftUpdate,
    candidate: Candidate = Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    requisition = get_published_requisition(requisition_code, db)
    draft = get_draft(candidate.id, requisition.id, db)
    values = payload.model_dump()
    if draft is None:
        draft = ApplicationDraft(candidate_id=candidate.id, requisition_id=requisition.id, **values)
        db.add(draft)
    else:
        for field, value in values.items():
            setattr(draft, field, value)
    db.commit()
    db.refresh(draft)
    return serialize_draft(draft, requisition.requisition_id)


@router.post("/{requisition_code}/profile-photo", response_model=BioDataDraftResponse)
async def upload_profile_photo(
    requisition_code: str,
    photo: UploadFile = File(...),
    candidate: Candidate = Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    requisition = get_published_requisition(requisition_code, db)
    draft = get_draft(candidate.id, requisition.id, db)
    if draft is None:
        raise HTTPException(status_code=400, detail="Save Bio-Data before uploading a profile photo.")
    extension = ALLOWED_PHOTO_TYPES.get(photo.content_type or "")
    if extension is None:
        raise HTTPException(status_code=400, detail="Profile photo must be a JPG or PNG image.")
    content = await photo.read()
    if len(content) > MAX_PHOTO_SIZE_BYTES:
        raise HTTPException(status_code=400, detail="Profile photo must be 5 MB or smaller.")
    PROFILE_PHOTO_DIR.mkdir(parents=True, exist_ok=True)
    filename = f"candidate-{candidate.id}-{uuid4().hex}{extension}"
    (PROFILE_PHOTO_DIR / filename).write_bytes(content)
    draft.profile_photo_path = str(Path("profile_photos") / filename).replace("\\", "/")
    db.commit()
    db.refresh(draft)
    return serialize_draft(draft, requisition.requisition_id)
