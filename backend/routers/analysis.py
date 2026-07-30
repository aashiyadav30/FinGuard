import asyncio
import json
import os
import uuid
from typing import Dict
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from database.database import get_db, SessionLocal
from database.models import Document, Analysis, AgentLog
from langgraph.workflow import execute_workflow_generator

router = APIRouter()

# Active jobs map storing document_id for job_id
JOBS: Dict[str, str] = {}

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")

@router.post("/analyze")
async def start_analysis(payload: dict, db: Session = Depends(get_db)):
    document_id = payload.get("document_id")
    if not document_id:
        raise HTTPException(status_code=400, detail="document_id is required")

    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    job_id = str(uuid.uuid4())
    JOBS[job_id] = document_id

    return {
        "job_id": job_id,
        "document_id": document_id,
        "status": "started"
    }

@router.get("/stream/{job_id}")
async def stream_job_events(job_id: str):
    document_id = JOBS.get(job_id)
    if not document_id:
        # Fallback if job_id is directly passed as document_id
        document_id = job_id

    def sse_event_generator():
        db = SessionLocal()
        try:
            doc = db.query(Document).filter(Document.id == document_id).first()
            if not doc:
                yield f"data: {json.dumps({'error': 'Document not found'})}\n\n"
                return

            saved_file_name = f"{doc.id}_{doc.filename}"
            file_path = os.path.join(UPLOAD_DIR, saved_file_name)
            if not os.path.exists(file_path):
                # Try finding any file starting with doc.id
                matching = [f for f in os.listdir(UPLOAD_DIR) if f.startswith(doc.id)] if os.path.exists(UPLOAD_DIR) else []
                file_path = os.path.join(UPLOAD_DIR, matching[0]) if matching else doc.filename

            # Yield live execution steps from LangGraph generator
            for event in execute_workflow_generator(document_id, file_path, db):
                yield f"data: {json.dumps(event)}\n\n"
                # Short delay for UI streaming effect
                import time
                time.sleep(0.35)

            yield f"data: {json.dumps({'event': 'complete', 'document_id': document_id})}\n\n"
        finally:
            db.close()

    return StreamingResponse(sse_event_generator(), media_type="text/event-stream")

@router.get("/analysis/{document_id}")
async def get_document_analysis(document_id: str, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    analysis = db.query(Analysis).filter(Analysis.document_id == document_id).first()
    logs = db.query(AgentLog).filter(AgentLog.document_id == document_id).all()

    if not analysis:
        # Default empty fallback structure
        return {
            "id": doc.id,
            "fileName": doc.filename,
            "docType": doc.doc_type,
            "vendor": doc.vendor,
            "invoiceNumber": doc.invoice_number,
            "amount": doc.amount,
            "gstin": doc.gst,
            "invoiceDate": doc.upload_time.strftime("%Y-%m-%d"),
            "uploadedAt": doc.upload_time.strftime("%Y-%m-%d %H:%M"),
            "riskScore": 0,
            "fraudProbability": 0,
            "confidence": 90,
            "riskLevel": "low",
            "decision": "Approve",
            "financialExposure": 0,
            "reviewedBy": "System (Auto)",
            "status": "Processed",
            "entities": [],
            "detectedRisks": [],
            "aiExplanation": "Analysis pending...",
            "recommendations": []
        }

    return {
        "id": doc.id,
        "fileName": doc.filename,
        "docType": doc.doc_type,
        "vendor": doc.vendor,
        "invoiceNumber": doc.invoice_number,
        "amount": doc.amount,
        "gstin": doc.gst,
        "invoiceDate": doc.upload_time.strftime("%Y-%m-%d"),
        "uploadedAt": doc.upload_time.strftime("%Y-%m-%d %H:%M"),
        "riskScore": int(analysis.risk_score),
        "fraudProbability": int(analysis.fraud_probability),
        "confidence": int(analysis.confidence),
        "riskLevel": analysis.risk_level,
        "decision": analysis.decision,
        "financialExposure": analysis.financial_exposure,
        "reviewedBy": "System (Auto)",
        "status": "Under Investigation" if analysis.risk_level == "high" else ("Pending Review" if analysis.risk_level == "medium" else "Processed"),
        "entities": analysis.entities or [],
        "detectedRisks": analysis.detected_risks or [],
        "aiExplanation": analysis.summary or "",
        "recommendations": analysis.recommendations or [],
        "agentLogs": [{"agent_name": l.agent_name, "status": l.status, "log": l.log} for l in logs]
    }
