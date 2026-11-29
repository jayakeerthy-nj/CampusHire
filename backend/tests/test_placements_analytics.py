"""Tests for placements, analytics, reports, public overview, and meta endpoints."""
from datetime import date, timedelta

from app.extensions import db
from app.models import Company, JobOpportunity, PlacementResult, Student, User
from app.utils.time import utcnow
from helpers import auth, create_job, create_user


def test_meta_returns_reference_lists(client):
    res = client.get("/api/meta")
    assert res.status_code == 200
    data = res.get_json()["data"]
    assert "Computer Science" in data["departments"]
    assert "Applied" in data["application_statuses"]
    assert "Full-time" in data["job_types"]
    assert "Open" in data["job_statuses"]


def test_public_overview_only_exposes_published_and_open(app, client, admin_headers):
    create_user(app, role="student", email="pub_stu@example.com")
    create_user(app, role="company", email="pub_co@example.com", full_name="PubCo")
    with app.app_context():
        stu_user = User.query.filter_by(email="pub_stu@example.com").first()
        co_user = User.query.filter_by(email="pub_co@example.com").first()
        student = Student.query.filter_by(user_id=stu_user.id).first()
        company = Company.query.filter_by(user_id=co_user.id).first()
        open_job = JobOpportunity(
            company_id=company.id,
            title="Open Role",
            description="Open description",
            responsibilities=[],
            job_type="Full-time",
            work_mode="Hybrid",
            location="Bengaluru",
            package_lpa=14.0,
            openings=2,
            deadline=utcnow() + timedelta(days=5),
            status="Open",
        )
        draft_job = JobOpportunity(
            company_id=company.id,
            title="Draft Role",
            description="Draft description",
            responsibilities=[],
            job_type="Full-time",
            work_mode="Remote",
            location="Remote",
            package_lpa=20.0,
            openings=1,
            deadline=utcnow() + timedelta(days=5),
            status="Draft",
        )
        db.session.add_all([open_job, draft_job])
        db.session.flush()
        pub_offer = PlacementResult(
            student_id=student.id,
            company_id=company.id,
            job_id=open_job.id,
            role_title="Open Role",
            package_lpa=14.0,
            location="Bengaluru",
            offer_date=date.today(),
            is_published=True,
        )
        unpub_offer = PlacementResult(
            student_id=student.id,
            company_id=company.id,
            job_id=draft_job.id,
            role_title="Secret Role",
            package_lpa=20.0,
            location="Remote",
            offer_date=date.today(),
            is_published=False,
        )
        db.session.add_all([pub_offer, unpub_offer])
        db.session.commit()

    res = client.get("/api/public/overview")
    assert res.status_code == 200
    data = res.get_json()["data"]
    assert data["stats"]["students_placed"] == 1
    assert data["stats"]["live_roles"] == 1
    assert [r["title"] for r in data["roles"]] == ["Open Role"]
    assert data["featured_offer"]["role_title"] == "Open Role"


