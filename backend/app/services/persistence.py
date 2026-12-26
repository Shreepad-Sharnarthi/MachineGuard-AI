"""Persist readings/predictions/alerts; degrade gracefully if DB is down.

Every function returns a bool/None instead of raising, so the demo API
keeps serving (with in-memory fallback) even if the database is gone.
"""
import json
import logging

from sqlalchemy import desc, func, select

from app.core.database import AsyncSessionLocal
from app.models import Alert, Prediction, Reading

logger = logging.getLogger(__name__)


async def save_readings(machine_id, rows):
    try:
        async with AsyncSessionLocal() as session:
            for r in rows:
                session.add(Reading(
                    machine_id=machine_id, source="simulator",
                    timestamp=r["timestamp"],
                    temperature_c=r["temperature_c"],
                    vibration_mm_s=r["vibration_mm_s"],
                    pressure_bar=r["pressure_bar"], rpm=r["rpm"],
                    is_anomaly=bool(r["is_anomaly"]),
                    anomaly_score=float(r["anomaly_score"]),
                    health_score=float(r["health_score"]),
                    rul_hours_estimate=float(r["rul_hours_estimate"]),
                ))
                if r["is_anomaly"]:
                    session.add(Alert(
                        machine_id=machine_id, severity="warning",
                        message=(f"Anomaly detected: temp {r['temperature_c']}C, "
                                 f"vibration {r['vibration_mm_s']} mm/s, "
                                 f"health {r['health_score']}"),
                        anomaly_score=float(r["anomaly_score"]),
                    ))
            await session.commit()
        return True
    except Exception:
        logger.exception("save_readings failed (continuing in-memory)")
        return False


async def save_prediction(machine_id, model_version, predicted_rul, rul_unit,
                          is_anomaly, anomaly_score, detail=None):
    try:
        async with AsyncSessionLocal() as session:
            session.add(Prediction(
                machine_id=machine_id, model_version=model_version,
                predicted_rul=float(predicted_rul), rul_unit=rul_unit,
                is_anomaly=bool(is_anomaly),
                anomaly_score=float(anomaly_score),
                detail=json.dumps(detail or {}),
            ))
            if is_anomaly:
                session.add(Alert(
                    machine_id=machine_id, severity="warning",
                    message=(f"{model_version}: anomaly flagged, predicted "
                             f"RUL {predicted_rul} {rul_unit}"),
                    anomaly_score=float(anomaly_score),
                ))
            await session.commit()
        return True
    except Exception:
        logger.exception("save_prediction failed")
        return False


async def recent_readings(machine_id, limit=100):
    """Latest readings (oldest->newest) or None if DB unavailable/empty."""
    try:
        async with AsyncSessionLocal() as session:
            result = await session.execute(
                select(Reading).where(Reading.machine_id == machine_id)
                .order_by(desc(Reading.id)).limit(limit))
            rows = list(result.scalars().all())
        if not rows:
            return None
        return [r.to_dict() for r in reversed(rows)]
    except Exception:
        logger.exception("recent_readings failed")
        return None


async def machine_stats(machine_id):
    try:
        async with AsyncSessionLocal() as session:
            total = await session.scalar(
                select(func.count()).select_from(Reading)
                .where(Reading.machine_id == machine_id))
            if not total:
                return None
            anomalies = await session.scalar(
                select(func.count()).select_from(Reading).where(
                    Reading.machine_id == machine_id,
                    Reading.is_anomaly.is_(True)))
            last = (await session.execute(
                select(Reading).where(Reading.machine_id == machine_id)
                .order_by(desc(Reading.id)).limit(1))).scalars().first()
        return {"total_readings": int(total), "total_anomalies": int(anomalies),
                "last": last.to_dict() if last else None}
    except Exception:
        logger.exception("machine_stats failed")
        return None


async def recent_alerts(machine_id=None, limit=50):
    try:
        async with AsyncSessionLocal() as session:
            stmt = select(Alert).order_by(desc(Alert.id)).limit(limit)
            if machine_id:
                stmt = stmt.where(Alert.machine_id == machine_id)
            rows = list((await session.execute(stmt)).scalars().all())
        return [a.to_dict() for a in rows]
    except Exception:
        logger.exception("recent_alerts failed")
        return None
