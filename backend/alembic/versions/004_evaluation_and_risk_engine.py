"""004_evaluation_and_risk_engine

Revision ID: 004
Revises: 003
Create Date: 2026-08-30 12:30:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '004'
down_revision: Union[str, None] = '003'
branch_labels: Union[Sequence[str], None] = None
depends_on: Union[Sequence[str], None] = None


def upgrade() -> None:
    # 1. Add operator fields to requirements table
    op.add_column('requirements', sa.Column('evaluation_field', sa.String(length=64), nullable=True))
    op.add_column('requirements', sa.Column('operator', sa.String(length=32), nullable=True))
    op.add_column('requirements', sa.Column('target_value', sa.String(length=255), nullable=True))
    op.add_column('requirements', sa.Column('target_unit', sa.String(length=32), nullable=True))
    op.add_column('requirements', sa.Column('target_currency', sa.String(length=16), nullable=True))

    # 2. Create requirement_evaluations table
    op.create_table(
        'requirement_evaluations',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('project_id', sa.Uuid(), nullable=False),
        sa.Column('proposal_id', sa.Uuid(), nullable=False),
        sa.Column('vendor_id', sa.Uuid(), nullable=False),
        sa.Column('requirement_id', sa.Uuid(), nullable=False),
        sa.Column('fact_id', sa.Uuid(), nullable=True),
        sa.Column('status', sa.String(length=32), nullable=False),
        sa.Column('score', sa.Float(), nullable=False),
        sa.Column('reason', sa.Text(), nullable=False),
        sa.Column('extracted_value', sa.Text(), nullable=True),
        sa.Column('target_value', sa.Text(), nullable=True),
        sa.Column('evidence_reference', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['fact_id'], ['procurement_facts.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['proposal_id'], ['proposals.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['requirement_id'], ['requirements.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['vendor_id'], ['vendors.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(op.f('ix_requirement_evaluations_fact_id'), 'requirement_evaluations', ['fact_id'], unique=False)
    op.create_index(op.f('ix_requirement_evaluations_project_id'), 'requirement_evaluations', ['project_id'], unique=False)
    op.create_index(op.f('ix_requirement_evaluations_proposal_id'), 'requirement_evaluations', ['proposal_id'], unique=False)
    op.create_index(op.f('ix_requirement_evaluations_requirement_id'), 'requirement_evaluations', ['requirement_id'], unique=False)
    op.create_index(op.f('ix_requirement_evaluations_status'), 'requirement_evaluations', ['status'], unique=False)
    op.create_index(op.f('ix_requirement_evaluations_vendor_id'), 'requirement_evaluations', ['vendor_id'], unique=False)

    # 3. Create vendor_evaluations table
    op.create_table(
        'vendor_evaluations',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('project_id', sa.Uuid(), nullable=False),
        sa.Column('vendor_id', sa.Uuid(), nullable=False),
        sa.Column('proposal_id', sa.Uuid(), nullable=False),
        sa.Column('overall_score', sa.Float(), nullable=False),
        sa.Column('coverage_percentage', sa.Float(), nullable=False),
        sa.Column('commercial_score', sa.Float(), nullable=False),
        sa.Column('technical_score', sa.Float(), nullable=False),
        sa.Column('risk_score', sa.Float(), nullable=False),
        sa.Column('mandatory_failures', sa.Integer(), nullable=False),
        sa.Column('unknown_count', sa.Integer(), nullable=False),
        sa.Column('risk_count', sa.Integer(), nullable=False),
        sa.Column('ranking_eligible', sa.Boolean(), nullable=False),
        sa.Column('rank', sa.Integer(), nullable=True),
        sa.Column('dimension_scores', sa.JSON(), nullable=False),
        sa.Column('status', sa.String(length=32), nullable=False),
        sa.Column('decision_recommendation', sa.String(length=64), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['proposal_id'], ['proposals.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['vendor_id'], ['vendors.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(op.f('ix_vendor_evaluations_project_id'), 'vendor_evaluations', ['project_id'], unique=False)
    op.create_index(op.f('ix_vendor_evaluations_proposal_id'), 'vendor_evaluations', ['proposal_id'], unique=False)
    op.create_index(op.f('ix_vendor_evaluations_vendor_id'), 'vendor_evaluations', ['vendor_id'], unique=False)

    # 4. Create risk_findings table
    op.create_table(
        'risk_findings',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('project_id', sa.Uuid(), nullable=False),
        sa.Column('vendor_id', sa.Uuid(), nullable=False),
        sa.Column('proposal_id', sa.Uuid(), nullable=False),
        sa.Column('rule_id', sa.String(length=64), nullable=False),
        sa.Column('severity', sa.String(length=32), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('source_type', sa.String(length=32), nullable=False),
        sa.Column('source_id', sa.String(length=64), nullable=True),
        sa.Column('evidence_reference', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['proposal_id'], ['proposals.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['vendor_id'], ['vendors.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(op.f('ix_risk_findings_project_id'), 'risk_findings', ['project_id'], unique=False)
    op.create_index(op.f('ix_risk_findings_proposal_id'), 'risk_findings', ['proposal_id'], unique=False)
    op.create_index(op.f('ix_risk_findings_rule_id'), 'risk_findings', ['rule_id'], unique=False)
    op.create_index(op.f('ix_risk_findings_severity'), 'risk_findings', ['severity'], unique=False)
    op.create_index(op.f('ix_risk_findings_vendor_id'), 'risk_findings', ['vendor_id'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_risk_findings_vendor_id'), table_name='risk_findings')
    op.drop_index(op.f('ix_risk_findings_severity'), table_name='risk_findings')
    op.drop_index(op.f('ix_risk_findings_rule_id'), table_name='risk_findings')
    op.drop_index(op.f('ix_risk_findings_proposal_id'), table_name='risk_findings')
    op.drop_index(op.f('ix_risk_findings_project_id'), table_name='risk_findings')
    op.drop_table('risk_findings')

    op.drop_index(op.f('ix_vendor_evaluations_vendor_id'), table_name='vendor_evaluations')
    op.drop_index(op.f('ix_vendor_evaluations_proposal_id'), table_name='vendor_evaluations')
    op.drop_index(op.f('ix_vendor_evaluations_project_id'), table_name='vendor_evaluations')
    op.drop_table('vendor_evaluations')

    op.drop_index(op.f('ix_requirement_evaluations_vendor_id'), table_name='requirement_evaluations')
    op.drop_index(op.f('ix_requirement_evaluations_status'), table_name='requirement_evaluations')
    op.drop_index(op.f('ix_requirement_evaluations_requirement_id'), table_name='requirement_evaluations')
    op.drop_index(op.f('ix_requirement_evaluations_proposal_id'), table_name='requirement_evaluations')
    op.drop_index(op.f('ix_requirement_evaluations_project_id'), table_name='requirement_evaluations')
    op.drop_index(op.f('ix_requirement_evaluations_fact_id'), table_name='requirement_evaluations')
    op.drop_table('requirement_evaluations')

    op.drop_column('requirements', 'target_currency')
    op.drop_column('requirements', 'target_unit')
    op.drop_column('requirements', 'target_value')
    op.drop_column('requirements', 'operator')
    op.drop_column('requirements', 'evaluation_field')
