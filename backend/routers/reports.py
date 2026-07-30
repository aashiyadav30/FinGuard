from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.database import get_db
from database.models import Document, Analysis

router = APIRouter()

@router.get("/reports")
def get_reports(db: Session = Depends(get_db)):
    docs = db.query(Document).all()
    reports_list = []

    for d in docs:
        analysis = db.query(Analysis).filter(Analysis.document_id == d.id).first()
        reports_list.append({
            "id": d.id,
            "fileName": d.filename,
            "docType": d.doc_type,
            "vendor": d.vendor,
            "invoiceNumber": d.invoice_number,
            "amount": d.amount,
            "gstin": d.gst,
            "invoiceDate": d.upload_time.strftime("%Y-%m-%d"),
            "uploadedAt": d.upload_time.strftime("%Y-%m-%d %H:%M"),
            "riskScore": int(analysis.risk_score) if analysis else 0,
            "fraudProbability": int(analysis.fraud_probability) if analysis else 0,
            "confidence": int(analysis.confidence) if analysis else 90,
            "riskLevel": analysis.risk_level if analysis else "low",
            "decision": analysis.decision if analysis else "Approve",
            "financialExposure": analysis.financial_exposure if analysis else 0.0,
            "reviewedBy": "System (Auto)",
            "status": "Under Investigation" if (analysis and analysis.risk_level == "high") else ("Pending Review" if (analysis and analysis.risk_level == "medium") else "Processed"),
            "entities": analysis.entities if analysis else [],
            "detectedRisks": analysis.detected_risks if analysis else [],
            "aiExplanation": analysis.summary if analysis else "No analysis available",
            "recommendations": analysis.recommendations if analysis else []
        })

    return reports_list
