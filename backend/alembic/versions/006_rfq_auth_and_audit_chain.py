"""RFQs, signed quotations, purchase orders, users, scoring settings and audit hash chain

Revision ID: 006
Revises: 005
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

from app.db.base import Base

revision: str = '006'
down_revision: Union[str, None] = '005'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

NEW_TABLES = ["users", "scoring_settings", "rfqs", "rfq_suppliers", "quotations", "purchase_orders", "proposal_files"]


def upgrade() -> None:
    tables = [Base.metadata.tables[name] for name in NEW_TABLES]
    Base.metadata.create_all(bind=op.get_bind(), tables=tables)

    columns = {c["name"] for c in sa.inspect(op.get_bind()).get_columns("audit_events")}
    if "sequence" not in columns:
        op.add_column("audit_events", sa.Column("sequence", sa.Integer(), nullable=True))
        op.add_column("audit_events", sa.Column("previous_hash", sa.String(64), nullable=True))
        op.add_column("audit_events", sa.Column("entry_hash", sa.String(64), nullable=True))


def downgrade() -> None:
    for column in ("entry_hash", "previous_hash", "sequence"):
        op.drop_column("audit_events", column)
    for name in reversed(NEW_TABLES):
        op.drop_table(name)
