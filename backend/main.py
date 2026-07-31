import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.database import engine, Base, SessionLocal
from utils import seed_initial_data_if_empty

# Import routers
from routers import upload, analysis, dashboard, reports

# Create tables if not exist
Base.metadata.create_all(bind=engine)

# Initialize seed data
with SessionLocal() as db:
    seed_initial_data_if_empty(db)

app = FastAPI(
    title="FinGuard - Financial Fraud Detection Platform API",
    version="1.0.0",
    description="Backend API powered by FastAPI & LangGraph multi-agent architecture."
)

# Enable CORS for Next.js frontend (production compatible)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_origin_regex=".*"
)

# Include API endpoints
app.include_router(upload.router, prefix="/api", tags=["Upload"])
app.include_router(analysis.router, prefix="/api", tags=["Analysis & Live Stream"])
app.include_router(dashboard.router, prefix="/api", tags=["Dashboard"])
app.include_router(reports.router, prefix="/api", tags=["Reports"])

@app.get("/")
def root():
    return {
        "status": "online",
        "service": "FinGuard API",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
