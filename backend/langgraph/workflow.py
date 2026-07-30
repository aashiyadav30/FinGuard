import os
from typing import TypedDict, Dict, Any, List, Generator
from sqlalchemy.orm import Session
from database.models import Document, Analysis, AgentLog
from services.ocr_service import extract_text_and_metadata
from agents.document_agent import run_document_agent
from agents.fraud_agent import run_fraud_agent
from agents.risk_agent import run_risk_agent
from agents.decision_agent import run_decision_agent

try:
    from langgraph.graph import StateGraph, END
    LANGGRAPH_AVAILABLE = True
except ImportError:
    LANGGRAPH_AVAILABLE = False


class WorkflowState(TypedDict):
    document_id: str
    file_path: str
    filename: str
    doc_data: Dict[str, Any]
    fraud_res: Dict[str, Any]
    risk_res: Dict[str, Any]
    decision_res: Dict[str, Any]


def execute_workflow_generator(document_id: str, file_path: str, db: Session) -> Generator[Dict[str, Any], None, None]:
    """
    Executes the 4-agent workflow sequentially, yielding SSE event payloads
    as each agent progresses through steps and logs.
    """
    doc = db.query(Document).filter(Document.id == document_id).first()
    filename = doc.filename if doc else os.path.basename(file_path)

    # Initial OCR extraction
    raw_ocr = extract_text_and_metadata(file_path)
    raw_ocr["filename"] = filename

    # ==================== AGENT 1 ====================
    yield {"agent_id": 1, "agent_name": "Document Understanding Agent", "status": "running", "log": "Initializing OCR & Entity Extraction...", "progress": 10}
    doc_data = run_document_agent(file_path, raw_ocr)
    doc_data["filename"] = filename

    # Update Document model in DB with extracted fields
    if doc:
        doc.vendor = doc_data["vendor"]
        doc.invoice_number = doc_data["invoice_number"]
        doc.gst = doc_data["gstin"]
        doc.amount = doc_data["amount"]
        doc.doc_type = doc_data["doc_type"]
        db.commit()

    for log in doc_data["logs"]:
        yield {"agent_id": 1, "agent_name": "Document Understanding Agent", "status": "running", "log": log, "progress": 20}
        # Save log to DB
        db.add(AgentLog(document_id=document_id, agent_name="Document Understanding Agent", status="running", log=log))
        db.commit()

    yield {"agent_id": 1, "agent_name": "Document Understanding Agent", "status": "completed", "log": "Entities successfully extracted.", "progress": 25}

    # ==================== AGENT 2 ====================
    yield {"agent_id": 2, "agent_name": "Fraud Detection Agent", "status": "running", "log": "Initiating Fraud Investigation engine...", "progress": 30}
    fraud_res = run_fraud_agent(doc_data, db)

    for log in fraud_res["logs"]:
        yield {"agent_id": 2, "agent_name": "Fraud Detection Agent", "status": "running", "log": log, "progress": 45}
        db.add(AgentLog(document_id=document_id, agent_name="Fraud Detection Agent", status="running", log=log))
        db.commit()

    yield {"agent_id": 2, "agent_name": "Fraud Detection Agent", "status": "completed", "log": f"Fraud score computed: {fraud_res['fraud_score']}/100", "progress": 50}

    # ==================== AGENT 3 ====================
    yield {"agent_id": 3, "agent_name": "Risk Assessment Agent", "status": "running", "log": "Evaluating Financial Risk & Exposure...", "progress": 60}
    risk_res = run_risk_agent(doc_data, fraud_res)

    for log in risk_res["logs"]:
        yield {"agent_id": 3, "agent_name": "Risk Assessment Agent", "status": "running", "log": log, "progress": 70}
        db.add(AgentLog(document_id=document_id, agent_name="Risk Assessment Agent", status="running", log=log))
        db.commit()

    yield {"agent_id": 3, "agent_name": "Risk Assessment Agent", "status": "completed", "log": f"Risk Level: {risk_res['risk_level'].upper()}", "progress": 75}

    # ==================== AGENT 4 ====================
    yield {"agent_id": 4, "agent_name": "Decision Agent", "status": "running", "log": "Determining Compliance Policy Decision...", "progress": 85}
    decision_res = run_decision_agent(doc_data, fraud_res, risk_res)

    for log in decision_res["logs"]:
        yield {"agent_id": 4, "agent_name": "Decision Agent", "status": "running", "log": log, "progress": 95}
        db.add(AgentLog(document_id=document_id, agent_name="Decision Agent", status="running", log=log))
        db.commit()

    yield {"agent_id": 4, "agent_name": "Decision Agent", "status": "completed", "log": f"Recommendation: {decision_res['decision']}", "progress": 100}

    # Save final Analysis record to DB
    existing_analysis = db.query(Analysis).filter(Analysis.document_id == document_id).first()
    if existing_analysis:
        db.delete(existing_analysis)
        db.commit()

    analysis_record = Analysis(
        document_id=document_id,
        fraud_score=float(fraud_res["fraud_score"]),
        risk_score=float(risk_res["risk_score"]),
        risk_level=risk_res["risk_level"],
        confidence=float(fraud_res["confidence"]),
        fraud_probability=float(risk_res["fraud_probability"]),
        decision=decision_res["decision"],
        financial_exposure=float(risk_res["financial_exposure"]),
        summary=decision_res["ai_explanation"],
        recommendations=decision_res["recommendations"],
        fraud_reasons=fraud_res["fraud_reasons"],
        entities=doc_data["entities"],
        detected_risks=fraud_res["detected_risks"]
    )
    db.add(analysis_record)
    db.commit()
