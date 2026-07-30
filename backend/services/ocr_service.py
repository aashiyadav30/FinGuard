import os
import re
from typing import Dict, Any

def extract_text_and_metadata(file_path: str) -> Dict[str, Any]:
    """
    Extract raw text and key financial attributes using PyMuPDF (fitz) and regex fallback parsing.
    """
    extracted_text = ""
    try:
        import fitz  # PyMuPDF
        doc = fitz.open(file_path)
        for page in doc:
            extracted_text += page.get_text() + "\n"
        doc.close()
    except Exception as e:
        print(f"PyMuPDF extraction warning: {e}")

    # Fallback if empty or reading simple plain text file
    if not extracted_text.strip():
        try:
            with open(file_path, "r", errors="ignore") as f:
                extracted_text = f.read()
        except Exception:
            extracted_text = ""

    filename = os.path.basename(file_path).lower()

    # Rule-based heuristics for demo parsing if text is extracted
    vendor = "Unknown Vendor"
    invoice_number = "N/A"
    gstin = "N/A"
    amount = 0.0
    doc_type = "Invoice"

    # Infer Document Type
    if "purchase order" in extracted_text.lower() or "po_" in filename or "po" in filename:
        doc_type = "Purchase Order"
    elif "bank statement" in extracted_text.lower() or "stmt" in filename or "bank" in filename:
        doc_type = "Bank Statement"
    elif "receipt" in extracted_text.lower() or "rcpt" in filename:
        doc_type = "Receipt"
    elif "contract" in extracted_text.lower() or "ctr" in filename:
        doc_type = "Contract"
    else:
        doc_type = "Invoice"

    # Extract GSTIN (15 character pattern e.g., 29ABCDE1234F1Z5)
    gst_match = re.search(r'\b\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z0-9]{1}Z[A-Z0-9]{1}\b', extracted_text)
    if gst_match:
        gstin = gst_match.group(0)

    # Extract Invoice / Doc Number
    inv_match = re.search(r'(?:Invoice|PO|Receipt|Contract|No|Ref)[\s#:]*([A-Z0-9/\-]{4,20})', extracted_text, re.IGNORECASE)
    if inv_match:
        invoice_number = inv_match.group(1).strip()

    # Extract Amount
    amt_match = re.search(r'(?:Total|Amount|INR|₹|Value)[\s:]*(?:₹|INR)?\s*([\d,]+(?:\.\d{2})?)', extracted_text, re.IGNORECASE)
    if amt_match:
        amt_str = amt_match.group(1).replace(",", "")
        try:
            amount = float(amt_str)
        except ValueError:
            amount = 0.0

    # Extract Vendor Name
    vendor_match = re.search(r'(?:Vendor|Supplier|From|Billed By)[\s:]*([A-Za-z0-9\s.,]+)', extracted_text, re.IGNORECASE)
    if vendor_match:
        vendor = vendor_match.group(1).strip().split("\n")[0]

    return {
        "text": extracted_text,
        "vendor": vendor,
        "invoice_number": invoice_number,
        "gstin": gstin,
        "amount": amount,
        "doc_type": doc_type
    }
