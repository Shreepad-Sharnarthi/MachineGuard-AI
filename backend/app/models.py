"""Database models: simulator readings, predictions, alerts (Phase 3).

Works on PostgreSQL (DATABASE_URL set) and SQLite (fallback).
"""
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Float, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


def _now():
    return datetime.now(timezone.utc)


class Reading(Base):
    __tablename__ = "readings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    machine_id: Mapped[str] = mapped_column(String(100), index=True)
    source: Mapped[str] = mapped_column(String(30), default="simulator")
    timestamp: Mapped[str] = mapped_column(String(50))
    temperature_c: Mapped[float] = mapped_column(Float)
    vibration_mm_s: Mapped[float] = mapped_column(Float)
    pressure_bar: Mapped[float] = mapped_column(Float)
    rpm: Mapped[float] = mapped_column(Float)
    is_anomaly: Mapped[bool] = mapped_column(Boolean, default=False)
    anomaly_score: Mapped[float] = mapped_column(Float, default=0.0)
    health_score: Mapped[float] = mapped_column(Float, default=0.0)
    rul_hours_estimate: Mapped[float] = mapped_column(Float, default=0.0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now)

    def to_dict(self):
        return {
            "machine_id": self.machine_id,
            "timestamp": self.timestamp,
            "temperature_c": self.temperature_c,
            "vibration_mm_s": self.vibration_mm_s,
            "pressure_bar": self.pressure_bar,
            "rpm": self.rpm,
            "is_anomaly": self.is_anomaly,
            "anomaly_score": self.anomaly_score,
            "health_score": self.health_score,
            "rul_hours_estimate": self.rul_hours_estimate,
        }


class Prediction(Base):
    """One model prediction (simulator heuristic or C-MAPSS ML)."""

    __tablename__ = "predictions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    machine_id: Mapped[str] = mapped_column(String(100), index=True)
    model_version: Mapped[str] = mapped_column(String(100))
    predicted_rul: Mapped[float] = mapped_column(Float)
    rul_unit: Mapped[str] = mapped_column(String(20))  # hours | cycles
    is_anomaly: Mapped[bool] = mapped_column(Boolean, default=False)
    anomaly_score: Mapped[float] = mapped_column(Float, default=0.0)
    detail: Mapped[str] = mapped_column(Text, default="{}")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now)


class Alert(Base):
    __tablename__ = "alerts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    machine_id: Mapped[str] = mapped_column(String(100), index=True)
    severity: Mapped[str] = mapped_column(String(20), default="warning")
    message: Mapped[str] = mapped_column(Text)
    anomaly_score: Mapped[float] = mapped_column(Float, default=0.0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now)

    def to_dict(self):
        return {
            "machine_id": self.machine_id,
            "severity": self.severity,
            "message": self.message,
            "anomaly_score": self.anomaly_score,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
