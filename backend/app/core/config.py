import os
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"
UPLOADS_DIR = BASE_DIR / "uploads"
DATABASE_URL = f"sqlite:///{(DATA_DIR / 'candidate_sourcing.db').as_posix()}"
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "development-only-change-this-secret-key")
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_MINUTES = 60
ADMIN_API_KEY = os.getenv("ADMIN_API_KEY")
