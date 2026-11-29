# Defect Log — CampusHire

| Defect ID | Title | Severity | Priority | Status |
| --- | --- | --- | --- | --- |
| DEF-003 | Students can inspect `Draft` jobs via detail and eligibility endpoints | High | P1 | **Fixed & Verified** |
| DEF-002 | `GET /api/eligibility/me` does not validate `job_id` as an integer | Medium | P2 | **Fixed & Verified** |
| DEF-001 | `POST /api/placements` overwrites explicit `package_lpa: 0` with job package | Medium | P2 | **Fixed & Verified** |
| DEF-004 | `npm run lint` fails due to missing `eslint` dependency and config | Medium | P2 | **Fixed & Verified** |
| DEF-005 | Port `5001` vs `5002` mismatch and documentation drift | Low | P3 | **Partially Fixed** (`frontend/.env.example` updated; `README.md` drift logged) |

---

## DEF-003 — Students can inspect `Draft` jobs via detail and eligibility endpoints
- **Module:** Jobs & Eligibility RBAC (`backend/app/api/jobs.py`, `backend/app/api/eligibility.py`)
- **Severity / Priority:** High / P1
- **Description:** While `GET /api/jobs` filters out `Draft` jobs for students, `GET /api/jobs/<job_id>`, `GET /api/eligibility/job/<job_id>`, and `GET /api/eligibility/me?job_id=<job_id>` allowed students to retrieve draft job details and eligibility.
- **Steps to Reproduce:**
  1. Company creates a job with `status="Draft"`.
  2. Authenticated student sends `GET /api/jobs/<draft_job_id>` or `GET /api/eligibility/job/<draft_job_id>`.
- **Expected Result:** `403 forbidden`.
- **Actual Result (Before Fix):** `200 OK` returned draft job details and eligibility.
- **Resolution:** Added `if user.role == "student" and job.status == "Draft": raise ApiError("This job is not available.", 403, "forbidden")` in `get_job`, `job_eligibility`, and `my_eligibility`.
- **Retest Result:** `PASS` — verified in `tests/test_edge_cases_and_db.py::test_eligibility_endpoints_flow` (`pytest` 113 passed).

---

## DEF-002 — `GET /api/eligibility/me` does not validate `job_id` as an integer
- **Module:** Eligibility API (`backend/app/api/eligibility.py`)
- **Severity / Priority:** Medium / P2
- **Description:** `my_eligibility()` passed the raw `request.args.get("job_id")` string directly to `db.session.get(JobOpportunity, job_id)` without integer validation.
- **Steps to Reproduce:**
  1. Authenticated student sends `GET /api/eligibility/me?job_id=abc`.
- **Expected Result:** `422 validation_error`.
- **Actual Result (Before Fix):** `404 not_found` on SQLite (and potential `500` DataError on strict MySQL).
- **Resolution:** Replaced manual check with `job_id = integer(request.args, "job_id", required=True, minimum=1)`.
- **Retest Result:** `PASS` — verified in `tests/test_edge_cases_and_db.py::test_eligibility_endpoints_flow`.

---

## DEF-001 — `POST /api/placements` overwrites explicit `package_lpa: 0` with job package
- **Module:** Placements API (`backend/app/api/placements.py`)
- **Severity / Priority:** Medium / P2
- **Description:** Creating a placement with `package_lpa: 0` linked to a `job_id` with a non-zero package used `number(...) or float(job.package_lpa)`, which treated `0.0` as falsy and overwrote it.
- **Steps to Reproduce:**
  1. Admin sends `POST /api/placements` with `student_id`, `job_id` (10.0 LPA), and `package_lpa: 0`.
- **Expected Result:** `package_lpa` is persisted as `0.0`.
- **Actual Result (Before Fix):** `package_lpa` was persisted as `10.0`.
- **Resolution:** Extracted `package_lpa` variable and checked `if package_lpa is not None` before falling back to `job.package_lpa`.
- **Retest Result:** `PASS` — verified in `tests/test_placements_analytics.py::test_placement_zero_package_preserved`.

---

## DEF-004 — `npm run lint` fails due to missing `eslint` dependency and config
- **Module:** Frontend Tooling & Code Quality (`frontend/package.json`, `frontend/.eslintrc.cjs`, `frontend/src/`)
- **Severity / Priority:** Medium / P2
- **Status:** **Fixed & Verified**
- **Steps to Reproduce:** Run `npm ci` then `npm run lint` in `frontend/`.
- **Expected Result:** ESLint runs against `src/` with 0 errors.
- **Actual Result (Before Fix):** Exit code 1: `'eslint' is not recognized as an internal or external command`.
- **Resolution:** Added compatible ESLint 8 devDependencies (`eslint@^8.57.1`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`), created `frontend/.eslintrc.cjs` (with `@react-three/fiber` prop override scoped only to `HeroScene.jsx`), and fixed 42 surfaced lint errors (including `useDemo` -> `handleDemoLogin` React Hook rule violation in `Login.jsx`, unused imports/vars, and unescaped JSX entities).
- **Retest Result:** `PASS` — `npm run lint` exits 0 with **0 errors, 5 warnings** (`react-refresh/only-export-components`).

---

## DEF-005 — Port `5001` vs `5002` mismatch and documentation drift
- **Module:** Configuration & Documentation (`frontend/.env.example`, `README.md`)
- **Severity / Priority:** Low / P3
- **Description:** `backend/run.py`, `backend/.env.example`, and `frontend/vite.config.js` use port `5002`, while `frontend/.env.example` and `README.md` referenced `5001`. `README.md` also references a missing root `.env.example`, `react-router` 6.28 (actual `7.18.7`), 97 tests (actual 104 baseline), and omits `/`, `/resume`, and `/api/public/overview`.
- **Resolution:** Updated `frontend/.env.example` comment from `5001` to `5002`; remaining `README.md` drift documented for maintainer update.

