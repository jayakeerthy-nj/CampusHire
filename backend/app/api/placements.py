"""Placement results and offer records."""
from datetime import date

from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from sqlalchemy import extract

from ..extensions import db
from ..models import Company, JobOpportunity, PlacementResult, Student
from ..utils.auth import current_user, role_required
from ..utils.responses import ApiError, success
from ..utils.validators import (
    boolean,
    integer,
    number,
    pagination,
    parse_date,
    string,
)

bp = Blueprint("placements", __name__, url_prefix="/api/placements")


def _placement_or_404(placement_id: int) -> PlacementResult:
    placement = db.session.get(PlacementResult, placement_id)
    if placement is None:
        raise ApiError("Placement record not found.", 404, "not_found")
    return placement


@bp.get("")
@jwt_required()
def list_placements():
    user = current_user()
    page, per_page = pagination(request.args)
    query = PlacementResult.query

    if user.role == "student":
        query = query.filter(PlacementResult.is_published.is_(True))
    elif user.role == "company":
        query = query.filter(PlacementResult.company_id == user.company.id)

    if request.args.get("company_id"):
        company_id = integer(request.args, "company_id", required=True, minimum=1)
        query = query.filter(PlacementResult.company_id == company_id)
    if request.args.get("department"):
        query = query.join(Student).filter(Student.department == request.args["department"])
    if request.args.get("year"):
        try:
            year = int(request.args["year"])
        except ValueError:
            raise ApiError("year must be an integer.", 422, "validation_error")
        query = query.filter(extract("year", PlacementResult.offer_date) == year)

    total = query.count()
    placements = (
        query.order_by(PlacementResult.offer_date.desc(), PlacementResult.id.desc())
        .offset((page - 1) * per_page)
        .limit(per_page)
        .all()
    )
    return success(
        [placement.to_dict() for placement in placements],
        meta={
            "page": page,
            "per_page": per_page,
            "total": total,
            "pages": (total + per_page - 1) // per_page,
        },
    )


@bp.get("/<int:placement_id>")
@jwt_required()
def get_placement(placement_id):
    placement = _placement_or_404(placement_id)
    user = current_user()
    if user.role == "student" and not placement.is_published:
        raise ApiError("This result has not been published yet.", 403, "forbidden")
    if user.role == "company" and placement.company_id != user.company.id:
        raise ApiError("You cannot view this placement record.", 403, "forbidden")
    return success(placement.to_dict())


@bp.post("")
@role_required("admin")
def create_placement():
    data = request.get_json(silent=True) or {}
    student_id = integer(data, "student_id", required=True)
    job_id = integer(data, "job_id", required=False)

    student = db.session.get(Student, student_id)
    if student is None:
        raise ApiError("Student not found.", 404, "not_found")

    job = None
    if job_id:
        job = db.session.get(JobOpportunity, job_id)
        if job is None:
            raise ApiError("Job not found.", 404, "not_found")
        duplicate = PlacementResult.query.filter_by(
            student_id=student.id, job_id=job.id
        ).first()
        if duplicate:
            raise ApiError(
                "A placement record already exists for this student and job.",
                409,
                "duplicate_placement",
            )

    company_id = integer(data, "company_id", required=not bool(job))
    if job:
        company_id = job.company_id
    company = db.session.get(Company, company_id)
    if company is None:
        raise ApiError("Company not found.", 404, "not_found")

    package_lpa = number(
        data,
        "package_lpa",
        required=False,
        minimum=0,
        maximum=200,
    )
    placement = PlacementResult(
        student_id=student.id,
        company_id=company.id,
        job_id=job.id if job else None,
        role_title=string(data, "role_title", required=not bool(job), max_length=160)
        or (job.title if job else None),
        package_lpa=package_lpa
        if package_lpa is not None
        else (float(job.package_lpa) if job else 0),
        location=string(data, "location", max_length=120)
        or (job.location if job else None),
        offer_date=parse_date(data, "offer_date") or date.today(),
        is_published=boolean(data, "is_published", default=True),
        notes=string(data, "notes", max_length=500),
    )
    db.session.add(placement)
    db.session.commit()
    return success(placement.to_dict(), status=201)


@bp.put("/<int:placement_id>")
@role_required("admin")
def update_placement(placement_id):
    placement = _placement_or_404(placement_id)
    data = request.get_json(silent=True) or {}
    if "role_title" in data:
        placement.role_title = string(data, "role_title", required=True, max_length=160)
    if "package_lpa" in data:
        placement.package_lpa = number(
            data, "package_lpa", required=True, minimum=0, maximum=200
        )
    if "location" in data:
        placement.location = string(data, "location", max_length=120)
    if "offer_date" in data:
        placement.offer_date = parse_date(data, "offer_date", required=True)
    if "is_published" in data:
        placement.is_published = boolean(data, "is_published")
    if "notes" in data:
        placement.notes = string(data, "notes", max_length=500)
    if "company_id" in data:
        company_id = integer(data, "company_id", required=True)
        if not db.session.get(Company, company_id):
            raise ApiError("Company not found.", 404, "not_found")
        placement.company_id = company_id
    db.session.commit()
    return success(placement.to_dict())


@bp.delete("/<int:placement_id>")
@role_required("admin")
def delete_placement(placement_id):
    placement = _placement_or_404(placement_id)
    db.session.delete(placement)
    db.session.commit()
    return success({"message": "Placement record deleted."})
