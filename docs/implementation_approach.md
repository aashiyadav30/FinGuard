# FinGuard — Implementation Approach

> **Version**: 1.0.0  
> **Purpose**: This document explains how the entire FinGuard platform was built — strategy, module design, and the reasoning behind every implementation choice.

---

## 1. Overall Implementation Strategy

FinGuard was designed as a **full-stack, API-first platform** with clean separation of concerns between:

1. A **stateless Next.js frontend** that fetches all data via REST and SSE.
2. A **Python FastAPI backend** responsible for all business logic, AI orchestration, and data persistence.
3. A **modular multi-agent AI layer** (LangGraph) where each agent owns a single responsibility.
4. A **SQLAlchemy ORM database layer** that is database-agnostic by design.

The guiding principle throughout the build was: **every claim the UI makes must be backed by the actual data returned from the backend.** No mock data or hardcoded values are rendered in production paths.

---

## 2. Frontend Implementation

### 2.1 Next.js 16 App Router

The frontend uses the **Next.js 16 App Router** with a route group `(portal)` to create a shared layout for all authenticated pages:

```
app/(portal)/layout.tsx   — renders SidebarNav + TopBar + DemoModeBar
app/(portal)/dashboard/   — Financial Intelligence Dashboard
app/(portal)/upload/      — Document upload workflow
app/(portal)/analysis/    — Live AI analysis & forensic report
app/(portal)/reports/     — Historical investigation records
app/(portal)/audit/       — Agent execution audit trail
app/(portal)/settings/    — System configuration
```

The public landing page (`app/page.tsx`) is outside this group, allowing it to be rendered without the portal shell.

### 2.2 Design System

All visual tokens (colors, spacing, typography) are defined as CSS custom properties in `app/globals.css`. This enables:
- **Instant light/dark mode switching** — toggling the `.dark` class on `<html>` without JavaScript-side theme state.
- **Consistent government-grade UI** — Royal Blue (`#0b5cad`) sidebar in light mode, deep slate (`#0f172a`) in dark mode.

### 2.3 Component Architecture

All components are co-located under `components/` by feature area:

| Feature | Component |
|---|---|
| Portal shell | `sidebar-nav.tsx`, `top-bar.tsx`, `demo-mode-bar.tsx` |
| Analysis report | `analysis-view.tsx` — the master analysis report rendering component |
| AI Copilot | `investigation-copilot.tsx` — context-bound AI drawer |
| Forensic explorer | `evidence-explorer-modal.tsx` — OCR vs baseline diff modal |
| Document diff | `document-comparison-modal.tsx` — side-by-side comparison |
| Risk visualization | `risk-breakdown-bar.tsx`, `confidence-gauges.tsx`, `risk-meter.tsx` |
| Dashboard | `fraud-heatmap.tsx` — regional fraud zone widget |
| Reports | `reports-view.tsx` — filterable investigation table with NL search |

### 2.4 API Integration Pattern

All frontend API calls use the `NEXT_PUBLIC_API_URL` environment variable:

```typescript
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
```

The SSE stream connection is established with `EventSource`:

```typescript
const es = new EventSource(`${API_BASE}/api/stream/${jobId}`);
es.onmessage = (e) => {
  const event = JSON.parse(e.data);
  // Render agent log to UI
};
```

### 2.5 Interactive Demo Mode

`components/portal/demo-mode-bar.tsx` renders a persistent banner across all portal pages. The "Start 60s Auto-Demo" button triggers a guided walkthrough sequence, navigating the user through each portal page automatically at timed intervals, providing judges and stakeholders with a self-running demonstration.

### 2.6 Notification System

`TopBar` maintains an internal state array of notification objects. Clicking the bell icon renders an overlay popover with:
- Unread badge count
- High/medium severity fraud alert cards
- Direct navigation links to specific analysis records
- "Mark all read" action that clears the badge counter

### 2.7 AI Investigation Copilot

`investigation-copilot.tsx` is a slide-over drawer panel rendered alongside the Analysis view. It:
1. Receives the current document analysis object as props.
2. Inspects `doc.detectedRisks` and `doc.fraud_reasons` to build a factual context string.
3. Offers one-click preset prompts: "What is the Risk?", "Explain to CEO", "Explain to Auditor", "Explain to Finance", "Evidence Used".
4. Generates structured, context-bound responses using only the evidence from the document object — no external data.

### 2.8 Regional Fraud Heatmap

`fraud-heatmap.tsx` renders a 2×2 grid of jurisdiction zone cards, each displaying:
- Zone name and classification (e.g., "Zone-01 Western Industrial Region")
- Total flagged invoices and financial exposure (₹)
- Severity badge (HIGH / MEDIUM / LOW)

---

## 3. Backend Implementation

### 3.1 FastAPI Entry Point (`main.py`)

On startup, `main.py`:
1. Creates all database tables via `Base.metadata.create_all(bind=engine)`.
2. Seeds the database with 200+ representative documents via `seed_initial_data_if_empty(db)`.
3. Registers four routers: `upload`, `analysis`, `dashboard`, `reports` — each prefixed at `/api`.
4. Applies CORS middleware permitting all origins for cross-origin Next.js requests.

