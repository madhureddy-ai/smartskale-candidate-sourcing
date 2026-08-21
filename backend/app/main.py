from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.application_drafts import router as application_drafts_router
from app.api.applications import (
    candidate_router as applications_candidate_router,
    admin_router as applications_admin_router,
)
from app.api.auth import router as auth_router
from app.api.education import router as education_router
from app.api.health import router as health_router
from app.api.public_jobs import router as public_jobs_router
from app.api.requisitions import router as requisition_router
from app.api.work_experience import router as work_experience_router
from app.core.config import DATA_DIR, UPLOADS_DIR
from app.db.database import Base, engine
import app.models  # noqa: F401


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Prepare local development directories and database on application start."""
    DATA_DIR.mkdir(exist_ok=True)
    UPLOADS_DIR.mkdir(exist_ok=True)
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="Candidate Sourcing System API",
    version="0.1.0",
    lifespan=lifespan,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://smartskale-frontend-v2.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(health_router)
app.include_router(auth_router)
app.include_router(requisition_router)
app.include_router(public_jobs_router)
app.include_router(application_drafts_router)
app.include_router(education_router)
app.include_router(work_experience_router)
app.include_router(applications_candidate_router)
app.include_router(applications_admin_router)


app.mount(
    "/uploads",
    StaticFiles(directory=str(UPLOADS_DIR), check_dir=False),
    name="uploads",
)