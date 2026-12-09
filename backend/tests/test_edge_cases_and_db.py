"""Edge-case tests for eligibility API, auth, uploads, and DB/seed consistency."""
import io
from datetime import timedelta

from flask_jwt_extended import create_access_token

from app.models import Application, Company, JobOpportunity, PlacementResult, Student, User
from app.seed import seed_data
from helpers import auth, create_job


def test_eligibility_endpoints_flow(app, client, admin_headers, student_headers, company_headers, other_company_token):
    with app.app_context():
        student_id = Student.query.first().id

    open_job_id = create_job(app, company_email="hr@acme.com", title="Open SWE")
    draft_job_id = create_job(app, company_email="hr@acme.com", title="Draft SWE", status="Draft")

    # /api/eligibility/me
    missing = client.get("/api/eligibility/me", headers=student_headers)
    assert missing.status_code == 422

    non_int = client.get("/api/eligibility/me?job_id=abc", headers=student_headers)
    assert non_int.status_code == 422

    ok_me = client.get(f"/api/eligibility/me?job_id={open_job_id}", headers=student_headers)
    assert ok_me.status_code == 200
    assert ok_me.get_json()["data"]["eligible"] is True

    # /api/eligibility/check
    check_one = client.post(
        "/api/eligibility/check",
        headers=company_headers,
        json={"job_id": open_job_id, "student_id": student_id},
    )
    assert check_one.status_code == 200
    assert check_one.get_json()["data"]["eligibility"]["eligible"] is True

    check_other_co = client.post(
        "/api/eligibility/check",
        headers=auth(other_company_token),
        json={"job_id": open_job_id, "student_id": student_id},
    )
    assert check_other_co.status_code == 403

    # /api/eligibility/job/<id>
    job_elig_admin = client.get(f"/api/eligibility/job/{open_job_id}", headers=admin_headers)
    assert job_elig_admin.status_code == 200
    assert job_elig_admin.get_json()["meta"]["total"] == 1

    # Draft job should not be accessible to students via /api/jobs/<id> or /api/eligibility/job/<id>
    draft_job_res = client.get(f"/api/jobs/{draft_job_id}", headers=student_headers)
    assert draft_job_res.status_code == 403

    draft_elig_res = client.get(f"/api/eligibility/job/{draft_job_id}", headers=student_headers)
    assert draft_elig_res.status_code == 403

    draft_me_res = client.get(f"/api/eligibility/me?job_id={draft_job_id}", headers=student_headers)
    assert draft_me_res.status_code == 403


def test_expired_jwt_and_auth_me_update(app, client, student_headers):
    res = client.put(
        "/api/auth/me",
        headers=student_headers,
        json={"full_name": "Updated Asha", "phone": "+91 9876543210"},
    )
    assert res.status_code == 200
    assert res.get_json()["data"]["full_name"] == "Updated Asha"

    with app.app_context():
        user = User.query.filter_by(email="student@example.com").first()
        expired = create_access_token(
            identity=str(user.id),
            additional_claims={"role": user.role},
            expires_delta=timedelta(seconds=-10),
        )

    exp_res = client.get("/api/auth/me", headers=auth(expired))
    assert exp_res.status_code == 401
    assert exp_res.get_json()["error"]["code"] == "token_expired"


def test_resume_upload_exceeding_max_size_returns_413(client, student_headers):
    oversized = io.BytesIO(b"%PDF-1.4 " + b"0" * (6 * 1024 * 1024))
    res = client.post(
        "/api/students/me/resume",
        headers=student_headers,
        data={"file": (oversized, "huge.pdf")},
        content_type="multipart/form-data",
    )
    assert res.status_code == 413
    assert res.get_json()["error"]["code"] == "file_too_large"


def test_seed_data_consistency(app):
    from app.seed import APPLICATIONS, COMPANIES, JOBS, PLACEMENTS, STUDENTS, ensure_bmsit_dataset

    with app.app_context():
        summary = seed_data()
        assert isinstance(summary, str)
        assert Student.query.count() == len(STUDENTS) == 56
        assert Company.query.count() == len(COMPANIES) == 4
        assert JobOpportunity.query.count() == len(JOBS) == 11
        assert Application.query.count() == len(APPLICATIONS)
        assert PlacementResult.query.count() == len(PLACEMENTS)
        assert User.query.filter_by(role="admin").count() == 1
        # Calling ensure_bmsit_dataset on an already-seeded BMSIT DB is a no-op
        assert ensure_bmsit_dataset() is None


def test_legacy_dataset_auto_upgrades_to_bmsit(app):
    from app.extensions import db
    from app.seed import ensure_bmsit_dataset

    with app.app_context():
        legacy_user = User(
            email="talent@technova.com",
            role="company",
            full_name="Priya Raman",
        )
        legacy_user.set_password("Company@123")
        db.session.add(legacy_user)
        db.session.flush()
        db.session.add(
            Company(
                user_id=legacy_user.id,
                name="Technova Systems",
                industry="Software Product",
                contact_name="Priya Raman",
                contact_email="talent@technova.com",
            )
        )
        db.session.commit()

        summary = ensure_bmsit_dataset()
        assert summary is not None
        assert Student.query.count() == 56
        assert Company.query.filter_by(name="Technova Systems").first() is None
        assert {c.name for c in Company.query.all()} == {
            "MacroHard",
            "Zintel",
            "Yadav Infotech",
            "New Udupi Group Of Hotels",
        }


def test_job_non_nullable_empty_fields_return_422_not_500(app, client, company_headers, job_id):
    for bad_payload in (
        {"openings": ""},
        {"openings": None},
        {"deadline": ""},
        {"eligibility": {"min_cgpa": ""}},
        {"eligibility": {"max_backlogs": None}},
    ):
        res = client.put(f"/api/jobs/{job_id}", json=bad_payload, headers=company_headers)
        assert res.status_code == 422, f"Expected 422 for {bad_payload}, got {res.status_code}"
        assert res.get_json()["error"]["code"] == "validation_error"


def test_student_resume_upload_and_download_flow(client, student_headers, admin_headers):
    me = client.get("/api/students/me", headers=student_headers).get_json()["data"]
    assert me["has_resume"] is False

    pdf_bytes = b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF"
    upload = client.post(
        "/api/students/me/resume",
        headers=student_headers,
        data={"resume": (io.BytesIO(pdf_bytes), "my_resume.pdf")},
        content_type="multipart/form-data",
    )
    assert upload.status_code == 201
    assert upload.get_json()["data"]["has_resume"] is True

    download = client.get(f"/api/students/{me['id']}/resume", headers=student_headers)
    assert download.status_code == 200
    assert download.data == pdf_bytes

    admin_dl = client.get(f"/api/students/{me['id']}/resume", headers=admin_headers)
    assert admin_dl.status_code == 200
    assert admin_dl.data == pdf_bytes
