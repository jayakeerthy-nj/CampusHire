# Regression Test Report — CampusHire

| Field | Value |
| --- | --- |
| Branch | `qa/campushire-full-qa` |
| Regression Date | 2026-11-29 |
| Scope | Full backend `pytest` suite + coverage, ESLint (`npm run lint`), Vite frontend production build (`npm run build`) |

---

## 1. Fixes Verified
1. **DEF-003 (P1):** Student access to `Draft` jobs blocked (`403 forbidden`) in `backend/app/api/jobs.py` and `backend/app/api/eligibility.py`.
2. **DEF-002 (P2):** `job_id` query parameter validated as positive integer (`422`) in `backend/app/api/eligibility.py`.
3. **DEF-001 (P2):** Explicit `package_lpa: 0` preserved in `backend/app/api/placements.py`.
4. **DEF-004 (P2):** ESLint 8 + `.eslintrc.cjs` configured and 42 frontend lint errors resolved (`npm run lint` exits 0).
5. **DEF-005 (P3):** Port reference aligned to `5002` in `frontend/.env.example`.
6. **PyJWT Warning:** `TestConfig.JWT_SECRET_KEY` set to a 42-byte test-only secret in `backend/app/config.py`, eliminating all `InsecureKeyLengthWarning` warnings.

## 2. Baseline vs. Final Results

| Check | Baseline (Phase B) | Final Regression (Remediation) | Delta |
| --- | --- | --- | --- |
| Backend `pytest` total | 104 | 113 | +9 new tests |
| Backend `pytest` passed | 104 | 113 | +9 |
| Backend `pytest` failed | 0 | 0 | 0 |
| Backend `pytest` warnings | 143 | 0 | -143 (all resolved) |
| Backend statement coverage | 76% | 86% | +10% |
| Frontend `npm run lint` | FAIL (missing `eslint`) | PASS (0 errors, 5 warnings) | Fixed (`DEF-004`) |
| Frontend `npm run build` | PASS (10.47s) | PASS (verified after lint fixes) | No regression |

## 3. Exact Regression Commands & Outputs
- **Backend:** `cd backend; .\.venv\Scripts\python.exe -m pytest -v --cov=app --cov-report=term-missing` -> **113 passed in 63.48s** (0 failed, 0 skipped, 0 warnings, 86% coverage).
- **Frontend Lint:** `cd frontend; npm run lint` -> **0 errors, 5 warnings** (`exit code 0`).
- **Frontend Build:** `cd frontend; npm run build` -> **exit code 0** (`dist/` generated; 2 chunk-size warnings > 500 kB).

## 4. Remaining Regression Risks
- **MySQL 8.4 Dialect:** Automated tests ran on SQLite (`TestConfig`); live MySQL execution was `BLOCKED` due to missing Docker CLI.
- **Browser UI / E2E:** Live browser verification (`UI-01`–`UI-14`) remains `NOT RUN` without captured browser evidence.
