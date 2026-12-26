"""Trained NASA C-MAPSS model endpoints (Phase 3).

Separate from the simulator machines: input is turbofan engine history
(3 operational settings + 21 sensors per cycle), output is predicted
remaining useful life in cycles + anomaly flag.
"""
import math

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, field_validator

from app.ml.serving import FEATURE_COLUMNS, manager
from app.services import persistence

router = APIRouter()

MIN_HISTORY = 5
MAX_HISTORY = 1000


class CycleIn(BaseModel):
    cycle: int | None = Field(default=None, ge=1)
    setting_1: float
    setting_2: float
    setting_3: float
    s1: float; s2: float; s3: float; s4: float; s5: float; s6: float
    s7: float; s8: float; s9: float; s10: float; s11: float; s12: float
    s13: float; s14: float; s15: float; s16: float; s17: float; s18: float
    s19: float; s20: float; s21: float

    @field_validator(*FEATURE_COLUMNS)
    @classmethod
    def _finite(cls, v):
        if not math.isfinite(v):
            raise ValueError("sensor/setting values must be finite numbers")
        return v


class PredictRulRequest(BaseModel):
    engine_id: str = Field(default="cmapss-engine", max_length=100)
    history: list[CycleIn] = Field(min_length=MIN_HISTORY, max_length=MAX_HISTORY)


@router.get("/ml/model-info", tags=["ML"])
async def ml_model_info():
    manager.ensure_started()
    return manager.info()


@router.get("/ml/sample-engine", tags=["ML"])
async def ml_sample_engine():
    manager.ensure_started()
    sample = manager.sample_engine()
    if sample is None:
        raise HTTPException(503, {
            "detail": "C-MAPSS model not ready yet",
            "status": manager.status, "error": manager.error})
    return sample


@router.post("/ml/predict-rul", tags=["ML"])
async def ml_predict_rul(req: PredictRulRequest):
    manager.ensure_started()
    if not manager.ready:
        raise HTTPException(503, {
            "detail": ("C-MAPSS model is training (first start downloads "
                       "the dataset and trains; retry shortly)"),
            "status": manager.status, "error": manager.error})
    history = [c.model_dump() for c in req.history]
    cycles = [c["cycle"] for c in history if c["cycle"] is not None]
    if cycles != sorted(cycles) or len(set(cycles)) != len(cycles):
        raise HTTPException(422, "history cycles must be strictly increasing")
    result = manager.predict(history)
    persisted = await persistence.save_prediction(
        req.engine_id, result["model_version"],
        result["predicted_rul_cycles"], "cycles",
        result["is_anomaly"], result["anomaly_score"],
        detail={"cycles_used": result["cycles_used"]})
    return {"engine_id": req.engine_id, **result, "persisted": persisted}
