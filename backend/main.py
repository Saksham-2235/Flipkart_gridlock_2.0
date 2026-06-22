from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session 

import models
import random
from database import engine, get_db
from ai_engine import get_tactical_recommendation, get_copilot_response
from inference import predict_severity

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class EventPayload(BaseModel):
    event_cause: str
    latitude: float
    longitude: float
    start_time: str
    priority: str

class ChatPayload(BaseModel):
    message: str
    context: str = ""   

RADIUS_MAP = {
    "vehicle_breakdown": 500,
    "water_logging": 1200,
    "accident": 800,
    "tree_fall": 600,
    "public_event": 2000,
    "construction": 700,
}

@app.post("/api/predict-anomaly")
async def predict_anomaly(payload: EventPayload, db: Session = Depends(get_db)):

    is_within_bengaluru = (12.69 <= payload.latitude <= 13.17) and (77.33 <= payload.longitude <= 77.88)
    
    if not is_within_bengaluru:
        return {
            "severity_score": 0.0,
            "estimated_duration_minutes": 0,
            "impact_radius_meters": 0,
            "ai_recommendation": "⚠️ OUT-OF-DISTRIBUTION COORDINATE DETECTED: Location is outside the Bengaluru jurisdiction geofence. Automated AI dispatch suspended to prevent false-positive resource allocation.",
            "priority": payload.priority,
            "status": "success"
        }

    base_radius = RADIUS_MAP.get(payload.event_cause, 600)
    
    prediction = predict_severity(
        event_cause=payload.event_cause,
        latitude=payload.latitude,
        longitude=payload.longitude,
        start_time=payload.start_time,
        priority=payload.priority
    )
    
    live_severity_score = prediction["severity_score"]
    live_duration_minutes = prediction["estimated_duration_minutes"]

    if payload.priority.lower() == "low" or live_severity_score == 0.0:
        live_severity_score = max(live_severity_score, 0.05)
    
    final_radius = int(base_radius * (1 + live_severity_score))

    live_ai_recommendation = get_tactical_recommendation(
        event_cause=payload.event_cause,
        priority=payload.priority,
        severity=live_severity_score,
        radius=final_radius,
        start_time=payload.start_time
    )

    db_event = models.TrafficEvent(
        event_cause=payload.event_cause,
        latitude=payload.latitude,
        longitude=payload.longitude,
        start_time=payload.start_time,
        priority=payload.priority,
        severity_score=live_severity_score,
        estimated_duration_minutes=live_duration_minutes,
        impact_radius_meters=final_radius,
        ai_recommendation=live_ai_recommendation
    )
    
    db.add(db_event)
    db.commit()
    db.refresh(db_event)

    return {
        "severity_score": live_severity_score,
        "estimated_duration_minutes": live_duration_minutes,
        "impact_radius_meters": final_radius,
        "ai_recommendation": live_ai_recommendation,
        "priority": payload.priority,
        "status": "success"
    }

@app.post("/api/chat")
async def copilot_chat(payload: ChatPayload):
    reply = get_copilot_response(payload.message, payload.context)
    return {"reply": reply}

@app.get("/")
async def root():
    return {"message": "GridLock Anomaly Engine API is running. Go to /docs to test endpoints."}