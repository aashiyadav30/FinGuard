from typing import List, Optional
from pydantic import BaseModel, ConfigDict
from datetime import datetime

class ExtractedEntitySchema(BaseModel):
    label: str
    value: str

class DetectedRiskSchema(BaseModel):
    id: str
    title: str
    severity: str  # high, medium, low
    description: str

class DocumentCreate(BaseModel):
    filename: str
    doc_type: Optional[str] = "Invoice"

class DocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    filename: str
    vendor: str
    invoice_number: str
    gst: str
    amount: float
    doc_type: str
    upload_time: datetime

class AnalysisResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    document_id: str
    fileName: str
    docType: str
    vendor: str
    invoiceNumber: str
    amount: float
    gstin: str
    invoiceDate: str
    uploadedAt: str
    riskScore: int
    fraudProbability: int
    confidence: int
    riskLevel: str
    decision: str
    financialExposure: float
    reviewedBy: str
    status: str
    entities: List[ExtractedEntitySchema]
    detectedRisks: List[DetectedRiskSchema]
    aiExplanation: str
    recommendations: List[str]

class AgentLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    document_id: str
    agent_name: str
    status: str
    log: str
    timestamp: datetime

class DashboardStatsResponse(BaseModel):
    documents_processed: int
    high_risk: int
    medium_risk: int
    low_risk: int
    fraud_prevented: str
    pending_reviews: int
    recent_activity: List[dict]
