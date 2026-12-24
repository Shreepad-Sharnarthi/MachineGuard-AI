"""Deterministic industrial sensor simulator (temperature, vibration, pressure, rpm)."""
import random
from dataclasses import dataclass, asdict
from datetime import datetime, timezone

@dataclass
class SensorReading:
    machine_id: str
    timestamp: str
    temperature_c: float
    vibration_mm_s: float
    pressure_bar: float
    rpm: float
    def to_dict(self): return asdict(self)
    def features(self): return [self.temperature_c, self.vibration_mm_s, self.pressure_bar, self.rpm]

BASE = dict(temperature_c=65.0, vibration_mm_s=2.5, pressure_bar=6.0, rpm=1480.0)

def generate_readings(machine_id="machine-1", count=100, seed=42, anomaly_rate=0.0):
    if count < 1: raise ValueError("count must be >= 1")
    if not 0 <= anomaly_rate <= 1: raise ValueError("anomaly_rate must be between 0 and 1")
    rng = random.Random(seed)
    out=[]
    for i in range(count):
        anomaly = rng.random() < anomaly_rate
        drift = i / max(count,1) * 3  # slow thermal drift
        if anomaly:
            r = SensorReading(machine_id, datetime.now(timezone.utc).isoformat(),
                round(rng.gauss(95,5),2), round(rng.gauss(9,1.5),2),
                round(rng.gauss(9.5,0.8),2), round(rng.gauss(1100,120),1))
        else:
            r = SensorReading(machine_id, datetime.now(timezone.utc).isoformat(),
                round(rng.gauss(BASE['temperature_c']+drift,2),2), round(max(0.1,rng.gauss(BASE['vibration_mm_s'],0.4)),2),
                round(rng.gauss(BASE['pressure_bar'],0.3),2), round(rng.gauss(BASE['rpm'],25),1))
        out.append(r)
    return out
