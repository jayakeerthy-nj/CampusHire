# CampusHire — College Placement Management System

CampusHire is a full-stack placement management platform for engineering colleges. It gives the placement cell a single workspace to manage students, recruiters, opportunities, eligibility, applications and offer outcomes, while giving students and companies purpose-built portals.

Built as a Software Engineering and Project Management (SEPM) mini project with a production-shaped architecture: Flask REST API, MySQL schema and migrations, JWT authentication with role-based access control, a React single-page application, automated tests and a complete project-management document set.

![Status](https://img.shields.io/badge/tests-97%20passing-brightgreen)
![Backend](https://img.shields.io/badge/backend-Flask%203.1%20%7C%20SQLAlchemy%203.2-blue)
![Frontend](https://img.shields.io/badge/frontend-React%2018%20%7C%20Vite%206%20%7C%20Tailwind%203-0ea5e9)
![Database](https://img.shields.io/badge/database-MySQL%208.4-orange)

---

## Table of contents

- [Why CampusHire](#why-campushire)
- [Feature set](#feature-set)
- [Screens](#screens)
- [Technology stack](#technology-stack)
- [Repository layout](#repository-layout)
- [Quick start](#quick-start)
- [Demo accounts](#demo-accounts)
- [Environment variables](#environment-variables)
- [Running the test suite](#running-the-test-suite)
- [Building for production](#building-for-production)
- [Verification status](#verification-status)
- [Documentation](#documentation)
- [Troubleshooting](#troubleshooting)
- [Security notes](#security-notes)
- [License](#license)

---

## Why CampusHire

Placement cells usually coordinate through spreadsheets, email threads and chat groups. That makes eligibility checks error-prone, duplicate applications common and reporting slow. CampusHire centralises the entire season:

- **One source of truth** for student profiles, recruiter profiles, jobs and outcomes.
- **Deterministic eligibility** — every student sees the exact criterion that failed, not a generic "not eligible" message.
- **Guardrails** — duplicate applications, closed deadlines, ineligible candidates and invalid status transitions are rejected by the API.
- **Live analytics** — placement rate by department, package distribution, recruiter contribution and pipeline health.
- **Strict separation of duties** — students, companies and placement officers each see only what their role permits.

---

## Feature set

### Placement officer (admin)

| Area | Capabilities |
| --- | --- |
| Dashboard | Placement rate, offers, active roles, average/highest package, monthly offer trend, pipeline by stage, department coverage, top recruiters, recent applications |
| Students | Search, filter by department/batch/placement status, create/edit/delete, view academic profile and resume, per-job eligibility |
| Companies | Create/edit/delete recruiting partners, create their login accounts, view roles and offer counts |
| Jobs | Post and edit opportunities for any company, define eligibility criteria, close or draft roles, delete roles, inspect applicant pipelines |
| Eligibility | Review every student against a selected role with per-criterion pass/fail reasons; shortlist candidates |
| Applications | Full candidate pipeline, filter by stage, update status with recruiter notes, withdraw records |
| Placements | Create, edit, publish/unpublish and delete offer records |
| Reports | Season summary, package bands, department coverage, recruiter contribution, CSV export |
| Account | Edit profile, change password |

### Student

| Area | Capabilities |
| --- | --- |
| Dashboard | Eligibility-matched recommendations, application counts, interview activity, offer card, profile-strength checklist |
| Opportunities | Browse open roles with filters for type and work mode, inspect full descriptions and criteria |
| Eligibility | See every open role evaluated against the live profile, including exact rejection reasons |
| Applications | Apply with an optional cover note, track every stage, withdraw early applications, export CSV |
| Results | View published placement outcomes across the season and highlight personal offers |
| Profile | Edit academic and personal details, upload/replace a resume (PDF/DOC/DOCX), download it, change password |

### Company

| Area | Capabilities |
| --- | --- |
| Dashboard | Open roles, total applicants, interview counts, offers, average package, funnel, recent candidates |
| Opportunities | Post roles, edit details and eligibility, close or draft roles, delete own roles |
| Applicants | Review candidates for own roles only, view profiles and resumes, move candidates through the pipeline |
| Company profile | Maintain company description, contact details, location, website and recruitment status |
| Results | View offer records attributed to the company |

### Cross-cutting

- JWT access tokens (8-hour expiry by default) with role claims.
- Server-side RBAC on every route; the frontend guards routes for UX, never as the security boundary.
- Uniform JSON envelope and a documented error catalogue.
- Input validation for emails, phones, passwords, enums, numbers, dates and file uploads.
- Pagination, search and filtering on collection endpoints.
- Responsive enterprise UI (navy/blue light theme, charts, tables, modals, toasts, empty/error/loading states).
- Realistic seeded dataset with downloadable PDF resumes.
- Alembic migration validated as MySQL DDL.

---

## Screens

| # | Screen | Route | Roles |
| --- | --- | --- | --- |
| 1 | Sign in | `/login` | Public |
| 2 | Create account | `/register` | Public |
| 3 | Placement officer dashboard | `/dashboard` | Admin |
| 4 | Student dashboard | `/dashboard` | Student |
| 5 | Recruiter dashboard | `/dashboard` | Company |
| 6 | Student management | `/students` | Admin |
| 7 | Company management | `/companies` | Admin |
| 8 | Company profile | `/company-profile` | Company |
| 9 | Job opportunities | `/jobs` | All roles |
| 10 | Eligibility engine | `/eligibility` | All roles |
| 11 | Applications | `/applications` | All roles |
| 12 | Placement results | `/placements` | All roles |
| 13 | Reports & analytics | `/reports` | Admin |
| 14 | My profile | `/profile` | Admin, Student |
| — | Access restricted | `/unauthorized` | Authenticated |
| — | Page not found | `*` | Public |

---

## Technology stack

| Layer | Technology | Version |
| --- | --- | --- |
| Frontend framework | React | 18.3 |
| Build tool | Vite | 6.0 |
| Styling | Tailwind CSS | 3.4 |
| Icons | Lucide React | 0.468 |
| Charts | Recharts | 2.15 |
| HTTP client | Axios | 1.7 |
| Routing | React Router | 6.28 |
| Backend framework | Flask | 3.1 |
| ORM | SQLAlchemy via Flask-SQLAlchemy | 3.1 |
| Auth | Flask-JWT-Extended | 4.7 |
| Migrations | Flask-Migrate / Alembic | 4.0 |
| Database | MySQL (PyMySQL driver) | 8.4 |
| Testing | pytest + pytest-cov | 8.3 / 6.0 |
| Containers | Docker Compose (MySQL + Adminer) | — |

---

## Repository layout

```
SEPM/
├── README.md                     # this file
├── docker-compose.yml            # MySQL 8.4 + Adminer
├── .env.example                  # compose database settings
├── backend/
│   ├── app/
│   │   ├── __init__.py           # app factory, errors, JWT hooks, CLI commands
│   │   ├── config.py             # Config and TestConfig
│   │   ├── constants.py          # enums and reference data
│   │   ├── extensions.py         # db, jwt, migrate, cors
│   │   ├── seed.py               # realistic demonstration dataset
│   │   ├── api/                  # auth, students, companies, jobs, eligibility,
│   │   │                         # applications, placements, analytics, meta
│   │   ├── models/               # User, Student, Company, JobOpportunity,
│   │   │                         # EligibilityCriteria, Application, PlacementResult
│   │   ├── services/eligibility.py  # pure, reusable eligibility engine
│   │   └── utils/                # auth guards, validators, responses, uploads, time
│   ├── migrations/               # Alembic environment + initial revision
│   ├── tests/                    # 97 pytest tests
│   ├── uploads/resumes/          # runtime resume storage (git-ignored)
│   ├── requirements.txt
│   ├── run.py
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/                # 17 screens
│   │   ├── components/           # ui, layout, students, companies, jobs,
│   │   │                         # applications, placements, routing, charts
│   │   ├── context/              # AuthContext, ToastContext
│   │   ├── lib/                  # api client, formatters, hooks, downloads
│   │   ├── App.jsx               # routes and role guards
│   │   └── index.css             # Tailwind layers and design primitives
│   ├── vite.config.js            # /api proxy to 127.0.0.1:5001
│   ├── tailwind.config.js        # navy/brand palette and design tokens
│   └── package.json
└── project_management/           # SRS, architecture, DB, API, tests, plans, Jira CSVs
```

---

## Quick start

### Prerequisites

- Python 3.11+ (tested on 3.14)
- Node.js 18+ and npm
- Docker Desktop with Compose, **or** a local MySQL 8 server

### 1. Start MySQL

```bash
docker compose up -d mysql
# older standalone binary: docker-compose up -d mysql
```

The database is exposed on `localhost:3306` with:

| Setting | Value |
| --- | --- |
| Database | `campushire` |
| User | `campushire` |
| Password | `campushire_dev` |
| Root password | `root_dev_password` |

Adminer is available at <http://localhost:8080> (system: MySQL, server: `mysql`).

> If Docker is unavailable, point `DATABASE_URL` at any MySQL 8 instance, or use the SQLite demo path below.

### 2. Start the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # then set real SECRET_KEY / JWT_SECRET_KEY
flask --app run:app db upgrade
flask --app run:app seed
python run.py                 # http://127.0.0.1:5001
```

Health check: <http://127.0.0.1:5001/api/health>

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev                   # http://127.0.0.1:5173
```

Vite proxies `/api` to `http://127.0.0.1:5001`, so no CORS configuration is needed in development.

### SQLite demo path (no MySQL)

Useful for a quick local walkthrough. From `backend/`:

```bash
export DATABASE_URL="sqlite:///$(pwd)/campushire.db"
flask --app run:app db upgrade
flask --app run:app seed
python run.py
```

The production configuration remains MySQL; SQLite is only a convenience for demos.

---

## Demo accounts

The seed creates **56 BMSIT College (AIML branch)** students (`1BY22AI001`–`1BY22AI044` for Batch 2026 and `1BY23AI001`–`1BY23AI012` for Batch 2027), **4 companies** (**MacroHard**, **Zintel**, **Yadav Infotech**, and **New Udupi Group Of Hotels**), 11 jobs, 115 applications, and 37 published placements. Credentials are intentionally non-production and are shown on the login screen.

| Role | Email | Password |
| --- | --- | --- |
| Placement officer | `admin@campushire.edu` | `Admin@123` |
| Student (BMSIT AIML) | `aarav.kulkarni@bmsit.in` | `Student@123` |
| Company (MacroHard) | `talent@macrohard.com` | `Company@123` |
| Company (Zintel) | `campus@zintel.com` | `Company@123` |
| Company (Yadav Infotech) | `hr@yadavinfotech.in` | `Company@123` |
| Company (New Udupi Group Of Hotels) | `careers@newudupihotels.in` | `Company@123` |

Every seeded student uses `Student@123` and every seeded company uses `Company@123`. Seeded resumes are valid one-page PDFs stored under `backend/uploads/resumes/`.

When a teammate pulls the latest changes and starts `python run.py`, the backend automatically uses the bundled `backend/campushire.db` (if no `DATABASE_URL` is set) and automatically upgrades any legacy pre-BMSIT local database to the BMSIT AIML dataset. To manually restore a clean dataset at any time:

```bash
flask --app run:app seed-reset
```

---

## Environment variables

`backend/.env` (copy from `backend/.env.example`, never commit it):

| Variable | Purpose | Default |
| --- | --- | --- |
| `SECRET_KEY` | Flask session signing | dev placeholder |
| `JWT_SECRET_KEY` | JWT signing | dev placeholder |
| `JWT_EXPIRES_HOURS` | Access-token lifetime | `8` |
| `DATABASE_URL` | SQLAlchemy URL | `mysql+pymysql://campushire:campushire_dev@127.0.0.1:3306/campushire?charset=utf8mb4` |
| `CORS_ORIGINS` | Allowed frontend origins | `http://localhost:5173,http://127.0.0.1:5173` |
| `UPLOAD_FOLDER` | Resume storage directory | `uploads/resumes` |
| `MAX_CONTENT_LENGTH_MB` | Upload limit | `5` |
| `DEBUG` | Flask debug mode | `false` |
| `PORT` | Documented API port | `5001` |

Generate strong secrets with:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

---

## Running the test suite

```bash
cd backend
.venv/bin/python -m pytest -q
```

Expected result:

```
97 passed
```

The suite runs against in-memory SQLite (`TestConfig`), creates its own schema per test and covers authentication, authorization, students, companies/jobs, eligibility, applications and one full end-to-end placement workflow.

Useful variants:

```bash
.venv/bin/python -m pytest -v
.venv/bin/python -m pytest --cov=app --cov-report=term-missing
.venv/bin/python -m pytest tests/test_eligibility.py -q
```

See [`project_management/TEST_PLAN.md`](project_management/TEST_PLAN.md) for scope, test inventory and traceability.

---

## Building for production

```bash
cd frontend
npm run build          # outputs frontend/dist

cd ../backend
gunicorn -w 4 -b 0.0.0.0:5001 "run:app"
```

Production checklist:

- Set strong `SECRET_KEY` and `JWT_SECRET_KEY`.
- Serve the built frontend over HTTPS and proxy `/api` to the backend.
- Point `DATABASE_URL` at a managed MySQL 8 instance and run `flask db upgrade`.
- Store resumes on durable object storage or a mounted volume.
- Restrict `CORS_ORIGINS` to the real frontend origin.
- Put the API behind a reverse proxy with request-size limits and rate limiting.

---

## Verification status

| Check | Result |
| --- | --- |
| Backend unit/integration tests | **97 passed** |
| Frontend production build | **Passes** (`dist/` generated; single large chunk warning only) |
| API health endpoint | **Passes** (`/api/health` returns `ok`) |
| End-to-end UI flows in browser | **Verified** — login for all three roles, dashboards, student/company/job CRUD, apply, eligibility, status update with auto-placement, placement CRUD, reports, profile/resume, unauthorized and 404 |
| MySQL migration DDL | **Validated offline** via `flask db upgrade --sql` against the MySQL dialect |
| Live MySQL execution | **Environment-dependent** — requires a running Docker daemon or local MySQL; the compose file and migration are ready |

The exact commands and results are recorded in [`project_management/TEST_PLAN.md`](project_management/TEST_PLAN.md).

---

## Documentation

All project documents live in [`project_management/`](project_management/) and include Mermaid diagrams that render on GitHub, GitLab and most Markdown viewers.

| Document | Contents |
| --- | --- |
| [Project management index](project_management/README.md) | Navigation and artifact summary |
| [SRS](project_management/SRS.md) | Scope, actors, functional and non-functional requirements, use cases, traceability |
| [System architecture](project_management/SYSTEM_ARCHITECTURE.md) | Components, request lifecycle, deployment, security, design decisions |
| [Database design](project_management/DATABASE_DESIGN.md) | ER diagram, table specifications, normalization, indexes, migrations |
| [API documentation](project_management/API_DOCUMENTATION.md) | Envelope, authentication, every endpoint, error catalogue, cURL examples |
| [Test plan](project_management/TEST_PLAN.md) | Strategy, 97-test inventory, coverage matrix, execution and exit criteria |
| [Risk management](project_management/RISK_MANAGEMENT.md) | Risk methodology, register, mitigations and monitoring |
| [Quality management](project_management/QUALITY_MANAGEMENT.md) | Quality objectives, standards, metrics, reviews and gates |
| [Project schedule](project_management/PROJECT_SCHEDULE.md) | 12-week plan, milestones, Gantt chart, critical path |
| [WBS](project_management/WBS.md) | Work breakdown structure and effort estimates |
| [Resource allocation](project_management/RESOURCE_ALLOCATION.md) | Team roles, allocation, tooling and budget |
| [RACI matrix](project_management/RACI_MATRIX.md) | Responsibility assignments per work package |
| [Jira setup guide](project_management/JIRA_SETUP_GUIDE.md) | Project configuration, workflow, CSV import, sprints, JQL |
| [Jira CSV pack](project_management/jira/) | Epics, stories, tasks and subtasks ready for import |

---

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `Can't connect to MySQL server` | MySQL container not running | `docker compose up -d mysql`, wait for healthy, retry |
| `Unknown database 'campushire'` | Database not created | The compose service creates it; otherwise `CREATE DATABASE campushire;` |
| `flask: command not found` | Virtualenv not activated | `source backend/.venv/bin/activate` |
| `Target database is not up to date` | Pending migration | `flask --app run:app db upgrade` |
| Frontend requests return 404 | Backend not on port 5001 | Start `python run.py`; confirm the Vite proxy target |
| `401 token_expired` | Token older than 8 hours | Sign in again |
| `403 forbidden` on a page | Role guard or API RBAC | Use an account with the required role |
| Resume upload rejected | File > 5 MB or wrong type | Use PDF/DOC/DOCX under the limit |
| Port 5001/5173 already in use | Another process | Stop it or change the port consistently in `run.py` and `vite.config.js` |
| Docker daemon unavailable | Desktop app not running | Start Docker Desktop or use the SQLite demo path |

---

## Security notes

- Passwords are hashed with Werkzeug's PBKDF2 implementation; plaintext passwords are never stored.
- Login responses are identical for unknown emails and wrong passwords to prevent account enumeration.
- JWT identity is resolved to an active user on every request; deactivated accounts are rejected.
- Role checks are enforced in the API layer through `@role_required` and per-resource ownership checks.
- Companies can only see students who applied to their own jobs, and only manage their own roles.
- Uploads are extension- and size-restricted; filenames are generated server-side.
- Demo credentials and seeded data are for evaluation only and must not be used in production.
- JWTs are stored in `localStorage` for simplicity. For a hardened deployment, prefer `HttpOnly` cookies with CSRF protection and short-lived refresh tokens.

---

## License

Created for academic evaluation as a SEPM mini project. You may reuse and adapt the code with attribution.
