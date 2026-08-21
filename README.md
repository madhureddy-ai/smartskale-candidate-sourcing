# Candidate Sourcing System

Initial foundation for the internship assignment. This stage contains only the React/Vite client, FastAPI service, SQLite configuration, and a health-check integration.

## Project layout

```
candidate-sourcing-system/
├── backend/                 # FastAPI API and local development data
├── frontend/                # React/Vite browser client
└── README.md                # Setup and run instructions
```

## Run locally

### Backend

Prerequisite: Python 3.11+.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

If PowerShell blocks activation, run this once for the current terminal, then activate again:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

The API health endpoint is available at `http://localhost:8000/api/health` and interactive API documentation at `http://localhost:8000/docs`.

### Frontend

Prerequisite: Node.js 20+.

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open the URL Vite prints (normally `http://localhost:5173`). The page calls the backend health endpoint and displays its response.

## Scope boundary

No authentication, job requisitions, applications, resume uploading, or admin workflows have been added yet. Those are intentionally deferred until this setup is accepted.
