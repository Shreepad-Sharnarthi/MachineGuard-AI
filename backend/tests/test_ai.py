import os,sys
sys.path.insert(0,os.path.abspath(os.path.join(os.path.dirname(__file__),"..")))
import pytest
from app.services.simulator import generate_readings
from app.services.anomaly import AnomalyDetector

def trained():
    return AnomalyDetector().train(generate_readings(count=300,seed=1))

def test_simulator_count_and_determinism():
    a=generate_readings(count=20,seed=7); b=generate_readings(count=20,seed=7)
    assert len(a)==20 and [x.temperature_c for x in a]==[x.temperature_c for x in b]
def test_simulator_rejects_bad_count():
    with pytest.raises(ValueError): generate_readings(count=0)
def test_simulator_anomaly_rate_bounds():
    with pytest.raises(ValueError): generate_readings(anomaly_rate=2)
def test_normal_reading_not_anomaly():
    d=trained(); r=generate_readings(count=1,seed=3)[0]
    assert d.predict_one(r)["health_score"]>45
def test_extreme_reading_is_anomaly():
    d=trained(); pred=d.predict_one([120,15,12,700])
    assert pred["is_anomaly"] is True and pred["health_score"]<=45
def test_health_and_rul_monotonic():
    assert AnomalyDetector.rul_hours(100)>AnomalyDetector.rul_hours(50)>AnomalyDetector.rul_hours(10)
def test_untrained_raises():
    with pytest.raises(RuntimeError): AnomalyDetector().predict_one([65,2.5,6,1480])
def test_train_requires_minimum():
    with pytest.raises(ValueError): AnomalyDetector().train(generate_readings(count=5))
def test_batch_prediction_length():
    d=trained(); assert len(d.predict_batch(generate_readings(count=15)))==15
def test_anomaly_rate_produces_hotter_readings():
    normal=generate_readings(count=200,seed=5,anomaly_rate=0)
    faulty=generate_readings(count=200,seed=5,anomaly_rate=1.0)
    assert sum(r.temperature_c for r in faulty)>sum(r.temperature_c for r in normal)
