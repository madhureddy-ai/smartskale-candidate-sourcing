from datetime import datetime

from pydantic import BaseModel


class ResumeInfo(BaseModel):
    original_filename: str
    uploaded_at: datetime


class ResumeDraftResponse(BaseModel):
    resume: ResumeInfo | None
    cover_note: str | None


class CoverNoteUpdate(BaseModel):
    cover_note: str | None = None

    def word_count(self) -> int:
        return len((self.cover_note or "").split())


class ApplicationConfirmation(BaseModel):
    application_id: str
    submitted_at: datetime
    status: str


class CandidateApplicationListItem(ApplicationConfirmation):
    job_title: str
    requisition_id: str


class AdminApplicationListItem(CandidateApplicationListItem):
    candidate_name: str
    email: str
    current_location: str
    total_experience_years: float
    resume_filename: str


class ApplicationStatusUpdate(BaseModel):
    status: str
