"""Public, unauthenticated overview used by the marketing landing page.

Everything returned here is derived from stored records so the landing page never
shows invented numbers. Only published placements and open jobs are exposed.
"""
from flask import Blueprint
from sqlalchemy import func

from ..constants import JOB_TYPES, WORK_MODES
from ..extensions import db
from ..models import Application, JobOpportunity, PlacementResult, Student
from ..utils.responses import success
from ..utils.time import utcnow

bp = Blueprint("public", __name__, url_prefix="/api/public")

ROLE_LIMIT = 12


def _lpa(value) -> str:
    number = float(value or 0)
    return f"{number:.1f}".rstrip("0").rstrip(".")


@bp.get("/overview")
def overview():
    live_roles = JobOpportunity.query.filter(
        JobOpportunity.status == "Open",
        JobOpportunity.deadline >= utcnow(),
    )

    placed = (
        db.session.query(func.count(PlacementResult.id))
        .filter(PlacementResult.is_published.is_(True))
        .scalar()
    )
    offers_signed = (
        db.session.query(func.count(Application.id))
        .filter(Application.status == "Selected")
        .scalar()
    )

    roles = (
        live_roles.order_by(JobOpportunity.deadline.asc())
        .limit(ROLE_LIMIT)
        .all()
    )

    featured = (
        PlacementResult.query.filter(PlacementResult.is_published.is_(True))
        .order_by(PlacementResult.offer_date.desc())
        .first()
    )

    return success(
        {
            "stats": {
                "students_placed": int(placed or 0),
                "offers_signed": int(offers_signed or 0),
                "live_roles": int(live_roles.count() or 0),
                "applications": int(Application.query.count() or 0),
                "students": int(Student.query.count() or 0),
                "companies": int(
                    db.session.query(func.count(func.distinct(PlacementResult.company_id)))
                    .filter(PlacementResult.is_published.is_(True))
                    .scalar()
                    or 0
                ),
            },
            "roles": [
                {
                    "id": job.id,
                    "title": job.title,
                    "company": job.company.name if job.company else None,
                    "industry": job.company.industry if job.company else None,
                    "location": job.location,
                    "job_type": job.job_type,
                    "work_mode": job.work_mode,
                    "package_lpa": _lpa(job.package_lpa),
                    "openings": job.openings,
                    "description": job.description,
                    "min_cgpa": float(job.eligibility.min_cgpa) if job.eligibility else 0,
                    "max_backlogs": int(job.eligibility.max_backlogs) if job.eligibility else 0,
                    "allowed_branches": (job.eligibility.allowed_branches or [])
                    if job.eligibility
                    else [],
                    "deadline": job.deadline.date().isoformat(),
                    "posted_at": job.created_at.date().isoformat(),
                }
                for job in roles
            ],
            "featured_offer": (
                {
                    "student_name": featured.student.user.full_name
                    if featured.student and featured.student.user
                    else None,
                    "department": featured.student.department if featured.student else None,
                    "role_title": featured.role_title,
                    "company": featured.company.name if featured.company else None,
                    "package_lpa": _lpa(featured.package_lpa),
                    "location": featured.location,
                    "offer_date": featured.offer_date.isoformat()
                    if featured.offer_date
                    else None,
                }
                if featured
                else None
            ),
            "filters": {
                "job_types": list(JOB_TYPES),
                "work_modes": list(WORK_MODES),
            },
        }
    )
