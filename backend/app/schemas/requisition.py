from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class RequisitionFields(BaseModel):
    job_title: str = Field(min_length=1, max_length=150)
    department: str = Field(min_length=1, max_length=100)
    location: str = Field(min_length=1, max_length=150)
    employment_type: str = Field(min_length=1, max_length=50)
    experience_range: str = Field(min_length=1, max_length=100)
    number_of_openings: int = Field(ge=1)
    hiring_manager: str = Field(min_length=1, max_length=150)
    maximum_salary_budget: Decimal = Field(ge=0, max_digits=12, decimal_places=2)
    hiring_completion_date: date
    job_description: str = Field(min_length=1)


class RequisitionCreate(RequisitionFields):
    pass


class RequisitionUpdate(RequisitionFields):
    pass


class RequisitionResponse(RequisitionFields):
    model_config = ConfigDict(from_attributes=True)

    id: int
    requisition_id: str
    status: str
    application_count: int = 0
    created_at: datetime
    updated_at: datetime
