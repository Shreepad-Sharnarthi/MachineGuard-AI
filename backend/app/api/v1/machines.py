from fastapi import APIRouter, HTTPException, WebSocket
from pydantic import BaseModel, Field
from app.services.simulator import generate_readings, SensorReading
from app.services.anomaly import AnomalyDetector
from app.services import persistence
from datetime import datetime, timezone

router=APIRouter()
_detector=AnomalyDetector()
_store={}  # in-memory fallback cache; primary store is the database (Phase 3)

class SimulateRequest(BaseModel):
    count:int=Field(default=50,ge=1,le=1000)
    seed:int=42
    anomaly_rate:float=Field(default=0.05,ge=0,le=1)
class ReadingIn(BaseModel):
    temperature_c:float; vibration_mm_s:float; pressure_bar:float; rpm:float

def _ensure_trained():
    if not _detector.trained:
        _detector.train(generate_readings(count=500,seed=1,anomaly_rate=0.0))

@router.post("/machines/{machine_id}/simulate",tags=["Machines"])
async def simulate(machine_id:str,req:SimulateRequest):
    _ensure_trained()
    readings=generate_readings(machine_id,req.count,req.seed,req.anomaly_rate)
    rows=[]
    for r in readings:
        pred=_detector.predict_one(r); row={**r.to_dict(),**pred}; rows.append(row)
    _store.setdefault(machine_id,[]).extend(rows)
    persisted=await persistence.save_readings(machine_id,rows)
    anomalies=sum(1 for x in rows if x["is_anomaly"])
    return {"machine_id":machine_id,"generated":len(rows),"anomalies":anomalies,"readings":rows,"persisted":persisted}

@router.get("/machines/{machine_id}/readings",tags=["Machines"])
async def readings(machine_id:str,limit:int=100):
    rows=await persistence.recent_readings(machine_id,limit)
    if rows is None:
        rows=_store.get(machine_id,[])[-limit:]
    return {"machine_id":machine_id,"readings":rows}

@router.get("/machines/{machine_id}/alerts",tags=["Machines"])
async def alerts(machine_id:str,limit:int=50):
    rows=await persistence.recent_alerts(machine_id,limit)
    return {"machine_id":machine_id,"alerts":rows or []}

@router.post("/machines/{machine_id}/predict",tags=["AI"])
async def predict(machine_id:str,reading:ReadingIn):
    _ensure_trained()
    r=SensorReading(machine_id,datetime.now(timezone.utc).isoformat(),reading.temperature_c,reading.vibration_mm_s,reading.pressure_bar,reading.rpm)
    result=_detector.predict_one(r)
    row={**r.to_dict(),**result}
    _store.setdefault(machine_id,[]).append(row)
    persisted=await persistence.save_readings(machine_id,[row])
    await persistence.save_prediction(machine_id,"simulator-isolation-forest",
        result["rul_hours_estimate"],"hours",result["is_anomaly"],
        result["anomaly_score"],detail={"health_score":result["health_score"]})
    return {"machine_id":machine_id,**result,"persisted":persisted}

@router.get("/machines/{machine_id}/health",tags=["AI"])
async def health(machine_id:str):
    stats=await persistence.machine_stats(machine_id)
    if stats and stats["last"]:
        last=stats["last"]
        return {"machine_id":machine_id,"health_score":last["health_score"],
                "rul_hours_estimate":last["rul_hours_estimate"],"is_anomaly":last["is_anomaly"],
                "total_readings":stats["total_readings"],"total_anomalies":stats["total_anomalies"],
                "source":"database"}
    rows=_store.get(machine_id,[])
    if not rows: raise HTTPException(404,"no readings yet; POST /simulate first")
    last=rows[-1]
    return {"machine_id":machine_id,"health_score":last["health_score"],
            "rul_hours_estimate":last["rul_hours_estimate"],"is_anomaly":last["is_anomaly"],
            "total_readings":len(rows),"total_anomalies":sum(1 for x in rows if x["is_anomaly"]),
            "source":"memory"}

@router.get("/ai/model-info",tags=["AI"])
async def model_info():
    _ensure_trained()
    return {"model":"IsolationForest","library":"scikit-learn","n_estimators":200,
            "contamination":_detector.contamination,"training_readings":_detector.training_size,
            "features":["temperature_c","vibration_mm_s","pressure_bar","rpm"],
            "rul":"heuristic estimate from health score, not a trained regressor"}

@router.websocket("/ws/machines/{machine_id}")
async def ws(websocket:WebSocket,machine_id:str):
    await websocket.accept(); _ensure_trained()
    for r in generate_readings(machine_id,count=10,anomaly_rate=0.1):
        await websocket.send_json({**r.to_dict(),**_detector.predict_one(r)})
    await websocket.close()
