import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

# load env vars
load_dotenv()

# db connection string (fallback to local docker pg)
SQLALCHEMY_DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "postgresql://admin:adminpassword@localhost:5432/traffic_events"
)

# init engine
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    pool_pre_ping=True
)

# session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# base model class
Base = declarative_base()

# db session dependency for fastapi routes
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()