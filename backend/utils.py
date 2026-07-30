import random
import datetime
from sqlalchemy.orm import Session
from database.models import Document, Analysis, AgentLog

def generate_document_id() -> str:
    num = random.randint(1000, 9999)
    return f"DOC-2026-{num}"

def seed_initial_data_if_empty(db: Session):
    """
    Seed initial realistic dataset: ~200 historical invoices, 40 vendors, 20 fraudulent documents across 12 months.
    """
    count = db.query(Document).count()
    if count >= 50:
        return

    vendors_list = [
        ("Orbit Traders Pvt. Ltd.", "29ABCDE1234F1Z5", True),
        ("Meridian Supplies", "27MERID5678K1Z2", False),
        ("Sunrise Logistics", "07SUNRI9012L1Z8", False),
        ("Apex Infratech", "33APEXI3456M1Z0", True),
        ("Nimbus Retail", "19NIMBU7890N1Z4", False),
        ("Vega Enterprises", "24VEGAA2345P1Z9", False),
        ("Zenith Tech Solutions", "18ZENIT6789Q1Z3", False),
        ("Starlight Materials", "36STARL0123R1Z7", True),
        ("Pinnacle Hardware", "29PINNA4567S1Z1", False),
        ("Quantum Express", "06QUANT8901T1Z5", False),
        ("Vanguard Security", "27VANGU2345U1Z9", True),
        ("Titan Heavy Machinery", "33TITAN6789V1Z3", False),
        ("Atlas Global Trade", "07ATLAS0123W1Z7", True),
        ("Nova Packaging Systems", "19NOVAP4567X1Z1", False),
        ("Echo Telecoms", "24ECHOT8901Y1Z5", False),
        ("Falcon Engineering", "18FALCO2345Z1Z9", False),
        ("Summit Chemicals", "36SUMMI6789A1Z3", True),
        ("Horizon Energy Solutions", "29HORIZ0123B1Z7", False),
        ("Crestwood Services", "06CREST4567C1Z1", False),
        ("Omega Software Labs", "27OMEGA8901D1Z5", False),
        ("Matrix Data Networks", "33MATRI2345E1Z9", True),
        ("Prism Digital Marketing", "07PRISM6789F1Z3", False),
        ("Synergy Biotech", "19SYNER0123G1Z7", False),
        ("Vertex Construction", "24VERTE4567H1Z1", True),
        ("Pioneer Power Grids", "18PIONE8901I1Z5", False),
        ("Radiant Pharma", "36RADIA2345J1Z9", False),
        ("Velocity Auto Spares", "29VELOC6789K1Z3", False),
        ("Imperial Textile Mills", "06IMPER0123L1Z7", True),
        ("Sterling Food Products", "27STERL4567M1Z1", False),
        ("Beacon Aviation Parts", "33BEACO8901N1Z5", False),
        ("Trident Marine Freight", "07TRIDE2345O1Z9", False),
        ("Genesis Consulting", "19GENES6789P1Z3", True),
        ("Optima Medical Devices", "24OPTIM0123Q1Z7", False),
        ("Nexus Solar Energy", "18NEXUS4567R1Z1", False),
        ("Solstice Paper Mills", "36SOLST8901S1Z5", False),
        ("Aura Clean Energy", "29AURAC2345T1Z9", True),
        ("Krypton Steel Works", "06KRYPT6789U1Z3", False),
        ("Catalyst Office Supplies", "27CATAL0123V1Z7", False),
        ("Dynamo Electricals", "33DYNAM4567W1Z1", False),
        ("Zephyr Wind Systems", "07ZEPHY8901X1Z5", True),
    ]

    doc_types = ["Invoice", "Purchase Order", "Bank Statement", "Receipt", "Contract"]
    fraud_scenarios = [
        {
            "name": "Duplicate Invoice",
            "weight": 30,
            "severity": "high",
            "desc": "Near-identical to invoice submitted earlier with matching totals.",
            "rec": ["Reject invoice and freeze vendor payments pending investigation."]
        },
        {
            "name": "Vendor Bank Account Change",
            "weight": 25,
            "severity": "high",
            "desc": "Beneficiary bank account altered 3 days prior to document submission.",
            "rec": ["Escalate to Financial Crime unit and confirm bank mandate."]
        },
        {
            "name": "GST Return Gap & Mismatch",
            "weight": 10,
            "severity": "medium",
            "desc": "Vendor has GSTR-1 filing gaps for previous quarter.",
            "rec": ["Request revised tax clearance certificate from vendor."]
        },
        {
            "name": "Amount Ceiling Variance",
            "weight": 20,
            "severity": "medium",
            "desc": "Line item totals exceed purchase order ceiling limit by 18.6%.",
            "rec": ["Require procurement manager sign-off for line item override."]
        },
        {
            "name": "Document Signature Tampering",
            "weight": 25,
            "severity": "high",
            "desc": "Digital signature block metadata shows edits after date of issue.",
            "rec": ["Perform forensic document analysis before disbursement."]
        }
    ]

    base_date = datetime.datetime(2025, 8, 1)
    random.seed(42)

    sample_docs_to_insert = []

    # Generate 200 documents
    for i in range(1, 201):
        vendor_name, gstin, is_risky_vendor = random.choice(vendors_list)
        doc_type = random.choice(doc_types)
        doc_id = f"DOC-2026-{1000 + i}"
        filename = f"{vendor_name.lower().split()[0]}_{doc_type.lower().replace(' ', '_')}_{i}.pdf"
        amount = round(random.uniform(15000, 1850000), 2)
        days_offset = random.randint(0, 360)
        upload_time = base_date + datetime.timedelta(days=days_offset, hours=random.randint(8, 18))

        # Determine fraud / risk status
        # Around 20 fraudulent documents (10% high risk), 30 medium risk, 150 low risk
        if i <= 20 or (is_risky_vendor and random.random() < 0.4):
            # High Risk Fraudulent
            selected_scenario = random.choice(fraud_scenarios)
            fraud_score = random.randint(72, 95)
            risk_score = min(100, fraud_score + random.randint(2, 6))
            risk_level = "high"
            decision = "Reject" if risk_score >= 82 else "Escalate"
            exposure = amount
            fraud_reasons = [selected_scenario["name"], "Vendor Bank Account Change"]
            detected_risks = [
                {"id": "r1", "title": selected_scenario["name"], "severity": "high", "description": selected_scenario["desc"]},
                {"id": "r2", "title": "Vendor Bank Account Change", "severity": "high", "description": "Beneficiary account modified 3 days before submission."}
            ]
            summary = f"This {doc_type.lower()} exhibits high-confidence duplicate payment patterns and suspicious bank account modifications. Urgent rejection recommended."
            recs = selected_scenario["rec"] + ["Cross-check against ERP audit log."]
        elif i <= 50:
            # Medium Risk
            fraud_score = random.randint(42, 68)
            risk_score = fraud_score + random.randint(1, 5)
            risk_level = "medium"
            decision = "Manual Review"
            exposure = amount
            fraud_reasons = ["Amount Ceiling Variance", "GST Return Gap & Mismatch"]
            detected_risks = [
                {"id": "r1", "title": "Amount Ceiling Variance", "severity": "medium", "description": "Line item total exceeds approved PO threshold."},
                {"id": "r2", "title": "GST Return Gap", "severity": "low", "description": "Minor filing delay detected in GSTR-3B records."}
            ]
            summary = f"Moderate risk detected on {doc_type.lower()} due to minor invoice total variance and short vendor history. Requires manual review."
            recs = ["Route to procurement manager for secondary verification.", "Confirm GST compliance certificate."]
        else:
            # Low Risk Clean Document
            fraud_score = random.randint(4, 25)
            risk_score = fraud_score + random.randint(1, 5)
            risk_level = "low"
            decision = "Approve"
            exposure = 0.0
            fraud_reasons = []
            detected_risks = [
                {"id": "r0", "title": "No Significant Fraud Signal", "severity": "low", "description": "All automated compliance checks passed. Vendor history clean."}
            ]
            summary = f"The {doc_type.lower()} passed all fraud and validation checks. Vendor {vendor_name} has consistent filing history and verified bank details."
            recs = ["Approve for payment. Retain record for quarterly audit trail."]

        doc = Document(
            id=doc_id,
            filename=filename,
            vendor=vendor_name,
            invoice_number=f"INV/{upload_time.strftime('%Y')}/{1000 + i}",
            gst=gstin,
            amount=amount,
            doc_type=doc_type,
            upload_time=upload_time
        )
        db.add(doc)
        db.commit()

        analysis = Analysis(
            document_id=doc.id,
            fraud_score=float(fraud_score),
            risk_score=float(risk_score),
            risk_level=risk_level,
            confidence=float(random.randint(88, 98)),
            fraud_probability=float(min(99, max(5, int(fraud_score * 0.95)))),
            decision=decision,
            financial_exposure=float(exposure),
            summary=summary,
            recommendations=recs,
            fraud_reasons=fraud_reasons,
            entities=[
                {"label": "Vendor", "value": vendor_name},
                {"label": "Invoice No.", "value": f"INV/{upload_time.strftime('%Y')}/{1000 + i}"},
                {"label": "Amount", "value": f"₹ {amount:,.2f}"},
                {"label": "GSTIN", "value": gstin},
                {"label": "Date", "value": upload_time.strftime("%d %b %Y")},
                {"label": "Bank", "value": "HDFC Bank · Verified"}
            ],
            detected_risks=detected_risks
        )
        db.add(analysis)
        db.commit()

        # Seed logs
        logs = [
            ("Document Understanding Agent", "completed", f"Text layer extracted (98.5% confidence). Vendor: {vendor_name}"),
            ("Fraud Detection Agent", "completed", f"Fraud analysis complete. Score: {fraud_score}/100 ({', '.join(fraud_reasons) or 'Clean'})"),
            ("Risk Assessment Agent", "completed", f"Risk score computed: {risk_score}/100 ({risk_level.upper()})"),
            ("Decision Agent", "completed", f"Decision assigned: {decision}")
        ]
        for agent_name, status, log in logs:
            db.add(AgentLog(document_id=doc.id, agent_name=agent_name, status=status, log=log))
        db.commit()

    print(f"Successfully seeded 200 documents, 40 vendors, and multi-year fraud analytics.")
