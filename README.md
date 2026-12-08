# ServiceHub — Client & Company Service Dashboard

Full-stack service request management platform rebuilt from the ServiceHub design specification using **React 18 + Vite** (plain CSS3 with centralized design tokens) and **Python 3.11+ / Flask** with **SQLAlchemy 2.x**, **Alembic**, **Marshmallow**, and **JWT httpOnly-cookie authentication**.

---

## Architecture

```mermaid
flowchart LR
  Browser["React 18 + Vite SPA (Port 5173)"] -->|"Axios + httpOnly Cookies + CSRF"| API["Flask REST API (Port 5000)"]
  API -->|"Services Layer"| DB[("PostgreSQL / SQLite")]
  API -->|"Alembic"| Migrations["Schema Migrations"]
```

- **Frontend (`frontend/`)**: React 18, React Router v6, Axios (with CSRF header injection and 401 refresh interceptor), Lucide icons, and plain CSS3 (`src/styles/tokens.css`, `base.css`, `components.css`, `public.css`).
- **Backend (`backend/`)**: Flask app factory (`app/__init__.py`), strict `api/` -> `services/` -> `models/` layering, Marshmallow schemas, `bcrypt` password hashing, `Flask-JWT-Extended`, `Flask-Limiter`, and global error handlers.
- **Architecture & Visual Docs**: See [`docs/architecture.md`](docs/architecture.md), [`docs/reference-analysis.md`](docs/reference-analysis.md), and [`docs/visual-diff-report.md`](docs/visual-diff-report.md).

---

## Prerequisites

- **Python 3.11+** (verified on Python 3.12.10)
- **Node.js 20+** & npm
- **Docker & Docker Compose** (optional, for containerized Postgres + backend + frontend)

---

## Local Setup (Separate Backend & Frontend)

### 1. Environment Variables
Copy `.env.example` to `.env` in the repository root and update secrets as needed:
```bash
cp .env.example .env
```

### 2. Backend (Flask API)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
flask --app run:app db upgrade
python -m seeds.seed
python run.py
```
Backend runs at `http://127.0.0.1:5000` (health check: `GET /api/health`).

### 3. Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173` (proxies `/api` to `http://127.0.0.1:5000`).

---

## Local Setup (Docker Compose)

```bash
cp .env.example .env
docker compose up --build
```
This starts PostgreSQL (`5432`), runs Alembic migrations + seed, starts Flask (`5000`), and starts Vite (`5173`).

---

## Demo Credentials (Development Only)

Seeded by `python -m seeds.seed`:

| Portal | Role | Email | Password |
| --- | --- | --- | --- |
| **Client** (`/client/login`) | `client` | `client1@acme.local` | `Client123!` |
| **Company** (`/company/login`) | `company_manager` | `manager@servicehub.local` | `Manager123!` |
| **Company** (`/company/login`) | `company_staff` | `staff1@servicehub.local` | `Staff123!` |
| **Company** (`/company/login`) | `super_admin` | `superadmin@servicehub.local` | `SuperAdmin123!` |

---

## Running Tests & Quality Checks

| Suite | Command |
| --- | --- |
| **Backend Pytest + Coverage** | `cd backend && .\.venv\Scripts\python.exe -m pytest --cov=app --cov-report=term-missing` |
| **Backend Linter (Ruff)** | `cd backend && .\.venv\Scripts\ruff.exe check app seeds tests config` |
| **Frontend Unit Tests (Vitest)** | `cd frontend && npm test` |
| **Frontend Linter (ESLint)** | `cd frontend && npm run lint` |
| **Playwright E2E & Visual** | `cd frontend && npx playwright test` |

---

## Role & Permission Matrix

| Capability | `client` | `company_staff` | `company_manager` | `super_admin` |
| --- | --- | --- | --- | --- |
| Public Landing & 8-Step Quote Wizard | Yes | Yes | Yes | Yes |
| Client Portal Login (`/api/auth/client/login`) | Yes | 403 | 403 | 403 |
| Company Portal Login (`/api/auth/company/login`) | 403 | Yes | Yes | Yes |
| Create Service Request | Own only | Company clients | Company clients | Yes |
| View Service Requests | Own only | Company scope | Company scope | All |
| Update Request Status | 403 | Yes | Yes | Yes |
| Assign Staff / Manage Services / Manage Clients | 403 | 403 | Yes | Yes |

Full 28-endpoint API specification is documented in [`docs/architecture.md`](docs/architecture.md#5-api-specification-table).

---

## Production Deployment Guide

### Topology
- **Frontend**: Deploy `frontend/` (`npm run build` -> `dist/`) on **Vercel** or **Netlify**. Configure SPA fallback rewrite (`/* -> /index.html`).
- **Backend**: Deploy `backend/` on **Render**, **Railway**, or **Fly.io** using `gunicorn -b 0.0.0.0:$PORT run:app` (install `gunicorn` and `psycopg[binary]`).
- **Database**: Managed **PostgreSQL** (Render Postgres, Neon, Supabase, or RDS).

### Production Environment Variables
```env
FLASK_ENV=production
SECRET_KEY=<64-char-random-hex>
JWT_SECRET_KEY=<64-char-random-hex>
DATABASE_URL=postgresql+psycopg://<user>:<password>@<host>:5432/<db>
CORS_ORIGINS=https://your-frontend.vercel.app
JWT_COOKIE_SECURE=true
JWT_COOKIE_SAMESITE=None
VITE_API_BASE_URL=https://your-backend.onrender.com/api
```

### Cross-Domain Cookies, Migrations & Backups
1. **Cross-Domain httpOnly Cookies**: Both `JWT_COOKIE_SECURE=true` and `JWT_COOKIE_SAMESITE=None` are required when frontend and backend are on different domains, alongside `CORS_ORIGINS` matching the exact HTTPS frontend origin.
2. **Database Migrations**: Never call `db.create_all()` in production. Run `flask --app run:app db upgrade` as a release/pre-deploy command.
3. **Backups**: Enable automated daily PostgreSQL snapshots and point-in-time recovery.

### Pre-Launch Checklist
- [ ] `FLASK_ENV=production`, strong `SECRET_KEY` and `JWT_SECRET_KEY` set
- [ ] HTTPS enforced on both frontend and backend
- [ ] `JWT_COOKIE_SECURE=true` and `JWT_COOKIE_SAMESITE=None` verified
- [ ] `CORS_ORIGINS` restricted to production frontend origin(s)
- [ ] `flask --app run:app db upgrade` executed cleanly on managed Postgres
- [ ] Automated database backups enabled

---

## Troubleshooting

- **401 / CSRF errors on mutating requests**: Ensure `CORS_ORIGINS` matches your exact browser origin (e.g., `http://localhost:5173` vs `http://127.0.0.1:5173`) so cookies are sent.
- **Database schema out of sync**: Run `flask --app run:app db upgrade` from `backend/`.
- **Playwright browsers missing**: Run `cd frontend && npx playwright install chromium`.
