import csv
from datetime import datetime
from io import StringIO
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse, StreamingResponse
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.application_drafts import get_draft, get_published_requisition
from app.api.auth import get_current_candidate
from app.api.work_experience import total_years
from app.core.admin_security import require_admin
from app.core.config import UPLOADS_DIR
from app.db.database import get_db
from app.models.application import Application
from app.models.candidate import Candidate
from app.models.education import EducationRecord
from app.models.notification import Notification
from app.models.requisition import JobRequisition
from app.models.resume import Resume
from app.models.work_experience import WorkExperience
from app.schemas.application import (AdminApplicationListItem, ApplicationConfirmation, ApplicationStatusUpdate, CandidateApplicationListItem, CoverNoteUpdate, ResumeDraftResponse)


candidate_router = APIRouter(prefix="/api/candidate", tags=["candidate applications"])
admin_router = APIRouter(prefix="/api/admin/applications", tags=["admin applications"], dependencies=[Depends(require_admin)])
RESUME_DIR = UPLOADS_DIR / "resumes"
ALLOWED_RESUME_TYPES = {"application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"}
ALLOWED_RESUME_EXTENSIONS = {".pdf", ".doc", ".docx"}
MAX_RESUME_SIZE = 5 * 1024 * 1024
STATUSES = {"New", "Reviewed", "Shortlisted", "Rejected"}


def draft_for_candidate(code, candidate, db):
    requisition = get_published_requisition(code, db)
    draft = get_draft(candidate.id, requisition.id, db)
    if draft is None or draft.is_submitted:
        raise HTTPException(status_code=400, detail="No editable application draft exists for this job.")
    return requisition, draft


def resume_for_draft(draft_id, db):
    return db.scalar(select(Resume).where(Resume.application_draft_id == draft_id))


def application_item(application, db):
    candidate = db.get(Candidate, application.candidate_id); job = db.get(JobRequisition, application.requisition_id)
    return {"application_id": application.application_id, "submitted_at": application.submitted_at, "status": application.status, "job_title": job.job_title, "requisition_id": job.requisition_id, "candidate_name": f"{candidate.first_name} {candidate.last_name}", "email": candidate.email, "current_location": db.get(__import__('app.models.application_draft', fromlist=['ApplicationDraft']).ApplicationDraft, application.application_draft_id).current_location, "total_experience_years": application.total_experience_years, "resume_filename": db.get(Resume, application.resume_id).original_filename}


@candidate_router.get("/application-drafts/{requisition_code}/resume", response_model=ResumeDraftResponse)
def get_resume_draft(requisition_code: str, candidate: Candidate = Depends(get_current_candidate), db: Session = Depends(get_db)):
    _, draft = draft_for_candidate(requisition_code, candidate, db)
    resume = resume_for_draft(draft.id, db)
    return {"resume": {"original_filename": resume.original_filename, "uploaded_at": resume.uploaded_at} if resume else None, "cover_note": draft.cover_note}


@candidate_router.post("/application-drafts/{requisition_code}/resume", response_model=ResumeDraftResponse)
async def upload_resume(requisition_code: str, file: UploadFile = File(...), candidate: Candidate = Depends(get_current_candidate), db: Session = Depends(get_db)):
    _, draft = draft_for_candidate(requisition_code, candidate, db)
    extension = Path(file.filename or "").suffix.lower()
    if extension not in ALLOWED_RESUME_EXTENSIONS or (file.content_type and file.content_type not in ALLOWED_RESUME_TYPES):
        raise HTTPException(status_code=400, detail="Resume must be a PDF, DOC, or DOCX file.")
    content = await file.read()
    if not content or len(content) > MAX_RESUME_SIZE:
        raise HTTPException(status_code=400, detail="Resume must be present and 5 MB or smaller.")
    RESUME_DIR.mkdir(parents=True, exist_ok=True)
    stored_name = f"resume-{candidate.id}-{uuid4().hex}{extension}"
    (RESUME_DIR / stored_name).write_bytes(content)
    resume = resume_for_draft(draft.id, db)
    if resume is None:
        resume = Resume(application_draft_id=draft.id, original_filename=Path(file.filename).name, stored_filename=stored_name, content_type=file.content_type or "application/octet-stream")
        db.add(resume)
    else:
        resume.original_filename = Path(file.filename).name; resume.stored_filename = stored_name; resume.content_type = file.content_type or "application/octet-stream"
    db.commit(); db.refresh(resume)
    return {"resume": {"original_filename": resume.original_filename, "uploaded_at": resume.uploaded_at}, "cover_note": draft.cover_note}


@candidate_router.put("/application-drafts/{requisition_code}/cover-note", response_model=ResumeDraftResponse)
def save_cover_note(requisition_code: str, payload: CoverNoteUpdate, candidate: Candidate = Depends(get_current_candidate), db: Session = Depends(get_db)):
    if payload.word_count() > 500: raise HTTPException(status_code=400, detail="Cover Note cannot exceed 500 words.")
    _, draft = draft_for_candidate(requisition_code, candidate, db); draft.cover_note = payload.cover_note; db.commit()
    resume = resume_for_draft(draft.id, db)
    return {"resume": {"original_filename": resume.original_filename, "uploaded_at": resume.uploaded_at} if resume else None, "cover_note": draft.cover_note}


