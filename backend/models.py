from sqlalchemy import Column, Integer, String, Float, DateTime
from datetime import datetime
from database import Base

class TrafficEvent(Base):
    __tablename__ = "traffic_events"

    # Auto-incrementing Primary Key
    id = Column(Integer, primary_key=True, index=True)
    
    # Input Payload (From Teammate 3)
    event_cause = Column(String, index=True)
    latitude = Column(Float)
    longitude = Column(Float)
    start_time = Column(String) 
    priority = Column(String)

    # Output Data (From Teammate 1 & Gemini)
    severity_score = Column(Float)
    estimated_duration_minutes = Column(Integer)
    impact_radius_meters = Column(Integer)
    ai_recommendation = Column(String)

    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow)