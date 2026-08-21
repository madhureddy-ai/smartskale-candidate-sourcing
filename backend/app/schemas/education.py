from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


EDUCATION_LEVELS = {"High School", "Diploma", "Bachelor's", "Master's", "Doctorate"}


class EducationRecordInput(BaseModel):
    degree: str = Field(min_length=1, max_length=150)
    specialization: str | None = Field(default=None, max_length=150)
    institution: str = Field(min_length=1, max_length=200)
    year_of_passing: int = Field(ge=1000, le=9999)
    grade: str | None = Field(default=None, max_length=50)
    education_level: str

    @field_validator("year_of_passing")
    @classmethod
    def year_cannot_be_in_future(cls, value: int) -> int:
        if value > datetime.now().year:
            raise ValueError("Year of Passing cannot be in the future.")
        return value

    @field_validator("education_level")
    @classmethod
    def education_level_must_be_allowed(cls, value: str) -> str:
        if value not in EDUCATION_LEVELS:
            raise ValueError("Choose a valid Education Level.")
        return value


class EducationSaveRequest(BaseModel):
    records: list[EducationRecordInput] = Field(min_length=1)


class EducationRecordResponse(EducationRecordInput):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
