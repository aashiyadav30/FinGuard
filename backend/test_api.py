import os
import sys

# Ensure backend directory is in path
sys.path.insert(0, os.path.dirname(__file__))

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "online"
    print("Root endpoint OK!")

def test_dashboard():
    response = client.get("/api/dashboard")
    assert response.status_code == 200
    data = response.json()
    assert "stats" in data
    assert "recent_activities" in data
    print("Dashboard endpoint OK!")

def test_reports():
    response = client.get("/api/reports")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0
    print("Reports endpoint OK!")

def test_upload_and_analysis_flow():
    # 1. Upload test sample file
    sample_content = b"Tax Invoice\nVendor: Orbit Traders Pvt. Ltd.\nInvoice No: ORB/2026/00417\nAmount: INR 485200\nGSTIN: 29ABCDE1234F1Z5"
    files = {"file": ("test_invoice.pdf", sample_content, "application/pdf")}
    data = {"doc_type": "Invoice"}
    
    upload_res = client.post("/api/upload", files=files, data=data)
    assert upload_res.status_code == 200, upload_res.text
    doc_id = upload_res.json()["document_id"]
    print(f"Uploaded test doc: {doc_id}")

    # 2. Trigger analysis
    analyze_res = client.post("/api/analyze", json={"document_id": doc_id})
    assert analyze_res.status_code == 200
    job_id = analyze_res.json()["job_id"]
    print(f"Triggered analysis job: {job_id}")

    # 3. Stream job events
    stream_res = client.get(f"/api/stream/{job_id}")
    assert stream_res.status_code == 200
    content = stream_res.text
    assert "Document Understanding Agent" in content
    assert "Decision Agent" in content
    print("SSE Stream execution OK!")

    # 4. Fetch final analysis
    analysis_res = client.get(f"/api/analysis/{doc_id}")
    assert analysis_res.status_code == 200
    analysis_data = analysis_res.json()
    assert analysis_data["id"] == doc_id
    assert "riskScore" in analysis_data
    assert "decision" in analysis_data
    print(f"Analysis result OK! Decision: {analysis_data['decision']}, Risk Score: {analysis_data['riskScore']}")

if __name__ == "__main__":
    test_root()
    test_dashboard()
    test_reports()
    test_upload_and_analysis_flow()
    print("\nALL BACKEND API TESTS PASSED SUCCESSFULLY!")
