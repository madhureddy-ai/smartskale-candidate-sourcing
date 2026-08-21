from datetime import datetime

from pydantic import BaseModel, ConfigDict


class PublicJobResponse(BaseModel):
    """Published requisition data safe to expose on the public careers site."""

    model_config = ConfigDict(from_attributes=True)

    requisition_id: str
    job_title: str
    department: str
    location: str
    employment_type: str
    experience_range: str
    number_of_openings: int
    hiring_manager: str
    job_description: str
    created_at: datetime