def test_placement_crud_and_visibility(app, client, admin_headers, student_headers, company_headers, other_company_token):
    with app.app_context():
        student_id = Student.query.first().id

    job_id = create_job(app, company_email="hr@acme.com", title="Backend Dev", package_lpa=12.5)

    # Admin creates unpublished placement
    res = client.post(
        "/api/placements",
        headers=admin_headers,
        json={
            "student_id": student_id,
            "job_id": job_id,
            "is_published": False,
            "notes": "Pending verification",
        },
    )
    assert res.status_code == 201
    placement_id = res.get_json()["data"]["id"]
    assert res.get_json()["data"]["package_lpa"] == 12.5

    # Duplicate (student_id, job_id) rejected
    dup = client.post(
        "/api/placements",
        headers=admin_headers,
        json={"student_id": student_id, "job_id": job_id},
    )
    assert dup.status_code == 409
    assert dup.get_json()["error"]["code"] == "duplicate_placement"

    # Student cannot see unpublished placement in list or detail
    stu_list = client.get("/api/placements", headers=student_headers)
    assert stu_list.status_code == 200
    assert stu_list.get_json()["data"] == []

    stu_detail = client.get(f"/api/placements/{placement_id}", headers=student_headers)
    assert stu_detail.status_code == 403

    # Other company cannot view this company's placement
    other_detail = client.get(f"/api/placements/{placement_id}", headers=auth(other_company_token))
    assert other_detail.status_code == 403

    # Owning company can view it
    co_list = client.get("/api/placements", headers=company_headers)
    assert co_list.status_code == 200
    assert len(co_list.get_json()["data"]) == 1

    # Admin publishes and updates package
    upd = client.put(
        f"/api/placements/{placement_id}",
        headers=admin_headers,
        json={"is_published": True, "package_lpa": 15.0, "notes": "Verified"},
    )
    assert upd.status_code == 200
    assert upd.get_json()["data"]["is_published"] is True
    assert upd.get_json()["data"]["package_lpa"] == 15.0

    # Student can now see published placement
    stu_detail_after = client.get(f"/api/placements/{placement_id}", headers=student_headers)
    assert stu_detail_after.status_code == 200

    # Invalid year filter returns 422
    bad_filter = client.get("/api/placements?year=notanumber", headers=admin_headers)
    assert bad_filter.status_code == 422

    # Admin deletes placement
    dele = client.delete(f"/api/placements/{placement_id}", headers=admin_headers)
    assert dele.status_code == 200
    assert client.get(f"/api/placements/{placement_id}", headers=admin_headers).status_code == 404


def test_placement_zero_package_preserved(app, client, admin_headers):
    create_user(app, role="student", email="zero_stu@example.com")
    create_user(app, role="company", email="zero_co@example.com", full_name="ZeroCo")
    with app.app_context():
        student_id = Student.query.first().id
    job_id = create_job(app, company_email="zero_co@example.com", title="Paid Role", package_lpa=10.0)

    res = client.post(
        "/api/placements",
        headers=admin_headers,
        json={"student_id": student_id, "job_id": job_id, "package_lpa": 0},
    )
    assert res.status_code == 201
    assert res.get_json()["data"]["package_lpa"] == 0.0


def test_analytics_and_reports_endpoints(app, client, admin_headers, student_headers, company_headers):
    with app.app_context():
        student_id = Student.query.first().id
        company_id = Company.query.filter_by(name="Acme Corp").first().id

    job_id = create_job(app, company_email="hr@acme.com", title="ML Engineer", package_lpa=22.0)

    # Create one published and one unpublished placement
    client.post(
        "/api/placements",
        headers=admin_headers,
        json={
            "student_id": student_id,
            "job_id": job_id,
            "package_lpa": 22.0,
            "offer_date": date.today().isoformat(),
            "is_published": True,
        },
    )
    client.post(
        "/api/placements",
        headers=admin_headers,
        json={
            "student_id": student_id,
            "company_id": company_id,
            "role_title": "Draft Offer",
            "package_lpa": 5.0,
            "offer_date": date.today().isoformat(),
            "is_published": False,
        },
    )

    admin_res = client.get("/api/analytics/admin", headers=admin_headers)
    assert admin_res.status_code == 200
    admin_data = admin_res.get_json()["data"]
    assert admin_data["stats"]["total_offers"] == 1
    assert admin_data["stats"]["average_package"] == 22.0
    assert admin_data["stats"]["highest_package"] == 22.0

    stu_res = client.get("/api/analytics/student", headers=student_headers)
    assert stu_res.status_code == 200
    stu_data = stu_res.get_json()["data"]
    assert stu_data["placement"]["role_title"] == "ML Engineer"
    assert "profile_completion" in stu_data

    co_res = client.get("/api/analytics/company", headers=company_headers)
    assert co_res.status_code == 200
    co_data = co_res.get_json()["data"]
    assert co_data["stats"]["offers"] == 1
    assert co_data["stats"]["average_package"] == 22.0

    rep_res = client.get("/api/analytics/reports", headers=admin_headers)
    assert rep_res.status_code == 200
    rep_data = rep_res.get_json()["data"]
    bands = {b["band"]: b["count"] for b in rep_data["package_bands"]}
    assert bands["20+ LPA"] == 1

    bad_rep = client.get("/api/analytics/reports?year=invalid", headers=admin_headers)
    assert bad_rep.status_code == 422
