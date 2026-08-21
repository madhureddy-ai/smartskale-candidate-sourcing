````markdown
# SmartSkale – Candidate Sourcing System

A full-stack candidate sourcing and job application platform built for SmartSkale.

The system provides two primary experiences:

- **Candidates** can create accounts, browse published jobs, complete their application profile, upload documents, and submit applications.
- **Administrators** can create and manage job requisitions, publish or close openings, review applications, update application status, and export application data.

---

# 🚀 Live Demo

### 🌐 Candidate Portal

https://smartskale-frontend-v2.onrender.com/

### ⚙️ Backend API

https://smartskale-candidate-sourcing.onrender.com/

### 📚 Interactive API Documentation

https://smartskale-candidate-sourcing.onrender.com/docs

### 📄 OpenAPI Specification

https://smartskale-candidate-sourcing.onrender.com/openapi.json

### 💻 Source Code

https://github.com/madhureddy-ai/smartskale-candidate-sourcing

---

# 📌 Project Overview

SmartSkale Candidate Sourcing System is a full-stack recruitment application designed to manage the workflow from job requisition creation to candidate application submission.

The platform provides separate workflows for candidates and administrators.

## Candidate Workflow

```text
Create Account
      ↓
Candidate Login
      ↓
Candidate Dashboard
      ↓
Browse Published Jobs
      ↓
Select Job
      ↓
Complete Application
      ↓
Bio Data
      ↓
Education
      ↓
Work Experience
      ↓
Profile Photo
      ↓
Resume
      ↓
Cover Note
      ↓
Submit Application
      ↓
View Applications
````

## Admin Workflow

```text
Admin
  ↓
Job Requisition Management
  ↓
Create Requisition
  ↓
Edit Requisition
  ↓
Publish Job
  ↓
Candidates See Job
  ↓
Receive Applications
  ↓
Review Applications
  ↓
Update Application Status
  ↓
Export Applications as CSV
```

---

# ✨ Features

## Candidate Features

### Authentication

* Candidate registration
* Candidate login
* Authenticated candidate session
* Candidate profile information
* Candidate dashboard

### Job Discovery

* View published jobs
* View individual job details
* Browse available opportunities
* Access job information before applying

### Application Profile

Candidates can maintain their application information through separate sections:

* Bio-data
* Education
* Work experience
* Profile photo
* Resume
* Cover note

### Applications

* Save application information
* Upload resume
* Upload profile photo
* Submit application
* View submitted applications
* Access submitted resume information

---

# 🛠️ Admin Features

## Job Requisition Management

Administrators can:

* Create job requisitions
* Edit existing requisitions
* Publish job openings
* Close job openings
* Define number of openings
* Define employment type
* Define experience range
* Define maximum salary budget
* Assign hiring manager
* Add job descriptions

### Example Job Requisition

| Field           | Example            |
| --------------- | ------------------ |
| Job Title       | AI Engineer Intern |
| Department      | AI / ML            |
| Location        | Remote             |
| Experience      | 0–1 years          |
| Employment Type | Internship         |
| Openings        | 1                  |

## Application Management

Administrators can:

* View candidate applications
* View application information
* Review candidate resumes
* Update application status
* Export applications as CSV

---

# 🏗️ System Architecture

```text
                    ┌──────────────────────┐
                    │      Candidate       │
                    │       Browser        │
                    └──────────┬───────────┘
                               │
                               │ HTTPS
                               ▼
              ┌────────────────────────────────┐
              │          React + Vite          │
              │          Frontend              │
              │                                │
              │  Candidate Portal              │
              │  Admin Interface               │
              └───────────────┬────────────────┘
                              │
                              │ REST API
                              ▼
              ┌────────────────────────────────┐
              │            FastAPI             │
              │            Backend             │
              │                                │
              │  Authentication                │
              │  Jobs / Requisitions           │
              │  Applications                  │
              │  Education                     │
              │  Work Experience               │
              │  File Uploads                  │
              └───────────────┬────────────────┘
                              │
                              ▼
              ┌────────────────────────────────┐
              │             SQLite             │
              │            Database             │
              └────────────────────────────────┘
