"""Application configuration loaded from environment variables."""
import os
from datetime import timedelta
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def _normalise_database_url(url: str) -> str:
    """Allow the common ``mysql://`` alias while forcing the PyMySQL driver."""
    if url.startswith("mysql://"):
        return url.replace("mysql://", "mysql+pymysql://", 1)
    return url


def _default_database_url() -> str:
    """Use bundled SQLite DB out of the box if present, otherwise MySQL default."""
    bundled_sqlite = BASE_DIR / "campushire.db"
    if bundled_sqlite.exists():
        return f"sqlite:///{bundled_sqlite.as_posix()}"
    return "mysql+pymysql://campushire:campushire_dev@127.0.0.1:3306/campushire?charset=utf8mb4"


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-change-me")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-jwt-secret-change-me")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=int(os.getenv("JWT_EXPIRES_HOURS", "8")))
    JWT_TOKEN_LOCATION = ["headers"]

    SQLALCHEMY_DATABASE_URI = _normalise_database_url(
        os.getenv("DATABASE_URL") or _default_database_url()
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {"pool_pre_ping": True, "pool_recycle": 280}

    CORS_ORIGINS = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if origin.strip()
    ]

    UPLOAD_FOLDER = str(BASE_DIR / os.getenv("UPLOAD_FOLDER", "uploads/resumes"))
    MAX_CONTENT_LENGTH = int(os.getenv("MAX_CONTENT_LENGTH_MB", "5")) * 1024 * 1024
    ALLOWED_RESUME_EXTENSIONS = {"pdf", "doc", "docx"}

    JSON_SORT_KEYS = False
    DEBUG = os.getenv("DEBUG", "false").lower() == "true"


class TestConfig(Config):
    TESTING = True
    JWT_SECRET_KEY = "test-only-jwt-secret-key-minimum-32-bytes!"
    SQLALCHEMY_DATABASE_URI = "sqlite://"
    SQLALCHEMY_ENGINE_OPTIONS = {}
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=1)
    UPLOAD_FOLDER = str(BASE_DIR / "tests" / "_uploads")
    WTF_CSRF_ENABLED = False
