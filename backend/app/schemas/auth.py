from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class CandidateRegistration(BaseModel):
    first_name: str = Field(min_length=1, max_length=100)
    last_name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    mobile_number: str = Field(min_length=7, max_length=30, pattern=r"^[0-9+()\-\s]+$")
    password: str = Field(min_length=8, max_length=128)


class CandidateLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class CandidateResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    first_name: str
    last_name: str
    email: EmailStr
    mobile_number: str
    created_at: datetime


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    candidate: CandidateResponse
