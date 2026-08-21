from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class BioDataFields(BaseModel):
    first_name: str = Field(min_length=1, max_length=100)
    last_name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    mobile_number: str = Field(min_length=7, max_length=30, pattern=r"^[0-9+()\-\s]+$")
    current_location: str = Field(min_length=1, max_length=150)
    gender: str | None = Field(default=None, max_length=50)
    date_of_birth: date | None = None
    current_company: str | None = Field(default=None, max_length=150)
    notice_period: str | None = Field(default=None, max_length=100)
    current_address: str | None = None


class BioDataDraftUpdate(BioDataFields):
    pass


class BioDataDraftResponse(BioDataFields):
    model_config = ConfigDict(from_attributes=True)

    requisition_code: str
    profile_photo_url: str | None = None
    created_at: datetime
    updated_at: datetime


class BioDataDraftLookup(BaseModel):
    draft: BioDataDraftResponse | None