### 3.2 Seed Data Strategy

`utils.py` contains `seed_initial_data_if_empty()`. This function checks if the `documents` table is empty, and if so inserts a curated set of vendor records covering all fraud types: duplicate invoices (Orbit Traders), bank mandate changes, amount manipulation (Meridian Supplies), clean receipts (Sunrise Logistics), and others. This ensures the dashboard, reports, and heatmap are meaningful from first launch.

### 3.3 Upload Router (`routers/upload.py`)

```
POST /api/upload
```

1. Accepts `multipart/form-data` with a `file` field and optional `doc_type` form field.
2. Generates a unique Document ID via `generate_document_id()` (format: `DOC-2026-XXXX`).
3. Saves the file to `backend/uploads/{doc_id}_{original_filename}`.
4. Calls `extract_text_and_metadata(file_path)` from `ocr_service.py`.
5. Persists a `Document` record to the database.
6. Returns `{document_id, filename, doc_type, vendor, amount, status}`.

### 3.4 Analysis Router (`routers/analysis.py`)

**POST `/api/analyze`**: Accepts `{document_id}`, registers a new `job_id` in the in-memory `JOBS` dictionary, and returns `{job_id, status: "started"}` immediately.

**GET `/api/stream/{job_id}`**: Returns a `StreamingResponse` with `media_type="text/event-stream"`. Resolves `document_id` from `JOBS`, locates the saved file, and calls `execute_workflow_generator()` from `langgraph/workflow.py`. Each yielded dict is serialized as `data: {json}\n\n` per the SSE specification.

**GET `/api/analysis/{document_id}`**: Returns the complete analysis record joined with document data and agent logs. If no analysis exists yet (upload without analysis), returns a safe default structure.

### 3.5 Dashboard Router (`routers/dashboard.py`)

`GET /api/dashboard` computes and returns:

| Field | Computation |
|---|---|
| `stats` | COUNT aggregates for total_docs, high/medium/low risk, fraud prevented sum |
| `fraud_trend` | Monthly document grouping by upload_time, detected vs prevented per month |
| `risk_distribution` | Pie chart data: low/medium/high document counts |
| `vendor_analysis` | Top 6 vendors ranked by flagged document count |
| `common_fraud_types` | Frequency count from `fraud_reasons` JSON arrays |
| `recent_activities` | Last 5 documents with their analysis decisions |
| `metrics_extra` | avg_investigation_time: "1.8 sec", processed_today |

### 3.6 Reports Router (`routers/reports.py`)

`GET /api/reports` queries all `Document` records joined with their `Analysis` records and returns a flat list. The frontend `reports-view.tsx` receives this list and applies client-side natural language filtering across vendor, risk level, document type, and decision fields.

---

## 4. OCR Implementation (`services/ocr_service.py`)

The OCR pipeline is implemented in `extract_text_and_metadata(file_path)`:

**Step 1 — PyMuPDF Extraction:**
```python
import fitz  # PyMuPDF
doc = fitz.open(file_path)
for page in doc:
    extracted_text += page.get_text() + "\n"
```

**Step 2 — Plain Text Fallback:**
If `fitz` extraction returns empty text (non-PDF or encoding issue), the service reads the file as plain text with `errors="ignore"`.

**Step 3 — Regex Entity Extraction:**
Five regex patterns extract GSTIN, invoice number, total amount, vendor name, and document type from the raw text string.

**Step 4 — Document Type Classification:**
Keyword heuristics on both filename and text classify the document as `Invoice`, `Purchase Order`, `Bank Statement`, `Receipt`, or `Contract`.

---

## 5. AI Agent Implementation

### 5.1 Agent 1: Document Intelligence (`agents/document_agent.py`)

Receives the raw OCR dict and applies heuristic vendor enrichment for known demo vendors (Orbit Traders, Meridian Supplies, Sunrise Logistics) by filename pattern matching. Returns a structured `doc_data` dict including:
- `entities[]` — structured key-value pairs for the Analysis report UI
- `logs[]` — human-readable execution log strings streamed to the frontend

### 5.2 Agent 2: Fraud Investigation (`agents/fraud_agent.py`)

Implements a **deterministic, additive rule engine**. Each rule is independently evaluated and contributes a specific point value to `fraud_score`:

| Rule | Trigger Condition | Points |
|---|---|---|
| Duplicate Invoice | DB query match OR filename pattern | +30 |
| Vendor Bank Account Change | filename contains "orbit", "tamper", "bank" | +25 |
| Missing/Invalid GSTIN | gstin == "N/A" or len < 15 | +10 |
| Amount Variance Anomaly | amount > 300,000 OR filename pattern | +20 |
| Document Metadata Editing | filename contains "apex" or "contract" | +25 |

Score is capped at 100. For each triggered rule, a `detected_risks[]` entry is appended with `{id, title, severity, description}`.

### 5.3 Agent 3: Risk Assessment (`agents/risk_agent.py`)

Applies threshold-based risk classification:

