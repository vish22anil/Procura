"""002_document_intelligence_pages

Revision ID: 002
Revises: 001
Create Date: 2026-08-29 17:48:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '002'
down_revision: Union[str, None] = '001'
branch_labels: Union[Sequence[str], None] = None
depends_on: Union[Sequence[str], None] = None


def upgrade() -> None:
    # 1. Add document processing metadata columns to proposals table
    op.add_column('proposals', sa.Column('page_count', sa.Integer(), nullable=True))
    op.add_column('proposals', sa.Column('extracted_text_length', sa.BigInteger(), nullable=True))
    op.add_column('proposals', sa.Column('processing_started_at', sa.DateTime(timezone=True), nullable=True))
    op.add_column('proposals', sa.Column('processing_completed_at', sa.DateTime(timezone=True), nullable=True))
    op.add_column('proposals', sa.Column('extraction_method', sa.String(length=64), nullable=True))
    op.add_column('proposals', sa.Column('processing_error', sa.Text(), nullable=True))
    op.add_column('proposals', sa.Column('document_metadata', sa.JSON(), nullable=True))

    # 2. Create document_pages table
    op.create_table(
        'document_pages',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('proposal_id', sa.Uuid(), nullable=False),
        sa.Column('page_number', sa.Integer(), nullable=False),
        sa.Column('width', sa.Float(), nullable=False),
        sa.Column('height', sa.Float(), nullable=False),
        sa.Column('extracted_text', sa.Text(), nullable=False),
        sa.Column('char_count', sa.Integer(), nullable=False),
        sa.Column('word_count', sa.Integer(), nullable=False),
        sa.Column('has_text', sa.Boolean(), nullable=False),
        sa.Column('tables_count', sa.Integer(), nullable=False),
        sa.Column('tables_json', sa.JSON(), nullable=True),
        sa.Column('text_blocks_json', sa.JSON(), nullable=True),
        sa.Column('extraction_method', sa.String(length=64), nullable=False),
        sa.Column('extraction_status', sa.String(length=32), nullable=False),
        sa.Column('error_message', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['proposal_id'], ['proposals.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(op.f('ix_document_pages_proposal_id'), 'document_pages', ['proposal_id'], unique=False)
    op.create_index(op.f('ix_document_pages_page_number'), 'document_pages', ['page_number'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_document_pages_page_number'), table_name='document_pages')
    op.drop_index(op.f('ix_document_pages_proposal_id'), table_name='document_pages')
    op.drop_table('document_pages')

    op.drop_column('proposals', 'document_metadata')
    op.drop_column('proposals', 'processing_error')
    op.drop_column('proposals', 'extraction_method')
    op.drop_column('proposals', 'processing_completed_at')
    op.drop_column('proposals', 'processing_started_at')
    op.drop_column('proposals', 'extracted_text_length')
    op.drop_column('proposals', 'page_count')
