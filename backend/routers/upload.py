import os
import shutil
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.orm import Session
from database.database import get_db
from database.models import Document
from services.ocr_service import extract_text_and_metadata
from utils import generate_document_id

router = APIRouter()

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    doc_type: str = Form(default="Invoice"),
    db: Session = Depends(get_db)
):
    try:
        doc_id = generate_document_id()
        saved_filename = f"{doc_id}_{file.filename}"
        file_path = os.path.join(UPLOAD_DIR, saved_filename)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Run OCR extraction service
        ocr_res = extract_text_and_metadata(file_path)

        # Use explicitly provided doc_type if set, otherwise fallback to OCR inferred
        final_doc_type = doc_type if doc_type and doc_type != "Invoice" else ocr_res.get("doc_type", "Invoice")

        new_doc = Document(
            id=doc_id,
            filename=file.filename,
            vendor=ocr_res.get("vendor", "Unknown Vendor"),
            invoice_number=ocr_res.get("invoice_number", "N/A"),
            gst=ocr_res.get("gstin", "N/A"),
            amount=ocr_res.get("amount", 0.0),
            doc_type=final_doc_type
        )

        db.add(new_doc)
        db.commit()
        db.refresh(new_doc)

        return {
            "document_id": new_doc.id,
            "filename": new_doc.filename,
            "doc_type": new_doc.doc_type,
            "vendor": new_doc.vendor,
            "amount": new_doc.amount,
            "status": "uploaded"
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")
