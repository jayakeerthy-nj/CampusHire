"""Development entry point.

Run with:
    python run.py
"""
import os

from app import create_app

app = create_app()


def _bootstrap_dataset():
    """Populate an empty or legacy teammate database on dev server startup."""
    from app.seed import ensure_bmsit_dataset

    with app.app_context():
        try:
            summary = ensure_bmsit_dataset()
            if summary:
                app.logger.info(summary)
        except Exception:
            app.logger.exception("Dataset bootstrap skipped due to database error.")


if __name__ == "__main__":
    port = int(os.getenv("PORT", 5002))
    # Avoid running twice when Werkzeug's debug reloader spawns a child process.
    if not app.config.get("DEBUG") or os.environ.get("WERKZEUG_RUN_MAIN") == "true":
        _bootstrap_dataset()
    app.run(host="0.0.0.0", port=port, debug=app.config.get("DEBUG", False))
