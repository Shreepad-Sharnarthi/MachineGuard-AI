"""readings, predictions, alerts tables (Phase 3 persistence)

Revision ID: 0001
Revises:
Create Date: 2026-12-26
"""
import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "readings",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("machine_id", sa.String(100), nullable=False),
        sa.Column("source", sa.String(30), nullable=False, server_default="simulator"),
        sa.Column("timestamp", sa.String(50), nullable=False),
        sa.Column("temperature_c", sa.Float(), nullable=False),
        sa.Column("vibration_mm_s", sa.Float(), nullable=False),
        sa.Column("pressure_bar", sa.Float(), nullable=False),
        sa.Column("rpm", sa.Float(), nullable=False),
        sa.Column("is_anomaly", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("anomaly_score", sa.Float(), nullable=False, server_default="0"),
        sa.Column("health_score", sa.Float(), nullable=False, server_default="0"),
        sa.Column("rul_hours_estimate", sa.Float(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_readings_machine_id", "readings", ["machine_id"])
    op.create_table(
        "predictions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("machine_id", sa.String(100), nullable=False),
        sa.Column("model_version", sa.String(100), nullable=False),
        sa.Column("predicted_rul", sa.Float(), nullable=False),
        sa.Column("rul_unit", sa.String(20), nullable=False),
        sa.Column("is_anomaly", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("anomaly_score", sa.Float(), nullable=False, server_default="0"),
        sa.Column("detail", sa.Text(), nullable=False, server_default="{}"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_predictions_machine_id", "predictions", ["machine_id"])
    op.create_table(
        "alerts",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("machine_id", sa.String(100), nullable=False),
        sa.Column("severity", sa.String(20), nullable=False, server_default="warning"),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("anomaly_score", sa.Float(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_alerts_machine_id", "alerts", ["machine_id"])


def downgrade():
    op.drop_index("ix_alerts_machine_id", table_name="alerts")
    op.drop_table("alerts")
    op.drop_index("ix_predictions_machine_id", table_name="predictions")
    op.drop_table("predictions")
    op.drop_index("ix_readings_machine_id", table_name="readings")
    op.drop_table("readings")
