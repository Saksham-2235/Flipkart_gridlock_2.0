from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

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

# 3. Radius Lookup Dictionary (Teammate 2's Domain)
RADIUS_MAP = {
    "vehicle_breakdown": 500,
    "water_logging": 1200,
    "accident": 800,
    "tree_fall": 600,
    "public_event": 2000,
    "construction": 700,
}

# 4. The Main API Endpoint
@app.post("/api/predict-anomaly")
async def predict_anomaly(payload: EventPayload):
    
    # Calculate radius based on the lookup table
    # Default to 600 if the event_cause is somehow not in the dictionary
    base_radius = RADIUS_MAP.get(payload.event_cause, 600)
    
    # TODO ON DAY 3: Swap these hardcoded values with Teammate 1's model.predict()
    mock_severity_score = 0.88
    mock_duration_minutes = 270
    
    # Scale radius by severity
    final_radius = int(base_radius * (1 + mock_severity_score))

    # The Absolute Law Response Schema
    return {
        "severity_score": mock_severity_score,
        "estimated_duration_minutes": mock_duration_minutes,
        "impact_radius_meters": final_radius,
        "ai_recommendation": "Deploy 1 water pump and 4 traffic wardens to divert incoming traffic from Mysore Road. Establish barricades at Jnana Bharathi junction.",
        "status": "success"
    }

# 5. Health Check (Stops the 404 Errors)
@app.get("/")
async def root():
    return {"message": "GridLock Anomaly Engine API is running. Go to /docs to test endpoints."}

# Run this server locally using: uvicorn main:app --reload