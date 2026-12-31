from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine

AUDIT_COLUMNS = {"sequence": "INTEGER", "previous_hash": "VARCHAR(64)", "entry_hash": "VARCHAR(64)"}


def add_missing_columns(engine: Engine) -> None:
    """Adds the audit chain columns to databases created by an earlier version."""
    existing = {c["name"] for c in inspect(engine).get_columns("audit_events")}
    with engine.begin() as connection:
        for name, kind in AUDIT_COLUMNS.items():
            if name not in existing:
                connection.execute(text(f"ALTER TABLE audit_events ADD COLUMN {name} {kind}"))
