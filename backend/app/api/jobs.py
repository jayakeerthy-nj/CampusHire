"""Job opportunity management and eligibility views."""
from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from sqlalchemy import or_

from ..constants import DEPARTMENTS, JOB_STATUSES, JOB_TYPES, WORK_MODES
from ..extensions import db
from ..models import Application, Company, EligibilityCriteria, JobOpportunity, Student
from ..services.eligibility import evaluate
from ..utils.auth import current_user, role_required
from ..utils.responses import ApiError, success
from ..utils.time import utcnow
from ..utils.validators import (
    boolean,
    integer,
    number,
    one_of,
    pagination,
    parse_datetime,
    string,
    string_list,
)

bp = Blueprint("jobs", __name__, url_prefix="/api/jobs")


def _job_or_404(job_id: int) -> JobOpportunity:
    job = db.session.get(JobOpportunity, job_id)
    if job is None:
        raise ApiError("Job not found.", 404, "not_found")
    return job


def _assert_can_manage(job: JobOpportunity, user):
    if user.role == "admin":
        return
    if user.role == "company" and job.company_id == user.company.id:
        return
    raise ApiError("You cannot manage this job posting.", 403, "forbidden")


def _apply_eligibility(job: JobOpportunity, raw):
    if raw is None:
        if job.eligibility is None:
            job.eligibility = EligibilityCriteria(
                min_cgpa=0, max_backlogs=10, allowed_branches=[]
            )
        return
    if not isinstance(raw, dict):
        raise ApiError("eligibility must be an object.", 422, "validation_error")

    criteria = job.eligibility or EligibilityCriteria()
    criteria.min_cgpa = number(
        raw,
        "min_cgpa",
        required="min_cgpa" in raw,
        default=float(criteria.min_cgpa or 0),
        minimum=0,
        maximum=10,
    )
    criteria.max_backlogs = integer(
        raw,
        "max_backlogs",
        required="max_backlogs" in raw,
        default=criteria.max_backlogs or 0,
        minimum=0,
        maximum=50,
    )
    branches = string_list(raw, "allowed_branches")
    if branches is not None:
        invalid = [b for b in branches if b not in DEPARTMENTS]
        if invalid:
            raise ApiError(
                f"Unknown branch(es): {', '.join(invalid)}.", 422, "validation_error"
            )
        criteria.allowed_branches = branches
    criteria.graduation_year = integer(
        raw, "graduation_year", default=criteria.graduation_year, minimum=2020, maximum=2035
    )
    criteria.requires_resume = boolean(
        raw, "requires_resume", default=criteria.requires_resume or False
    )
    if "additional_requirements" in raw:
        criteria.additional_requirements = string(
            raw, "additional_requirements", max_length=2000
        ) or None
    job.eligibility = criteria


def _apply_job_fields(job: JobOpportunity, data: dict, *, creating=False):
    if creating or "title" in data:
        job.title = string(data, "title", required=creating, max_length=160)
    if creating or "description" in data:
        job.description = string(data, "description", required=creating)
    if "responsibilities" in data:
        job.responsibilities = string_list(data, "responsibilities") or []
    if creating or "job_type" in data:
        job.job_type = one_of(data, "job_type", JOB_TYPES, default="Full-time")
    if creating or "work_mode" in data:
        job.work_mode = one_of(data, "work_mode", WORK_MODES, default="On-campus")
    if creating or "location" in data:
        job.location = string(data, "location", required=creating, max_length=120)
    if creating or "package_lpa" in data:
        job.package_lpa = number(
            data, "package_lpa", required=creating, minimum=0, maximum=200
        )
    if creating or "openings" in data:
        job.openings = integer(
            data, "openings", required="openings" in data, default=1, minimum=1, maximum=1000
        )
    if creating or "deadline" in data:
        job.deadline = parse_datetime(data, "deadline", required=creating or "deadline" in data)
    if "status" in data:
        job.status = one_of(data, "status", JOB_STATUSES, default="Open")
    if "eligibility" in data or creating:
        _apply_eligibility(job, data.get("eligibility"))


@bp.get("")
@jwt_required()
def list_jobs():
    user = current_user()
    page, per_page = pagination(request.args, default_per_page=100)
    query = JobOpportunity.query.join(Company)

    if user.role == "student":
        query = query.filter(JobOpportunity.status != "Draft")
        if request.args.get("status"):
            query = query.filter(JobOpportunity.status == request.args["status"])
    elif user.role == "company":
        query = query.filter(JobOpportunity.company_id == user.company.id)
    elif request.args.get("status"):
        query = query.filter(JobOpportunity.status == request.args["status"])

    if request.args.get("company_id"):
        company_id = integer(request.args, "company_id", required=True, minimum=1)
        query = query.filter(JobOpportunity.company_id == company_id)
    if request.args.get("job_type"):
        query = query.filter(JobOpportunity.job_type == request.args["job_type"])
    if request.args.get("work_mode"):
        query = query.filter(JobOpportunity.work_mode == request.args["work_mode"])

    search = request.args.get("q", "").strip()
    if search:
        like = f"%{search}%"
        query = query.filter(
            or_(
                JobOpportunity.title.ilike(like),
                JobOpportunity.location.ilike(like),
                Company.name.ilike(like),
            )
        )

    total = query.count()
    jobs = (
        query.order_by(
            (JobOpportunity.status == "Open").desc(),
            JobOpportunity.deadline.asc(),
        )
        .offset((page - 1) * per_page)
        .limit(per_page)
        .all()
    )

    include_stats = user.role in ("admin", "company")
    payload = []
    for job in jobs:
        item = job.to_dict(include_stats=include_stats)
        if user.role == "student":
            item["eligibility_result"] = evaluate(user.student, job)
            application = Application.query.filter_by(
                job_id=job.id, student_id=user.student.id
            ).first()
            item["my_application"] = (
                {"id": application.id, "status": application.status} if application else None
            )
        payload.append(item)

    return success(
        payload,
        meta={
            "page": page,
            "per_page": per_page,
            "total": total,
            "pages": (total + per_page - 1) // per_page,
        },
    )


