"""Add the selected participation plan to registrations."""

from alembic import op
import sqlalchemy as sa

revision = "0002_add_participation_plan"
down_revision = "0001_initial_schema"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "registrations",
        sa.Column("participation_plan", sa.Text(), nullable=False, server_default="fully_funded"),
    )


def downgrade() -> None:
    op.drop_column("registrations", "participation_plan")