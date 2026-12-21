"""Create registration, account, and payment tables."""

from alembic import op
import sqlalchemy as sa

revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "registrations",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("first_name", sa.Text(), nullable=False),
        sa.Column("last_name", sa.Text(), nullable=False),
        sa.Column("gender", sa.Text(), nullable=False),
        sa.Column("date_of_birth", sa.Text(), nullable=False),
        sa.Column("email", sa.Text()),
        sa.Column("phone", sa.Text(), nullable=False),
        sa.Column("whatsapp", sa.Text()),
        sa.Column("nationality", sa.Text(), nullable=False),
        sa.Column("region", sa.Text()),
        sa.Column("city", sa.Text()),
        sa.Column("motivation", sa.Text()),
        sa.Column("heard_from", sa.Text()),
        sa.Column("terms_accepted", sa.Boolean(), nullable=False),
        sa.Column("payment_status", sa.Text(), nullable=False, server_default="pending"),
        sa.Column("payment_provider", sa.Text()),
        sa.Column("payment_phone", sa.Text()),
        sa.Column("created_at", sa.Text(), nullable=False),
        sa.CheckConstraint("payment_status IN ('pending', 'paid', 'failed')", name="ck_registrations_payment_status"),
    )
    op.create_index("ix_registrations_payment_status", "registrations", ["payment_status"])

    op.create_table(
        "accounts",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("registration_id", sa.Integer(), nullable=False, unique=True),
        sa.Column("identifier", sa.Text(), nullable=False, unique=True),
        sa.Column("password_hash", sa.Text()),
        sa.Column("one_time_hash", sa.Text()),
        sa.Column("one_time_expires", sa.Text()),
        sa.Column("one_time_used", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["registration_id"], ["registrations.id"], ondelete="CASCADE"),
        sa.CheckConstraint("one_time_used IN (0, 1, 2)", name="ck_accounts_one_time_used"),
    )

    op.create_table(
        "payments",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("registration_id", sa.Integer(), nullable=False),
        sa.Column("provider_payment_id", sa.Text(), nullable=False, unique=True),
        sa.Column("provider", sa.Text()),
        sa.Column("amount", sa.Integer(), nullable=False),
        sa.Column("currency", sa.Text(), nullable=False),
        sa.Column("status", sa.Text(), nullable=False),
        sa.Column("callback_signature", sa.Text()),
        sa.Column("created_at", sa.Text(), nullable=False),
        sa.ForeignKeyConstraint(["registration_id"], ["registrations.id"], ondelete="CASCADE"),
        sa.CheckConstraint("status IN ('paid', 'failed')", name="ck_payments_status"),
        sa.CheckConstraint("amount > 0", name="ck_payments_amount_positive"),
    )
    op.create_index("ix_payments_registration_id", "payments", ["registration_id"])
    op.create_index("ix_payments_status", "payments", ["status"])


def downgrade() -> None:
    op.drop_index("ix_payments_status", table_name="payments")
    op.drop_index("ix_payments_registration_id", table_name="payments")
    op.drop_table("payments")
    op.drop_table("accounts")
    op.drop_index("ix_registrations_payment_status", table_name="registrations")
    op.drop_table("registrations")