@bp.get("/<int:job_id>")
@jwt_required()
def get_job(job_id):
    job = _job_or_404(job_id)
    user = current_user()
    if user.role == "student" and job.status == "Draft":
        raise ApiError("This job is not available.", 403, "forbidden")
    data = job.to_dict(include_stats=user.role in ("admin", "company"))
    if user.role == "student":
        data["eligibility_result"] = evaluate(user.student, job)
        application = Application.query.filter_by(
            job_id=job.id, student_id=user.student.id
        ).first()
        data["my_application"] = (
            {"id": application.id, "status": application.status} if application else None
        )
    return success(data)


@bp.post("")
@role_required("admin", "company")
def create_job():
    user = current_user()
    data = request.get_json(silent=True) or {}
    company_id = integer(data, "company_id", required=False)
    if user.role == "company":
        company_id = user.company.id
    if not company_id:
        raise ApiError("company_id is required.", 422, "validation_error")
    company = db.session.get(Company, company_id)
    if company is None:
        raise ApiError("Company not found.", 404, "not_found")

    job = JobOpportunity(company_id=company.id, created_by=user.id, status="Open")
    _apply_job_fields(job, data, creating=True)
    db.session.add(job)
    db.session.commit()
    return success(job.to_dict(include_stats=True), status=201)


@bp.put("/<int:job_id>")
@role_required("admin", "company")
def update_job(job_id):
    job = _job_or_404(job_id)
    user = current_user()
    _assert_can_manage(job, user)
    data = request.get_json(silent=True) or {}
    if user.role == "admin" and "company_id" in data:
        company_id = integer(data, "company_id", required=True)
        if not db.session.get(Company, company_id):
            raise ApiError("Company not found.", 404, "not_found")
        job.company_id = company_id
    _apply_job_fields(job, data)
    db.session.commit()
    return success(job.to_dict(include_stats=True))


@bp.delete("/<int:job_id>")
@role_required("admin", "company")
def delete_job(job_id):
    job = _job_or_404(job_id)
    _assert_can_manage(job, current_user())
    db.session.delete(job)
    db.session.commit()
    return success({"message": "Job posting deleted."})


@bp.get("/<int:job_id>/applicants")
@role_required("admin", "company")
def job_applicants(job_id):
    job = _job_or_404(job_id)
    user = current_user()
    if user.role == "company" and job.company_id != user.company.id:
        raise ApiError("You can only view applicants for your own jobs.", 403, "forbidden")

    query = Application.query.filter_by(job_id=job.id)
    if request.args.get("status"):
        query = query.filter(Application.status == request.args["status"])
    applications = query.order_by(Application.applied_at.desc()).all()
    return success(
        [application.to_dict(include_job=False) for application in applications]
    )


@bp.get("/<int:job_id>/eligible-students")
@role_required("admin", "company")
def eligible_students(job_id):
    job = _job_or_404(job_id)
    user = current_user()
    if user.role == "company" and job.company_id != user.company.id:
        raise ApiError("You can only review students for your own jobs.", 403, "forbidden")

    students = Student.query.order_by(Student.department).all()
    applied_ids = {
        row.student_id for row in Application.query.filter_by(job_id=job.id).all()
    }
    results = []
    for student in students:
        result = evaluate(student, job)
        results.append(
            {
                "student": student.to_dict(),
                "eligibility": result,
                "has_applied": student.id in applied_ids,
            }
        )
    eligible_count = sum(1 for item in results if item["eligibility"]["eligible"])
    return success(
        results,
        meta={
            "total": len(results),
            "eligible": eligible_count,
            "not_eligible": len(results) - eligible_count,
            "job": job.to_dict(include_stats=True),
        },
    )


@bp.get("/<int:job_id>/stats")
@role_required("admin", "company")
def job_stats(job_id):
    job = _job_or_404(job_id)
    user = current_user()
    if user.role == "company" and job.company_id != user.company.id:
        raise ApiError("You can only view stats for your own jobs.", 403, "forbidden")
    counts = {
        status: Application.query.filter_by(job_id=job.id, status=status).count()
        for status in ("Applied", "Under Review", "Shortlisted", "Interview", "Selected", "Rejected")
    }
    return success({"job": job.to_dict(include_stats=True), "by_status": counts})