```

---

# 💻 Technology Stack

## Frontend

* React
* Vite
* JavaScript
* HTML
* CSS

## Backend

* Python
* FastAPI
* Uvicorn
* SQLAlchemy
* Pydantic
* JWT authentication
* Password hashing

## Database

* SQLite
* SQLAlchemy ORM

## Deployment

* Render Web Service — Backend
* Render Static Site — Frontend
* GitHub — Source Control

---

# 📁 Project Structure

```text
smartskale-candidate-sourcing/
│
├── backend/
│   │
│   ├── app/
│   │   ├── api/
│   │   │   ├── application_drafts.py
│   │   │   ├── applications.py
│   │   │   ├── auth.py
│   │   │   ├── education.py
│   │   │   ├── health.py
│   │   │   ├── public_jobs.py
│   │   │   ├── requisitions.py
│   │   │   └── work_experience.py
│   │   │
│   │   ├── core/
│   │   │   └── config.py
│   │   │
│   │   ├── db/
│   │   │   └── database.py
│   │   │
│   │   ├── models/
│   │   │
│   │   ├── schemas/
│   │   │
│   │   └── main.py
│   │
│   ├── requirements.txt
│   └── .python-version
│
├── frontend/
│   │
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── .gitignore
└── README.md
```

---

# 🔌 API Endpoints

The backend exposes REST APIs through FastAPI.

## Health

### Health Check

```http
GET /api/health
```

---

# 🔐 Candidate Authentication

### Register Candidate

```http
POST /api/auth/register
```

### Login Candidate

```http
POST /api/auth/login
```

### Get Current Candidate

```http
GET /api/auth/me
```

---

# 👨‍💼 Admin Requisitions

### List Requisitions

```http
GET /api/admin/requisitions
```

### Create Requisition

```http
POST /api/admin/requisitions
```

### Update Requisition

```http
PUT /api/admin/requisitions/{requisition_id}
```

### Publish Requisition

```http
POST /api/admin/requisitions/{requisition_id}/publish
```

### Close Requisition

```http
POST /api/admin/requisitions/{requisition_id}/close
```

---

# 🌐 Public Jobs

### List Published Jobs

```http
GET /api/jobs
```

### Get Published Job

```http
GET /api/jobs/{requisition_code}
```

---

# 📝 Candidate Application Drafts

### Get Bio Data

```http
GET /api/candidate/application-drafts/{requisition_code}/bio-data
```

### Save Bio Data

```http
PUT /api/candidate/application-drafts/{requisition_code}/bio-data
```

### Upload Profile Photo

```http
POST /api/candidate/application-drafts/{requisition_code}/profile-photo
```

### List Education Records

```http
GET /api/candidate/application-drafts/{requisition_code}/education
```

### Save Education Records

```http
PUT /api/candidate/application-drafts/{requisition_code}/education
```

### Get Work Experience

```http
GET /api/candidate/application-drafts/{requisition_code}/work-experience
```

### Save Work Experience

```http
PUT /api/candidate/application-drafts/{requisition_code}/work-experience
```

### Get Resume

```http
GET /api/candidate/application-drafts/{requisition_code}/resume
```

### Upload Resume

```http
POST /api/candidate/application-drafts/{requisition_code}/resume
```

### Save Cover Note

```http
PUT /api/candidate/application-drafts/{requisition_code}/cover-note
```

### Submit Application

```http
POST /api/candidate/application-drafts/{requisition_code}/submit
```

### Get Candidate Applications

```http
GET /api/candidate/applications
```

### Get Candidate Resume

```http
GET /api/candidate/applications/{application_id}/resume
```

---

# 👨‍💼 Admin Applications

### List Applications

```http
GET /api/admin/applications
```

### Update Application Status

```http
PUT /api/admin/applications/{application_id}/status
```

### Get Candidate Resume

```http
GET /api/admin/applications/{application_id}/resume
```

### Export Applications

```http
GET /api/admin/applications/export/csv
```

---

# 📖 API Documentation

Interactive Swagger documentation is available at:

[https://smartskale-candidate-sourcing.onrender.com/docs](https://smartskale-candidate-sourcing.onrender.com/docs)

The OpenAPI specification is available at:

[https://smartskale-candidate-sourcing.onrender.com/openapi.json](https://smartskale-candidate-sourcing.onrender.com/openapi.json)

The Swagger UI can be used to:

* Explore available endpoints
* View request schemas
* View response schemas
* Test API requests
* Understand authentication requirements
* Inspect API responses

---

# ⚙️ Running Locally

## Prerequisites

Install the following:

* Python 3.12+
* Node.js 20+
* npm
* Git

---

# 🐍 Backend Setup

Open a terminal:

```powershell
cd backend
```

Create a virtual environment:

```powershell
python -m venv .venv
```

Activate it on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

Start the FastAPI server:

```powershell
uvicorn app.main:app --reload --port 8000
```

Backend:

[http://localhost:8000](http://localhost:8000)

Swagger documentation:

[http://localhost:8000/docs](http://localhost:8000/docs)

Health check:

[http://localhost:8000/api/health](http://localhost:8000/api/health)

---

# ⚛️ Frontend Setup

Open another terminal:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm run dev
```

The frontend will normally be available at:

[http://localhost:5173](http://localhost:5173)

---

# 🔗 Frontend Environment Configuration

The frontend uses the following API configuration:

```javascript
const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
```

For local development, the fallback backend URL is:

```text
http://localhost:8000
```

For the deployed application:

```text
VITE_API_BASE_URL=https://smartskale-candidate-sourcing.onrender.com
```

This allows the same frontend codebase to communicate with either the local backend or the deployed backend.

---

# 🌍 Deployment

The application is deployed as two separate Render services.

## Backend Deployment

**Platform:** Render Web Service

**Runtime:** Python

**Repository:** smartskale-candidate-sourcing

**Backend Directory:** `backend`

**Live Backend:**

[https://smartskale-candidate-sourcing.onrender.com/](https://smartskale-candidate-sourcing.onrender.com/)

## Frontend Deployment

**Platform:** Render Static Site

**Repository:** smartskale-candidate-sourcing

**Branch:** `main`

**Root Directory:** `frontend`

**Build Command:**

```text
npm install && npm run build
```

**Publish Directory:**

```text
dist
```

**Environment Variable:**

```text
VITE_API_BASE_URL=https://smartskale-candidate-sourcing.onrender.com
```

**Live Frontend:**

[https://smartskale-frontend-v2.onrender.com/](https://smartskale-frontend-v2.onrender.com/)

---

# 🔐 Security

The application includes:

* Password hashing
* JWT-based authentication
* Protected candidate endpoints
* Protected administrative endpoints
* CORS configuration for local and production frontend
* Environment-based frontend API configuration
* `.env` files excluded from source control

Production secrets, passwords, API keys, and private credentials should never be committed to the repository.

---

# 🧪 Tested Application Flow

The deployed application was tested through the following workflows.

## Candidate Flow

```text
Candidate Registration
        ↓
Candidate Login
        ↓
Candidate Dashboard
        ↓
Browse Careers
        ↓
View Published Job
        ↓
Application
```

## Admin Flow

```text
Admin
  ↓
Job Requisition Management
  ↓
Create Requisition
  ↓
Edit Requisition
  ↓
Publish Requisition
  ↓
Published Job Available on Careers
```

---

# 📊 Example Published Position

The demo application includes an example position:

| Field           | Details            |
| --------------- | ------------------ |
| Job Title       | AI Engineer Intern |
| Department      | AI / ML            |
| Location        | Remote             |
| Experience      | 0–1 years          |
| Employment Type | Internship         |
| Openings        | 1                  |

---

# 📝 Application Data

Candidate application information is organized into multiple sections:

* Personal / bio-data
* Education
* Work experience
* Profile photo
* Resume
* Cover note

This structure allows candidates to progressively complete their application before final submission.

---

# 📤 Application Management

Administrators can review submitted applications and update their status.

The system also provides a CSV export endpoint for application data:

```http
GET /api/admin/applications/export/csv
```

This makes it possible to export candidate application information for further review or reporting.

---

# ⚠️ Deployment Notes

The application is deployed using Render's free instance.

Free Render services may spin down after periods of inactivity. Because of this, the first request after inactivity can take longer while the service starts.

The current implementation uses SQLite.

SQLite is suitable for this project and demonstration environment. For a larger production recruitment platform with high concurrency and persistent production workloads, a managed PostgreSQL database would be a more appropriate choice.

---

# 🔮 Future Improvements

Potential future improvements include:

* PostgreSQL production database
* Cloud object storage for resumes and profile photos
* Advanced candidate search
* Candidate filtering
* Resume parsing
* AI-powered candidate-job matching
* Candidate ranking
* Email notifications
* Role-based administrative permissions
* Application analytics
* Audit logging
* Automated tests
* Continuous Integration / Continuous Deployment
* Production monitoring
* Custom domain
* Scalable cloud infrastructure

---

# 👨‍💻 Author

**Madhu Reddy**

GitHub:

[https://github.com/madhureddy-ai](https://github.com/madhureddy-ai)

---

# 📌 Important Links

| Resource                 | Link                                                                                                                               |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| 🌐 Live Candidate Portal | [https://smartskale-frontend-v2.onrender.com/](https://smartskale-frontend-v2.onrender.com/)                                       |
| ⚙️ Backend API           | [https://smartskale-candidate-sourcing.onrender.com/](https://smartskale-candidate-sourcing.onrender.com/)                         |
| 📚 Swagger API Docs      | [https://smartskale-candidate-sourcing.onrender.com/docs](https://smartskale-candidate-sourcing.onrender.com/docs)                 |
| 📄 OpenAPI Specification | [https://smartskale-candidate-sourcing.onrender.com/openapi.json](https://smartskale-candidate-sourcing.onrender.com/openapi.json) |
| 💻 GitHub Repository     | [https://github.com/madhureddy-ai/smartskale-candidate-sourcing](https://github.com/madhureddy-ai/smartskale-candidate-sourcing)   |

---

# 📄 Project Status

**Status: Deployed and Functional**

The current version includes:

* Deployed candidate-facing frontend
* FastAPI backend
* Candidate authentication
* Job requisition management
* Published job discovery
* Candidate application workflow
* Bio-data management
* Education management
* Work experience management
* Profile photo upload
* Resume upload
* Cover note
* Application management
* Application status updates
* CSV application export
* Swagger API documentation
* OpenAPI specification

---

# 📜 License

This project was developed as part of the SmartSkale candidate sourcing technical assignment.