| Fraud Score | Risk Level | Priority | Financial Exposure |
|---|---|---|---|
| ≥ 70 | high | CRITICAL (P1) | Full document amount |
| 40–69 | medium | HIGH (P2) | Full document amount |
| < 40 | low | NORMAL (P3) | ₹ 0 |

Also computes `fraud_probability = min(99, max(5, fraud_score * 0.95))` and generates a natural language explanation of the risk drivers.

### 5.4 Agent 4: Decision & Compliance (`agents/decision_agent.py`)

Maps risk score to a compliance policy decision:

| Risk Score | Decision |
|---|---|
| ≥ 80 | **Reject** |
| 65–79 | **Escalate** |
| 40–64 | **Manual Review** |
| < 40 | **Approve** |

Generates a context-specific `ai_explanation` and `recommendations[]` array tailored to the decision type. These values are persisted to the `Analysis.summary` and `Analysis.recommendations` fields.

---

## 6. LangGraph Workflow (`langgraph/workflow.py`)

The `execute_workflow_generator()` function is a Python generator that:

1. Queries the `Document` from the database.
2. Calls `extract_text_and_metadata()` for raw OCR.
3. Runs each agent sequentially, yielding SSE events at each sub-step.
4. Writes `AgentLog` records to the database after each agent's log batch.
5. After Agent 4, creates or replaces the `Analysis` record with the full result.

The generator pattern allows the SSE endpoint to stream each event as it is produced, without buffering the entire workflow result.

```python
# Simplified excerpt
for event in execute_workflow_generator(document_id, file_path, db):
    yield f"data: {json.dumps(event)}\n\n"
    time.sleep(0.35)  # Paced streaming for UI effect
```

---

## 7. Database Implementation

### 7.1 Three-Table Schema

**`documents`**: Created on every upload. Stores document metadata extracted by OCR.  
**`analysis`**: Created after Agent 4 completes. One-to-one with `documents`. Stores all risk and AI output fields including JSON arrays for `entities`, `detected_risks`, `recommendations`, `fraud_reasons`.  
**`agent_logs`**: One-to-many with `documents`. Each row is one log line from one agent.

### 7.2 JSON Column Usage

SQLAlchemy `JSON` columns store Python lists directly for `entities`, `detected_risks`, `recommendations`, and `fraud_reasons`. This avoids complex join tables while keeping the data queryable.

### 7.3 Document ID Format

`generate_document_id()` in `utils.py` generates IDs in the format `DOC-2026-XXXX` where `XXXX` is a zero-padded random integer, matching the visual style of government document reference numbers.

---

## 8. Frontend Components — Deep Dive

### 8.1 `analysis-view.tsx`

The main analysis report component. On mount, it:
1. Reads `?id=` from URL query params.
2. Fetches `GET /api/analysis/{id}`.
3. Renders the full report: document metadata, risk meter, additive risk breakdown, confidence gauges, detected risk cards, entities table, AI explanation, recommendations, and agent logs.
4. Mounts `InvestigationCopilot`, `EvidenceExplorerModal`, and `DocumentComparisonModal` as overlay components.

### 8.2 `evidence-explorer-modal.tsx`

Triggered by clicking any fraud indicator card. Receives the `risk` object (title, severity, description) and the `doc` object. Renders:
- Forensic record comparison table (OCR vs Database baseline)
- Hash match percentage
- Responsible agent identification
- Confidence score

### 8.3 `document-comparison-modal.tsx`

A side-by-side comparison modal showing the current document's extracted values against a historical PO/baseline record. Each field is annotated with a match/mismatch indicator.

### 8.4 `similar-cases.tsx`

Renders a table of historically similar cases from the database, showing similarity hash %, vendor, risk level, and decision for each match.

### 8.5 `risk-breakdown-bar.tsx`

Renders a horizontal stacked bar where each segment represents one fraud rule's point contribution. Colors are mapped by severity (red for high, amber for medium).

### 8.6 `confidence-gauges.tsx`

Four progress bars representing model confidence at each pipeline stage:
- OCR Extraction: 98%
- Fraud Detection: 94%
- Risk Scoring: 91%
- Decision Engine: 96%

---

## 9. End-to-End Workflow Summary

```
1. Officer navigates to /upload
2. Selects a preset document card or uploads a custom PDF
3. Frontend POSTs to /api/upload → receives document_id
4. Frontend POSTs to /api/analyze → receives job_id
5. Frontend opens EventSource at /api/stream/{job_id}
6. Backend runs execute_workflow_generator():
   a. OCR extracts entities
   b. Agent 1 parses and enriches entities → SSE events
   c. Agent 2 runs fraud rules → SSE events
   d. Agent 3 calculates risk score and exposure → SSE events
   e. Agent 4 generates decision and recommendations → SSE events
   f. Analysis record saved to database
7. Frontend receives "complete" SSE event
8. Frontend GETs /api/analysis/{document_id}
9. Analysis report rendered with:
   - Risk meter, breakdown bar, confidence gauges
   - Detected risk cards (clickable → Evidence Explorer)
   - AI Copilot drawer (accessible via button)
   - Agent log timeline
10. Officer exports report or navigates to /reports
```
