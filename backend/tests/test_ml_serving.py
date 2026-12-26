import os
import sys

import numpy as np
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.api.v1.ml import router
from app.ml import serving
from app.ml.serving import FEATURE_COLUMNS, manager

app = FastAPI()
app.include_router(router, prefix="/api/v1")
client = TestClient(app)

BASE_COLS = ["setting_1", "setting_2", "s2", "s3", "s4", "s6", "s7", "s8",
             "s9", "s11", "s12", "s13", "s14", "s15", "s17", "s20", "s21"]
SENSOR_COLS = [c for c in BASE_COLS if c[0] == "s" and c[1:].isdigit()]


def _history(n=30):
    rng = np.random.RandomState(0)
    rows = []
    for i in range(n):
        row = {"cycle": i + 1}
        for col in FEATURE_COLUMNS:
            row[col] = float(100 + i * 0.1 + rng.randn())
        rows.append(row)
    return rows


@pytest.fixture()
def ready_manager():
    """Install a tiny real bundle (same shapes as production: 212 feats)."""
    from sklearn.ensemble import HistGradientBoostingRegressor, IsolationForest
    from sklearn.preprocessing import StandardScaler

    import pandas as pd
    from app.ml.features import build_features

    hist = _history(60)
    df = pd.DataFrame([{"unit": 1, **r} for r in hist])
    Xdf, names = build_features(df, BASE_COLS, SENSOR_COLS, "full")
    assert len(names) == 212
    scaler = StandardScaler().fit(Xdf[names].values)
    X = scaler.transform(Xdf[names].values)
    bundle = {
        "model_version": serving.MODEL_VERSION,
        "rul_model": HistGradientBoostingRegressor(max_iter=10).fit(
            X, np.linspace(60, 10, len(X))),
        "anomaly_model": IsolationForest(n_estimators=10,
                                         random_state=42).fit(X),
        "anomaly_threshold": 0.0,
        "scaler": scaler,
        "feature_names": names,
        "base_cols": BASE_COLS,
        "sensor_cols": SENSOR_COLS,
        "sample": {"engine_id": "cmapss-test-1", "true_rul_cycles": 30.0,
                   "history": hist},
        "trained_at": "2026-12-26T00:00:00+00:00",
        "training_engines": 100,
        "training_rows": 20631,
    }
    old = (manager._bundle, manager.status)
    manager._bundle, manager.status = bundle, "ready"
    yield
    manager._bundle, manager.status = old


def test_features_copy_matches_ml_pipeline():
    ml_copy = os.path.join(os.path.dirname(__file__), "..", "..",
                           "ml", "features.py")
    if not os.path.exists(ml_copy):
        pytest.skip("ml/ not present (backend-only checkout)")
    backend_copy = os.path.join(os.path.dirname(__file__), "..",
                                "app", "ml", "features.py")
    assert open(ml_copy).read() == open(backend_copy).read()


def test_model_info_shape():
    r = client.get("/api/v1/ml/model-info")
    assert r.status_code == 200
    body = r.json()
    assert body["model_version"] == serving.MODEL_VERSION
    assert body["metrics"]["rul_official_test_rmse_cycles"] == 14.974
    assert body["n_features"] == 212


def test_predict_rul_ready(ready_manager):
    r = client.post("/api/v1/ml/predict-rul",
                    json={"engine_id": "eng-1", "history": _history(30)})
    assert r.status_code == 200, r.text
    body = r.json()
    assert 0 <= body["predicted_rul_cycles"] <= 125
    assert body["n_features"] == 212
    assert body["cycles_used"] == 30
    assert "is_anomaly" in body and "persisted" in body


def test_sample_engine_ready(ready_manager):
    r = client.get("/api/v1/ml/sample-engine")
    assert r.status_code == 200
    assert r.json()["true_rul_cycles"] == 30.0
    assert len(r.json()["history"]) == 60


def test_predict_too_short_history_422(ready_manager):
    r = client.post("/api/v1/ml/predict-rul",
                    json={"history": _history(3)})
    assert r.status_code == 422


def test_predict_missing_sensor_422(ready_manager):
    hist = _history(10)
    del hist[0]["s21"]
    r = client.post("/api/v1/ml/predict-rul", json={"history": hist})
    assert r.status_code == 422


def test_predict_non_increasing_cycles_422(ready_manager):
    hist = _history(10)
    hist[5]["cycle"] = hist[4]["cycle"]
    r = client.post("/api/v1/ml/predict-rul", json={"history": hist})
    assert r.status_code == 422


def test_predict_not_ready_503():
    old = (manager._bundle, manager.status, manager.error)
    manager._bundle, manager.status, manager.error = None, "training", None
    try:
        r = client.post("/api/v1/ml/predict-rul",
                        json={"history": _history(10)})
        assert r.status_code == 503
        assert "training" in r.text
    finally:
        manager._bundle, manager.status, manager.error = old
