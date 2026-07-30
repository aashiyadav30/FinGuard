import datetime
from sqlalchemy import Column, Integer, String, Float, Text, DateTime, JSON, ForeignKey
from sqlalchemy.orm import relationship
from database.database import Base

class Document(Base):
    __tablename__ = "documents"

    id = Column(String, primary_key=True, index=True) # e.g., DOC-2026-0417
    filename = Column(String, nullable=False)
    vendor = Column(String, nullable=True, default="Unknown Vendor")
    invoice_number = Column(String, nullable=True, default="N/A")
    gst = Column(String, nullable=True, default="N/A")
    amount = Column(Float, nullable=False, default=0.0)
    doc_type = Column(String, nullable=False, default="Invoice")
    upload_time = Column(DateTime, default=datetime.datetime.utcnow)

    analysis = relationship("Analysis", back_populates="document", uselist=False, cascade="all, delete-orphan")
    agent_logs = relationship("AgentLog", back_populates="document", cascade="all, delete-orphan")


class Analysis(Base):
    __tablename__ = "analysis"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    document_id = Column(String, ForeignKey("documents.id"), unique=True, nullable=False)
    fraud_score = Column(Float, default=0.0)
    risk_score = Column(Float, default=0.0)
    risk_level = Column(String, default="low") # low, medium, high
    confidence = Column(Float, default=90.0)
    fraud_probability = Column(Float, default=0.0)
    decision = Column(String, default="Approve") # Approve, Reject, Manual Review, Escalate
    financial_exposure = Column(Float, default=0.0)
    summary = Column(Text, nullable=True) # AI Explanation / Executive Summary
    recommendations = Column(JSON, default=list)
    fraud_reasons = Column(JSON, default=list) # Formatted fraud reasons list
    entities = Column(JSON, default=list) # Extracted entities [{label, value}]
    detected_risks = Column(JSON, default=list) # [{id, title, severity, description}]

    document = relationship("Document", back_populates="analysis")


class AgentLog(Base):
    __tablename__ = "agent_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    document_id = Column(String, ForeignKey("documents.id"), nullable=False)
    agent_name = Column(String, nullable=False)
    status = Column(String, nullable=False, default="running") # pending, running, completed, error
    log = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    document = relationship("Document", back_populates="agent_logs")
