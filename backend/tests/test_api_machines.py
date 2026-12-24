import os,sys
sys.path.insert(0,os.path.abspath(os.path.join(os.path.dirname(__file__),"..")))
from fastapi import FastAPI
from fastapi.testclient import TestClient
from app.api.v1.machines import router
app=FastAPI(); app.include_router(router,prefix="/api/v1"); client=TestClient(app)
def test_simulate():
    r=client.post("/api/v1/machines/m1/simulate",json={"count":20,"anomaly_rate":0.1})
    assert r.status_code==200 and r.json()["generated"]==20
def test_predict_normal():
    r=client.post("/api/v1/machines/m1/predict",json={"temperature_c":65,"vibration_mm_s":2.5,"pressure_bar":6,"rpm":1480})
    assert r.status_code==200 and "health_score" in r.json()
def test_predict_anomaly():
    r=client.post("/api/v1/machines/m1/predict",json={"temperature_c":120,"vibration_mm_s":15,"pressure_bar":12,"rpm":700})
    assert r.json()["is_anomaly"] is True
def test_health_after_simulate():
    client.post("/api/v1/machines/m2/simulate",json={"count":10})
    r=client.get("/api/v1/machines/m2/health"); assert r.status_code==200
def test_health_404_unknown():
    assert client.get("/api/v1/machines/unknown-xyz/health").status_code==404
def test_model_info():
    r=client.get("/api/v1/ai/model-info"); assert r.json()["model"]=="IsolationForest"
def test_readings_list():
    client.post("/api/v1/machines/m3/simulate",json={"count":5})
    assert len(client.get("/api/v1/machines/m3/readings").json()["readings"])>=5
def test_simulate_validation():
    assert client.post("/api/v1/machines/m1/simulate",json={"count":0}).status_code==422
