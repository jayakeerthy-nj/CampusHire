"""Domain constants shared by models, services and the API."""

ROLE_ADMIN = "admin"
ROLE_STUDENT = "student"
ROLE_COMPANY = "company"
ROLES = (ROLE_ADMIN, ROLE_STUDENT, ROLE_COMPANY)

APPLICATION_STATUSES = (
    "Applied",
    "Under Review",
    "Shortlisted",
    "Interview",
    "Selected",
    "Rejected",
)
ACTIVE_APPLICATION_STATUSES = APPLICATION_STATUSES[:-1]

JOB_STATUSES = ("Open", "Closed", "Draft")

JOB_TYPES = ("Full-time", "Internship")

WORK_MODES = ("On-campus", "Hybrid", "Remote")

RECRUITMENT_STATUSES = ("Actively Hiring", "Paused", "Completed")

DEPARTMENTS = (
    "Artificial Intelligence & Machine Learning",
    "Computer Science",
    "Information Technology",
    "Electronics & Communication",
    "Electrical Engineering",
    "Mechanical Engineering",
    "Civil Engineering",
)

GRADUATION_YEARS = (2025, 2026, 2027, 2028)

DEFAULT_DEPARTMENTS = DEPARTMENTS
