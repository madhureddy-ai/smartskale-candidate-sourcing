import jwt
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import JWT_ALGORITHM, JWT_SECRET_KEY
from app.core.security import create_access_token, hash_password, verify_password
from app.db.database import get_db
from app.models.candidate import Candidate
from app.schemas.auth import AuthResponse, CandidateLogin, CandidateRegistration, CandidateResponse


router = APIRouter(prefix="/api/auth", tags=["candidate authentication"])
bearer_scheme = HTTPBearer()


def get_current_candidate(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> Candidate:
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM])
        candidate_id = int(payload["sub"])
    except (jwt.PyJWTError, KeyError, TypeError, ValueError):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired login session.")
    candidate = db.get(Candidate, candidate_id)
    if candidate is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Candidate account no longer exists.")
    return candidate


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register_candidate(payload: CandidateRegistration, db: Session = Depends(get_db)):
    email = str(payload.email).lower()
    existing = db.scalar(select(Candidate).where(Candidate.email == email))
    if existing:
        raise HTTPException(status_code=409, detail="An account already exists for this email address.")
    candidate = Candidate(
        first_name=payload.first_name.strip(), last_name=payload.last_name.strip(),
        email=email, mobile_number=payload.mobile_number.strip(), password_hash=hash_password(payload.password),
    )
    db.add(candidate)
    db.commit()
    db.refresh(candidate)
    return AuthResponse(access_token=create_access_token(candidate.id), candidate=candidate)


@router.post("/login", response_model=AuthResponse)
def login_candidate(payload: CandidateLogin, db: Session = Depends(get_db)):
    candidate = db.scalar(select(Candidate).where(Candidate.email == str(payload.email).lower()))
    if candidate is None or not verify_password(payload.password, candidate.password_hash):
        raise HTTPException(status_code=401, detail="Email or password is incorrect.")
    return AuthResponse(access_token=create_access_token(candidate.id), candidate=candidate)


@router.get("/me", response_model=CandidateResponse)
def get_me(candidate: Candidate = Depends(get_current_candidate)):
    return candidate
