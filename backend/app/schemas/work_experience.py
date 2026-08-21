from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator


class WorkExperienceInput(BaseModel):
    employer: str = Field(min_length=1, max_length=200)
    job_title: str = Field(min_length=1, max_length=150)
    start_date: date
    end_date: date | None = None
    currently_working: bool = False
    responsibilities: str = Field(min_length=1)

    @model_validator(mode="after")
    def validate_dates(self):
        if not self.currently_working and self.end_date is None:
            raise ValueError("End Date is required unless currently working here.")
        if self.end_date and self.end_date < self.start_date:
            raise ValueError("End Date must be after Start Date.")
        return self


class WorkExperienceSave(BaseModel):
    is_fresher: bool = False
    records: list[WorkExperienceInput] = []

    @model_validator(mode="after")
    def require_records_unless_fresher(self):
        if not self.is_fresher and not self.records:
            raise ValueError("Add at least one experience record or select Fresher.")
        return self


class WorkExperienceResponse(WorkExperienceInput):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime


class WorkExperienceDraftResponse(BaseModel):
    is_fresher: bool
    total_experience_years: float
    records: list[WorkExperienceResponse]
