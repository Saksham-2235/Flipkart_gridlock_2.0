from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session 

# Import our database, AI engine, and ML files
import models
import random
from database import engine, get_db
from ai_engine import get_tactical_recommendation, get_copilot_response
from inference import predict_severity
# Autocreate the database tables based on our models.py
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# 1. The CORS Safety Net
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Accepts requests from Next.js on port 3000
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. The Strict Request Schema (Frontend -> Backend)
class EventPayload(BaseModel):
    event_cause: str
    latitude: float
    longitude: float
    start_time: str
    priority: str

# Incoming chat messages from the frontend
class ChatPayload(BaseModel):
    message: str
    context: str = ""   # Optional context string sent from the frontend

# 3. Radius Lookup Dictionary 
RADIUS_MAP = {
    "vehicle_breakdown": 500,
    "water_logging": 1200,
    "accident": 800,
    "tree_fall": 600,
    "public_event": 2000,
    "construction": 700,
}

# 4. The Main API Endpoint (Now with Database Injection)
@app.post("/api/predict-anomaly")
async def predict_anomaly(payload: EventPayload, db: Session = Depends(get_db)):

    # ---------------------------------------------------------
    # 1. THE SECURITY GEOFENCE (OOD Data Interceptor)
    # ---------------------------------------------------------
    # Bengaluru Approximate Bounding Box: Lat 12.69 to 13.17, Lon 77.33 to 77.88
    is_within_bengaluru = (12.69 <= payload.latitude <= 13.17) and (77.33 <= payload.longitude <= 77.88)
    
    if not is_within_bengaluru:
        # Intercept and return a safe 0-baseline response for Out-Of-Distribution coordinates
        return {
            "severity_score": 0.0,
            "estimated_duration_minutes": 0,
            "impact_radius_meters": 0,
            "ai_recommendation": "⚠️ OUT-OF-DISTRIBUTION COORDINATE DETECTED: Location is outside the Bengaluru jurisdiction geofence. Automated AI dispatch suspended to prevent false-positive resource allocation.",
            "priority": payload.priority,
            "status": "success"
        }

    # Calculate radius based on the lookup table
    # Default to 600 if the event_cause is somehow not in the dictionary
    base_radius = RADIUS_MAP.get(payload.event_cause, 600)
    
    # ---------------------------------------------------------
    # Live Machine Learning Inference
    # ---------------------------------------------------------
    prediction = predict_severity(
        event_cause=payload.event_cause,
        latitude=payload.latitude,
        longitude=payload.longitude,
        start_time=payload.start_time,
        priority=payload.priority
    )
    
    live_severity_score = prediction["severity_score"]
    live_duration_minutes = prediction["estimated_duration_minutes"]

    # ---------------------------------------------------------
    # SEVERITY FLOOR INTERCEPTOR (Preventing Hard Zeros)
    # ---------------------------------------------------------
    # Enforce a 5% baseline score for minor incidents inside the geofence 
    if payload.priority.lower() == "low" or live_severity_score == 0.0:
        live_severity_score = max(live_severity_score, 0.05)
    
    # Scale radius by severity
    final_radius = int(base_radius * (1 + live_severity_score))
    # mock_ai_recommendation = "Deploy 1 water pump and 4 traffic wardens to divert incoming traffic from Mysore Road. Establish barricades at Jnana Bharathi junction."

    # ---------------------------------------------------------
    # Fetch live AI recommendation from Gemini
    # ---------------------------------------------------------
    live_ai_recommendation = get_tactical_recommendation(
        event_cause=payload.event_cause,
        priority=payload.priority,
        severity=live_severity_score,
        radius=final_radius,
        start_time=payload.start_time   # We need to pass the start_time to the AI engine to determine if it's a pre-deployment or immediate dispatch scenario
    )

    # ---------------------------------------------------------
    # Save the event to the PostgreSQL Database
    # ---------------------------------------------------------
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
    
    db.add(db_event)      # Stage the save
    db.commit()           # Execute the save
    db.refresh(db_event)  # Reload to get the generated ID
    # ---------------------------------------------------------

    # The Absolute Law Response Schema
    return {
        "severity_score": live_severity_score,
        "estimated_duration_minutes": live_duration_minutes,
        "impact_radius_meters": final_radius,
        "ai_recommendation": live_ai_recommendation,
        "priority": payload.priority,
        "status": "success"
    }

# ---------------------------------------------------------
# ATLAS COPILOT CHAT ENDPOINT
# ---------------------------------------------------------
@app.post("/api/chat")
async def copilot_chat(payload: ChatPayload):
    # Route the user's message to the secondary Gemini client
    reply = get_copilot_response(payload.message, payload.context)
    return {"reply": reply}

# 5. Health Check (Stops the 404 Errors)
@app.get("/")
async def root():
    return {"message": "GridLock Anomaly Engine API is running. Go to /docs to test endpoints."}

# Run this server locally using: uvicorn main:app --reload