@candidate_router.post("/application-drafts/{requisition_code}/submit", response_model=ApplicationConfirmation)
def submit_application(requisition_code: str, candidate: Candidate = Depends(get_current_candidate), db: Session = Depends(get_db)):
    requisition, draft = draft_for_candidate(requisition_code, candidate, db)
    if db.scalar(select(Application).where(Application.candidate_id == candidate.id, Application.requisition_id == requisition.id)):
        raise HTTPException(status_code=409, detail="You have already applied to this job.")
    resume = resume_for_draft(draft.id, db)
    education = db.scalar(select(func.count()).select_from(EducationRecord).where(EducationRecord.application_draft_id == draft.id))
    experience = db.scalars(select(WorkExperience).where(WorkExperience.application_draft_id == draft.id)).all()
    if not resume or not education or (not draft.is_fresher and not experience): raise HTTPException(status_code=400, detail="Complete Bio-Data, Education, Work Experience, and Resume before submitting.")
    year = datetime.now().year; prefix = f"APP-{year}-"; latest = db.scalar(select(func.max(Application.application_id)).where(Application.application_id.like(f"{prefix}%"))); app_id = f"{prefix}{(int(latest.rsplit('-', 1)[-1]) + 1 if latest else 1):05d}"
    application = Application(application_id=app_id, candidate_id=candidate.id, requisition_id=requisition.id, application_draft_id=draft.id, resume_id=resume.id, total_experience_years=0 if draft.is_fresher else total_years(experience))
    draft.is_submitted = True; db.add(application); db.add(Notification(recipient_type="admin", message=f"New application {app_id} for {requisition.job_title}")); db.add(Notification(candidate_id=candidate.id, recipient_type="candidate", message=f"Your application {app_id} was submitted successfully.")); db.commit(); db.refresh(application)
    return {"application_id": application.application_id, "submitted_at": application.submitted_at, "status": application.status}


@candidate_router.get("/applications", response_model=list[CandidateApplicationListItem])
def my_applications(candidate: Candidate = Depends(get_current_candidate), db: Session = Depends(get_db)):
    return [{key: value for key, value in application_item(item, db).items() if key in CandidateApplicationListItem.model_fields} for item in db.scalars(select(Application).where(Application.candidate_id == candidate.id).order_by(Application.submitted_at.desc())).all()]


@candidate_router.get("/applications/{application_id}/resume")
def candidate_resume(application_id: str, candidate: Candidate = Depends(get_current_candidate), db: Session = Depends(get_db)):
    app = db.scalar(select(Application).where(Application.application_id == application_id, Application.candidate_id == candidate.id))
    if not app: raise HTTPException(status_code=404, detail="Application not found.")
    resume = db.get(Resume, app.resume_id); path = RESUME_DIR / resume.stored_filename
    if not path.is_file(): raise HTTPException(status_code=404, detail="Resume file not found.")
    return FileResponse(path, media_type=resume.content_type, filename=resume.original_filename)


@admin_router.get("", response_model=list[AdminApplicationListItem])
def admin_applications(requisition_code: str | None = None, search: str | None = None, status: str | None = None, db: Session = Depends(get_db)):
    apps = db.scalars(select(Application).order_by(Application.submitted_at.desc())).all(); result = [application_item(app, db) for app in apps]
    if requisition_code: result = [item for item in result if item["requisition_id"] == requisition_code]
    if status: result = [item for item in result if item["status"] == status]
    if search: result = [item for item in result if search.lower() in f"{item['candidate_name']} {item['email']}".lower()]
    return result


@admin_router.put("/{application_id}/status", response_model=ApplicationConfirmation)
def update_application_status(application_id: str, payload: ApplicationStatusUpdate, db: Session = Depends(get_db)):
    if payload.status not in STATUSES: raise HTTPException(status_code=400, detail="Invalid application status.")
    app = db.scalar(select(Application).where(Application.application_id == application_id))
    if not app: raise HTTPException(status_code=404, detail="Application not found.")
    app.status = payload.status; db.commit(); db.refresh(app)
    return {"application_id": app.application_id, "submitted_at": app.submitted_at, "status": app.status}


@admin_router.get("/{application_id}/resume")
def admin_resume(application_id: str, db: Session = Depends(get_db)):
    app = db.scalar(select(Application).where(Application.application_id == application_id))
    if not app: raise HTTPException(status_code=404, detail="Application not found.")
    resume = db.get(Resume, app.resume_id); path = RESUME_DIR / resume.stored_filename
    if not path.is_file(): raise HTTPException(status_code=404, detail="Resume file not found.")
    return FileResponse(path, media_type=resume.content_type, filename=resume.original_filename)


@admin_router.get("/export/csv")
def export_csv(requisition_code: str, db: Session = Depends(get_db)):
    rows = admin_applications(requisition_code=requisition_code, db=db); output = StringIO(); writer = csv.DictWriter(output, fieldnames=["Application ID", "Candidate Name", "Email", "Job Title", "Applied Date", "Location", "Experience", "Status", "Resume Filename"]); writer.writeheader()
    for row in rows: writer.writerow({"Application ID": row["application_id"], "Candidate Name": row["candidate_name"], "Email": row["email"], "Job Title": row["job_title"], "Applied Date": row["submitted_at"], "Location": row["current_location"], "Experience": row["total_experience_years"], "Status": row["status"], "Resume Filename": row["resume_filename"]})
    return StreamingResponse(iter([output.getvalue()]), media_type="text/csv", headers={"Content-Disposition": f'attachment; filename="{requisition_code}-applications.csv"'})
