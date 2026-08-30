"""003_clauses_and_procurement_facts

Revision ID: 003
Revises: 002
Create Date: 2026-08-29 17:52:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '003'
down_revision: Union[str, None] = '002'
branch_labels: Union[Sequence[str], None] = None
depends_on: Union[Sequence[str], None] = None


def upgrade() -> None:
    # 1. Create clauses table
    op.create_table(
        'clauses',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('proposal_id', sa.Uuid(), nullable=False),
        sa.Column('document_page_id', sa.Uuid(), nullable=False),
        sa.Column('category', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('raw_text', sa.Text(), nullable=False),
        sa.Column('normalized_text', sa.Text(), nullable=False),
        sa.Column('confidence', sa.Float(), nullable=False),
        sa.Column('extraction_method', sa.String(length=64), nullable=False),
        sa.Column('evidence_reference', sa.JSON(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['document_page_id'], ['document_pages.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['proposal_id'], ['proposals.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(op.f('ix_clauses_category'), 'clauses', ['category'], unique=False)
    op.create_index(op.f('ix_clauses_document_page_id'), 'clauses', ['document_page_id'], unique=False)
    op.create_index(op.f('ix_clauses_proposal_id'), 'clauses', ['proposal_id'], unique=False)

    # 2. Create procurement_facts table
    op.create_table(
        'procurement_facts',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('proposal_id', sa.Uuid(), nullable=False),
        sa.Column('clause_id', sa.Uuid(), nullable=False),
        sa.Column('document_page_id', sa.Uuid(), nullable=False),
        sa.Column('fact_type', sa.String(length=64), nullable=False),
        sa.Column('normalized_value', sa.JSON(), nullable=False),
        sa.Column('raw_value', sa.Text(), nullable=False),
        sa.Column('unit', sa.String(length=32), nullable=True),
        sa.Column('currency', sa.String(length=16), nullable=True),
        sa.Column('confidence', sa.Float(), nullable=False),
        sa.Column('rule_id', sa.String(length=64), nullable=False),
        sa.Column('evidence_reference', sa.JSON(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['clause_id'], ['clauses.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['document_page_id'], ['document_pages.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['proposal_id'], ['proposals.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(op.f('ix_procurement_facts_clause_id'), 'procurement_facts', ['clause_id'], unique=False)
    op.create_index(op.f('ix_procurement_facts_document_page_id'), 'procurement_facts', ['document_page_id'], unique=False)
    op.create_index(op.f('ix_procurement_facts_fact_type'), 'procurement_facts', ['fact_type'], unique=False)
    op.create_index(op.f('ix_procurement_facts_proposal_id'), 'procurement_facts', ['proposal_id'], unique=False)
    op.create_index(op.f('ix_procurement_facts_rule_id'), 'procurement_facts', ['rule_id'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_procurement_facts_rule_id'), table_name='procurement_facts')
    op.drop_index(op.f('ix_procurement_facts_proposal_id'), table_name='procurement_facts')
    op.drop_index(op.f('ix_procurement_facts_fact_type'), table_name='procurement_facts')
    op.drop_index(op.f('ix_procurement_facts_document_page_id'), table_name='procurement_facts')
    op.drop_index(op.f('ix_procurement_facts_clause_id'), table_name='procurement_facts')
    op.drop_table('procurement_facts')

    op.drop_index(op.f('ix_clauses_proposal_id'), table_name='clauses')
    op.drop_index(op.f('ix_clauses_document_page_id'), table_name='clauses')
    op.drop_index(op.f('ix_clauses_category'), table_name='clauses')
    op.drop_table('clauses')
