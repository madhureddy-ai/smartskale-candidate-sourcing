from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.requisition import JobRequisition
from app.schemas.requisition import RequisitionCreate, RequisitionResponse, RequisitionUpdate


router = APIRouter(prefix="/api/admin/requisitions", tags=["admin requisitions"])


def get_requisition_or_404(requisition_id: int, db: Session) -> JobRequisition:
    requisition = db.get(JobRequisition, requisition_id)
    if requisition is None:
        raise HTTPException(status_code=404, detail="Requisition not found.")
    return requisition


def next_requisition_id(db: Session) -> str:
    year = datetime.now().year
    prefix = f"REQ-{year}-"
    latest = db.scalar(select(func.max(JobRequisition.requisition_id)).where(JobRequisition.requisition_id.like(f"{prefix}%")))
    sequence = int(latest.rsplit("-", maxsplit=1)[-1]) + 1 if latest else 1
    return f"{prefix}{sequence:05d}"


@router.get("", response_model=list[RequisitionResponse])
def list_requisitions(db: Session = Depends(get_db)):
    return db.scalars(select(JobRequisition).order_by(JobRequisition.created_at.desc())).all()


@router.post("", response_model=RequisitionResponse, status_code=status.HTTP_201_CREATED)
def create_requisition(payload: RequisitionCreate, db: Session = Depends(get_db)):
    requisition = JobRequisition(requisition_id=next_requisition_id(db), **payload.model_dump(), status="Draft")
    db.add(requisition)
    db.commit()
    db.refresh(requisition)
    return requisition


@router.put("/{requisition_id}", response_model=RequisitionResponse)
def update_requisition(requisition_id: int, payload: RequisitionUpdate, db: Session = Depends(get_db)):
    requisition = get_requisition_or_404(requisition_id, db)
    for field, value in payload.model_dump().items():
        setattr(requisition, field, value)
    db.commit()
    db.refresh(requisition)
    return requisition


@router.post("/{requisition_id}/publish", response_model=RequisitionResponse)
def publish_requisition(requisition_id: int, db: Session = Depends(get_db)):
    requisition = get_requisition_or_404(requisition_id, db)
    if requisition.status == "Closed":
        raise HTTPException(status_code=400, detail="A closed requisition cannot be published.")
    requisition.status = "Published"
    db.commit()
    db.refresh(requisition)
    return requisition


@router.post("/{requisition_id}/close", response_model=RequisitionResponse)
def close_requisition(requisition_id: int, db: Session = Depends(get_db)):
    requisition = get_requisition_or_404(requisition_id, db)
    if requisition.status != "Published":
        raise HTTPException(status_code=400, detail="Only a published requisition can be closed.")
    requisition.status = "Closed"
    db.commit()
    db.refresh(requisition)
    return requisition
