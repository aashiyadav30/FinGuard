# FinGuard — API Reference

> **Base URL**: `http://localhost:8000`  
> **API Version**: 1.0.0  
> **Framework**: FastAPI (Python)  
> **Authentication**: None (CORS open — production should add bearer token middleware)

All request and response bodies use `application/json` unless stated otherwise.

---

## API Groups

| Group | Endpoints |
|---|---|
| [System](#1-system) | `GET /` |
| [Upload](#2-upload-api) | `POST /api/upload` |
| [Analysis](#3-analysis-api) | `POST /api/analyze`, `GET /api/stream/{job_id}`, `GET /api/analysis/{document_id}` |
| [Dashboard](#4-dashboard-api) | `GET /api/dashboard` |
| [Reports](#5-reports-api) | `GET /api/reports` |

---

## 1. System

### `GET /`

Health check endpoint.

**Response**

```json
{
  "status": "online",
  "service": "FinGuard API",
  "version": "1.0.0"
}
```

---

## 2. Upload API

### `POST /api/upload`

Upload a financial document (PDF, image, or text file) for ingestion and OCR processing.

**Request**

- **Content-Type**: `multipart/form-data`

| Field | Type | Required | Description |
|---|---|---|---|
| `file` | File | ✅ | The document file to upload (PDF, PNG, JPG, TXT) |
| `doc_type` | string | ❌ | Explicit document type override. Values: `Invoice`, `Purchase Order`, `Bank Statement`, `Receipt`, `Contract`. Defaults to `Invoice` if omitted or matches OCR-inferred type. |

**Success Response** — `200 OK`

```json
{
  "document_id": "DOC-2026-0417",
  "filename": "orbit_invoice_apr2026.pdf",
  "doc_type": "Invoice",
  "vendor": "Orbit Traders Pvt. Ltd.",
  "amount": 485200.0,
  "status": "uploaded"
}
```

| Field | Type | Description |
|---|---|---|
| `document_id` | string | Unique ID in format `DOC-2026-XXXX` — used for all subsequent API calls |
| `filename` | string | Original uploaded filename |
| `doc_type` | string | Resolved document classification |
| `vendor` | string | Vendor name extracted by OCR service |
| `amount` | float | Total amount extracted by OCR (₹) |
| `status` | string | Always `"uploaded"` on success |

**Error Response** — `500 Internal Server Error`

```json
{
  "detail": "Upload failed: <error message>"
}
```

**Related Database Tables**: `documents`  
**Related Services**: `services/ocr_service.py` — `extract_text_and_metadata()`  
**Related Agent**: None (OCR only at upload time; analysis triggered separately)

---

## 3. Analysis API

### `POST /api/analyze`

Registers a new analysis job for a previously uploaded document. Returns a `job_id` for SSE streaming.

**Request Body** — `application/json`

```json
{
  "document_id": "DOC-2026-0417"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `document_id` | string | ✅ | The document ID returned by `/api/upload` |

**Success Response** — `200 OK`

```json
{
  "job_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "document_id": "DOC-2026-0417",
  "status": "started"
}
```

| Field | Type | Description |
|---|---|---|
| `job_id` | string | UUID v4 — use this to open the SSE stream |
| `document_id` | string | The document being analyzed |
| `status` | string | Always `"started"` |

**Error Responses**

| Status | Detail |
|---|---|
| `400` | `"document_id is required"` |
| `404` | `"Document not found"` |

**Related Database Tables**: `documents`  
**Related Services**: `langgraph/workflow.py`  
**Related Agents**: All 4 agents (triggered via SSE stream)

---

### `GET /api/stream/{job_id}`

Opens a Server-Sent Events (SSE) stream for real-time agent execution progress. Each event is a JSON-encoded agent log entry.

**Path Parameters**

| Parameter | Type | Description |
|---|---|---|
| `job_id` | string | The job UUID returned by `POST /api/analyze`. Fallback: if `job_id` is not found in the active jobs map, it is treated directly as `document_id`. |

**Response** — `text/event-stream`

Each SSE line follows the format:
```
data: {json}\n\n
```

**Event Object Structure**

```json
{
  "agent_id": 2,
  "agent_name": "Fraud Detection Agent",
  "status": "running",
  "log": "Cross-referencing invoice #ORB/2026/00417 against database records...",
  "progress": 45
}
```

| Field | Type | Description |
|---|---|---|
| `agent_id` | int | Agent number (1–4) |
| `agent_name` | string | Agent display name |
| `status` | string | `"running"` or `"completed"` |
| `log` | string | Human-readable execution log entry |
| `progress` | int | Overall pipeline progress percentage (0–100) |

**Terminal Completion Event**

```json
{
  "event": "complete",
  "document_id": "DOC-2026-0417"
}
```

**Event Sequence** (in order)

| Agent | Events |
|---|---|
| Agent 1: Document Intelligence | OCR loading, text extraction, entity classification logs → `progress: 10–25` |
| Agent 2: Fraud Investigation | Rule checks, duplicate match, bank change detection → `progress: 30–50` |
| Agent 3: Risk Assessment | Exposure calculation, risk level assignment → `progress: 60–75` |
| Agent 4: Decision & Compliance | Policy evaluation, decision generation, report signing → `progress: 85–100` |
| Complete | `{event: "complete", document_id}` |

**Related Database Tables**: `documents`, `analysis`, `agent_logs`  
**Related Services**: `langgraph/workflow.py` — `execute_workflow_generator()`  
**Related Agents**: Agents 1, 2, 3, 4

---

### `GET /api/analysis/{document_id}`

Retrieves the complete analysis result for a document after the SSE stream completes.

**Path Parameters**

| Parameter | Type | Description |
|---|---|---|
| `document_id` | string | Document ID (e.g., `DOC-2026-0417`) |

**Success Response** — `200 OK`

```json
{
  "id": "DOC-2026-0417",
  "fileName": "orbit_invoice_apr2026.pdf",
  "docType": "Invoice",
  "vendor": "Orbit Traders Pvt. Ltd.",
  "invoiceNumber": "ORB/2026/00417",
  "amount": 485200.0,
  "gstin": "29ABCDE1234F1Z5",
  "invoiceDate": "2026-04-12",
  "uploadedAt": "2026-07-30 22:45",
  "riskScore": 88,
  "fraudProbability": 83,
  "confidence": 94,
  "riskLevel": "high",
  "decision": "Reject",
  "financialExposure": 485200.0,
  "reviewedBy": "System (Auto)",
  "status": "Under Investigation",
  "entities": [
    { "label": "Vendor", "value": "Orbit Traders Pvt. Ltd." },
    { "label": "Invoice No.", "value": "ORB/2026/00417" },
    { "label": "Amount", "value": "₹ 4,85,200.00" },
    { "label": "GSTIN", "value": "29ABCDE1234F1Z5" },
    { "label": "Invoice Date", "value": "2026-04-12" },
    { "label": "Bank Details", "value": "HDFC Bank · A/C 9876XXXX12" }
  ],
  "detectedRisks": [
    {
      "id": "r1",
      "title": "Duplicate Invoice Detected",
      "severity": "high",
      "description": "Near-identical to invoice ORB/2026/00391 submitted recently."
    },
    {
      "id": "r2",
      "title": "Vendor Bank Account Change",
      "severity": "high",
      "description": "Beneficiary bank account modified 3 days before document submission."
    }
  ],
  "aiExplanation": "This invoice exhibits high-confidence anomaly patterns including Duplicate Invoice, Vendor Bank Account Change. Combined with recent account modifications and total variance relative to purchase orders, these signals strongly indicate an attempted duplicate disbursement or document manipulation, triggering a policy action of REJECT.",
  "recommendations": [
    "Reject/Freeze payment for Invoice from vendor Orbit Traders Pvt. Ltd.",
    "Escalate to the Financial Investigation Unit and Legal team for vendor review.",
    "Request verified bank documentation and revised tax filings before reinstating vendor."
  ],
  "agentLogs": [
    {
      "agent_name": "Document Understanding Agent",
      "status": "running",
      "log": "Loading document into PyMuPDF OCR pipeline..."
    }
  ]
}
```

**Response Field Reference**

| Field | Type | Description |
|---|---|---|
| `id` | string | Document ID |
| `fileName` | string | Original filename |
| `docType` | string | Classified document type |
| `vendor` | string | Vendor name from OCR |
| `invoiceNumber` | string | Invoice/PO/Reference number |
| `amount` | float | Document total amount (₹) |
| `gstin` | string | GSTIN registration number |
| `invoiceDate` | string | Invoice issue date (YYYY-MM-DD) |
| `uploadedAt` | string | Upload timestamp |
| `riskScore` | int | 0–100 composite risk score |
| `fraudProbability` | int | 0–99 estimated fraud probability % |
| `confidence` | int | Agent confidence rating (%) |
| `riskLevel` | string | `"low"`, `"medium"`, or `"high"` |
| `decision` | string | `"Approve"`, `"Reject"`, `"Manual Review"`, or `"Escalate"` |
| `financialExposure` | float | Estimated ₹ amount at risk |
| `reviewedBy` | string | `"System (Auto)"` |
| `status` | string | `"Under Investigation"`, `"Pending Review"`, or `"Processed"` |
| `entities` | array | Structured key-value entity pairs |
| `detectedRisks` | array | Fraud risk objects with id, title, severity, description |
| `aiExplanation` | string | AI-generated executive summary |
| `recommendations` | array | Actionable compliance recommendations |
| `agentLogs` | array | Per-step agent execution log entries |

**Error Response** — `404 Not Found`

```json
{
  "detail": "Document not found"
}
```

**Related Database Tables**: `documents`, `analysis`, `agent_logs`  
**Related Agents**: All 4 agents (output consumed here)

---

## 4. Dashboard API

### `GET /api/dashboard`

Returns aggregated financial intelligence metrics for the dashboard.

**Response** — `200 OK`

```json
{
  "stats": [
    { "key": "processed", "label": "Documents Processed", "value": "210", "delta": "+4.2%", "trend": "up" },
    { "key": "high", "label": "High Risk Documents", "value": "41", "delta": "+1.1%", "trend": "up" },
    { "key": "medium", "label": "Medium Risk", "value": "31", "delta": "-0.6%", "trend": "down" },
    { "key": "low", "label": "Low Risk", "value": "138", "delta": "+3.4%", "trend": "up" },
    { "key": "prevented", "label": "Fraud Prevented", "value": "₹ 4.29 Cr", "delta": "+12.8%", "trend": "up" },
    { "key": "pending", "label": "Pending Reviews", "value": "31", "delta": "-9.0%", "trend": "down" }
  ],
  "fraud_trend": [
    { "month": "Jan", "detected": 65, "prevented": 56 },
    { "month": "Feb", "detected": 58, "prevented": 51 }
  ],
  "risk_distribution": [
    { "name": "Low Risk", "value": 138, "color": "var(--success)" },
    { "name": "Medium Risk", "value": 31, "color": "var(--warning)" },
    { "name": "High Risk", "value": 41, "color": "var(--danger)" }
  ],
  "vendor_analysis": [
    { "vendor": "Orbit Traders Pvt. Ltd.", "flagged": 12, "total": 15 }
  ],
  "common_fraud_types": [
    { "type": "Duplicate Invoice", "count": 38 }
  ],
  "recent_activities": [
    {
      "id": 1,
      "text": "Invoice from Orbit Traders Pvt. Ltd. - Reject (HIGH Risk).",
      "level": "high",
      "time": "Just now"
    }
  ],
  "metrics_extra": {
    "avg_investigation_time": "1.8 sec",
    "processed_today": 42,
    "potential_money_saved": "₹ 4.29 Cr"
  }
}
```

**Response Field Reference**

| Field | Type | Description |
|---|---|---|
| `stats` | array | 6 KPI stat cards with key, label, value, delta, trend |
| `fraud_trend` | array | Monthly detected vs prevented counts (Jan–Aug) |
| `risk_distribution` | array | Pie chart data: name, value, CSS color variable |
| `vendor_analysis` | array | Top 6 vendors ranked by flagged document count |
| `common_fraud_types` | array | Top 5 fraud reason types with frequency count |
| `recent_activities` | array | Last 5 document actions with risk level and relative time |
| `metrics_extra` | object | avg_investigation_time, processed_today, potential_money_saved |

**Related Database Tables**: `documents`, `analysis`  
**Related Services**: None (pure SQL aggregation)

---

## 5. Reports API

### `GET /api/reports`

Returns the complete list of all investigated documents with their analysis results.

**Response** — `200 OK` — Array of report objects

```json
[
  {
    "id": "DOC-2026-0417",
    "fileName": "orbit_invoice_apr2026.pdf",
    "docType": "Invoice",
    "vendor": "Orbit Traders Pvt. Ltd.",
    "invoiceNumber": "ORB/2026/00417",
    "amount": 485200.0,
    "gstin": "29ABCDE1234F1Z5",
    "invoiceDate": "2026-04-12",
    "uploadedAt": "2026-07-30 22:45",
    "riskScore": 88,
    "fraudProbability": 83,
    "confidence": 94,
    "riskLevel": "high",
    "decision": "Reject",
    "financialExposure": 485200.0,
    "reviewedBy": "System (Auto)",
    "status": "Under Investigation",
    "entities": [...],
    "detectedRisks": [...],
    "aiExplanation": "...",
    "recommendations": [...]
  }
]
```

> Each array item has the same field structure as the `GET /api/analysis/{document_id}` response, minus `agentLogs`.

**Related Database Tables**: `documents`, `analysis`  
**Related Services**: None (direct DB query)

---

## Error Response Format

All FastAPI error responses follow the standard detail format:

```json
{
  "detail": "Human-readable error description"
}
```

| HTTP Status | Meaning |
|---|---|
| `400` | Bad Request — missing required field |
| `404` | Not Found — document or job does not exist |
| `500` | Internal Server Error — file I/O, DB, or processing failure |
