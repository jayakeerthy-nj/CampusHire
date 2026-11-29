"""Eligibility checking endpoints for students and administrators."""
from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from ..extensions import db
from ..models import JobOpportunity, Student
from ..services.eligibility import evaluate
from ..utils.auth import current_user, role_required
from ..utils.responses import ApiError, success
from ..utils.validators import integer

bp = Blueprint("eligibility", __name__, url_prefix="/api/eligibility")


@bp.get("/me")
@role_required("student")
def my_eligibility():
    user = current_user()
    job_id = integer(request.args, "job_id", required=True, minimum=1)
    job = db.session.get(JobOpportunity, job_id)
    if job is None:
        raise ApiError("Job not found.", 404, "not_found")
    if job.status == "Draft":
        raise ApiError("This job is not available.", 403, "forbidden")
    result = evaluate(user.student, job)
    return success({**result, "job": job.to_dict(include_company=True, include_stats=False)})


@bp.post("/check")
@role_required("admin", "company")
def check_student():
    user = current_user()
    data = request.get_json(silent=True) or {}
    job_id = integer(data, "job_id", required=True)
    student_id = integer(data, "student_id", required=False)

    job = db.session.get(JobOpportunity, job_id)
    if job is None:
        raise ApiError("Job not found.", 404, "not_found")
    if user.role == "company" and job.company_id != user.company.id:
        raise ApiError("You can only check eligibility for your own jobs.", 403, "forbidden")

    if student_id:
        student = db.session.get(Student, student_id)
        if student is None:
            raise ApiError("Student not found.", 404, "not_found")
        return success(
            {"student": student.to_dict(), "eligibility": evaluate(student, job)}
        )

    students = Student.query.order_by(Student.department).all()
    return success(
        [
            {"student": student.to_dict(), "eligibility": evaluate(student, job)}
            for student in students
        ]
    )


@bp.get("/job/<int:job_id>")
@jwt_required()
def job_eligibility(job_id):
    job = db.session.get(JobOpportunity, job_id)
    if job is None:
        raise ApiError("Job not found.", 404, "not_found")
    user = current_user()
    if user.role == "student":
        if job.status == "Draft":
            raise ApiError("This job is not available.", 403, "forbidden")
        return success(evaluate(user.student, job))
    if user.role == "company" and job.company_id != user.company.id:
        raise ApiError("You cannot view eligibility for this job.", 403, "forbidden")
    students = Student.query.all()
    results = [
        {"student": student.to_dict(), "eligibility": evaluate(student, job)}
        for student in students
    ]
    return success(
        results,
        meta={
            "eligible": sum(1 for row in results if row["eligibility"]["eligible"]),
            "total": len(results),
        },
    )
