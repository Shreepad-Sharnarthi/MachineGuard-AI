"""
AI module: Isolation Forest anomaly detection + health-score / RUL estimate.

Isolation Forest (scikit-learn) isolates points with random trees; anomalies
need fewer splits, giving a lower decision_function score. We train on normal
simulated readings, flag score < 0 as anomaly, and map the score to a
0-100 health score. RUL is a transparent heuristic (NOT a trained regressor):
health degrades -> fewer estimated operating hours remaining. It is labelled
as an estimate in the API/README so it is never overclaimed.
"""
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

class AnomalyDetector:
    def __init__(self, contamination=0.05, random_state=42):
        self.contamination=contamination; self.random_state=random_state
        self.scaler=StandardScaler()
        self.model=IsolationForest(contamination=contamination, random_state=random_state, n_estimators=200)
        self.trained=False; self.training_size=0
    def train(self, readings):
        X=np.array([r.features() if hasattr(r,'features') else list(r) for r in readings], dtype=float)
        if len(X)<10: raise ValueError("need at least 10 readings to train")
        self.model.fit(self.scaler.fit_transform(X))
        self.trained=True; self.training_size=len(X); return self
    def predict_one(self, reading):
        if not self.trained: raise RuntimeError("model not trained; call train() first")
        x=np.array([reading.features() if hasattr(reading,'features') else list(reading)],dtype=float)
        xs=self.scaler.transform(x)
        score=float(self.model.decision_function(xs)[0])  # >0 normal, <0 anomaly
        is_anomaly=bool(self.model.predict(xs)[0]==-1)
        health=self.health_score(score, is_anomaly)
        return {"is_anomaly":is_anomaly,"anomaly_score":round(score,4),
                "health_score":health,"rul_hours_estimate":self.rul_hours(health),
                "model":"IsolationForest(n_estimators=200, contamination=%.2f)"%self.contamination}
    @staticmethod
    def health_score(score,is_anomaly):
        # Map decision score roughly [-0.3,0.3] -> [0,100]
        h=50+score*160
        if is_anomaly: h=min(h,45)
        return round(max(0.0,min(100.0,h)),1)
    @staticmethod
    def rul_hours(health):
        # Heuristic: 100 health -> ~2000h, 50 -> ~500h, 0 -> 0h (quadratic)
        return round(2000*(health/100)**2)
    def predict_batch(self, readings):
        return [self.predict_one(r) for r in readings]
