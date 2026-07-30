# FinGuard — System Architecture

> **Version**: 1.0.0  
> **Platform**: Financial Fraud Detection & Audit Intelligence Platform  
> **Stack**: Next.js 16 · FastAPI (Python 3.14) · LangGraph · PyMuPDF · SQLAlchemy

---

## 1. High-Level System Overview

FinGuard is a full-stack AI financial fraud investigation platform. It combines a modern Next.js 16 frontend portal with a Python FastAPI backend, a four-agent LangGraph orchestration engine, a PyMuPDF OCR pipeline, and a SQLAlchemy-backed relational database.

The platform accepts financial documents (invoices, purchase orders, bank statements, receipts, contracts), processes them through a sequential multi-agent AI workflow, and produces auditable fraud risk assessments with supporting forensic evidence.

---

## 2. Component Interaction Map

```mermaid
graph TB
    subgraph "User Browser"
        UI[Next.js 16 Portal]
    end

    subgraph "Frontend — app/"
        LP[Landing Page]
        DB[Dashboard /dashboard]
        UP[Upload /upload]
        AN[Analysis /analysis]
        RP[Reports /reports]
        AU[Audit /audit]
        ST[Settings /settings]
    end

    subgraph "Backend — FastAPI"
        MAIN[main.py — App Entry]
        R_UP[/api/upload]
        R_AN[/api/analyze]
        R_ST[/api/stream/:job_id]
        R_DOC[/api/analysis/:doc_id]
        R_DB[/api/dashboard]
        R_RP[/api/reports]
    end

    subgraph "AI Engine"
        WF[LangGraph Workflow]
        A1[Agent 1: Document Intelligence]
        A2[Agent 2: Fraud Investigation]
        A3[Agent 3: Risk Assessment]
        A4[Agent 4: Decision & Compliance]
    end

    subgraph "Services"
        OCR[PyMuPDF OCR Service]
    end

    subgraph "Database — SQLAlchemy"
        DOC_T[(documents)]
        ANA_T[(analysis)]
        LOG_T[(agent_logs)]
    end

    UI --> LP & DB & UP & AN & RP & AU & ST
    UP --> R_UP --> OCR --> DOC_T
    AN --> R_AN --> WF
    WF --> A1 --> A2 --> A3 --> A4
    A1 & A2 & A3 & A4 --> LOG_T
    A4 --> ANA_T
    R_ST --SSE Stream--> AN
    R_DOC --> ANA_T & DOC_T
    R_DB --> DOC_T & ANA_T
    R_RP --> DOC_T & ANA_T
```

---

## 3. Frontend Architecture

### 3.1 Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| Next.js | 16.2.6 | App Router, SSR, Turbopack |
| React | 19 | UI Component Runtime |
| TypeScript | 5.7.3 | Type Safety |
| Tailwind CSS | 4.3.3 | Utility-First Styling |
| Recharts | 3.10.1 | Data Visualization |
| Lucide React | 1.16.0 | Icon Library |
| class-variance-authority | 0.7.1 | Variant Management |
| clsx + tailwind-merge | latest | Conditional Classes |

### 3.2 Directory Structure

```
app/
├── layout.tsx              # Root HTML layout, metadata, fonts
├── globals.css             # Design tokens, light/dark theme variables
├── page.tsx                # Public landing page
└── (portal)/               # Authenticated portal route group
    ├── layout.tsx          # Portal shell (Sidebar + TopBar + DemoBar)
    ├── dashboard/page.tsx  # Financial Intelligence Dashboard
    ├── upload/page.tsx     # Document upload with preset cards
    ├── analysis/page.tsx   # Live AI analysis & forensic view
    ├── reports/page.tsx    # Historical investigation records
    ├── audit/page.tsx      # Agent audit trail logs
    └── settings/page.tsx   # System configuration

components/
├── portal/
│   ├── top-bar.tsx              # TopBar: branding, notifications, theme toggle
│   ├── sidebar-nav.tsx          # Sticky sidebar navigation
│   └── demo-mode-bar.tsx        # Interactive Demo Mode banner
├── analysis/
│   ├── analysis-view.tsx        # Main Analysis Report component
│   ├── investigation-copilot.tsx # AI Investigation Copilot drawer
│   ├── evidence-explorer-modal.tsx  # Digital Forensic Evidence Explorer
│   ├── document-comparison-modal.tsx # Side-by-side diff inspector
│   ├── similar-cases.tsx        # Historical similarity matcher
│   ├── risk-breakdown-bar.tsx   # Additive risk score bar
│   ├── confidence-gauges.tsx    # Multi-stage confidence meters
│   └── risk-meter.tsx           # Circular risk meter gauge
├── dashboard/
│   └── fraud-heatmap.tsx        # Regional fraud risk heatmap
├── reports/
│   └── reports-view.tsx         # Reports table with NL search
└── ui/                          # Shadcn-based primitive components
```

### 3.3 Theme System

`app/globals.css` defines CSS custom properties for both light and dark modes:

```css
/* Light mode */
:root {
  --background: #f8fafc;
  --card: #ffffff;
  --navy: #1e3a8a;
  --primary: #0b5cad;
  --danger: #dc2626;
  --success: #16a34a;
  --warning: #d97706;
}

/* Dark mode */
.dark {
  --background: #0b0f19;
  --card: #111827;
  --navy: #f8fafc;
  --foreground: #f8fafc;
}
```

The theme toggle in `TopBar` applies `.dark` to `<html>` on click, switching the entire application theme without page reload.

---

## 4. Backend Architecture

### 4.1 Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| FastAPI | ≥0.110.0 | REST API framework |
| Uvicorn | ≥0.28.0 | ASGI server |
| SQLAlchemy | ≥2.0.28 | ORM / Database abstraction |
| PyMuPDF (fitz) | ≥1.23.26 | OCR text extraction |
| LangGraph | ≥0.0.26 | Agent orchestration |
| langchain-core | ≥0.1.30 | Agent reasoning primitives |
| Pydantic | ≥2.6.4 | Data validation |
| sse-starlette | ≥2.0.0 | Server-Sent Events streaming |
| psycopg2-binary | ≥2.9.9 | PostgreSQL driver |
| python-multipart | ≥0.0.9 | File upload parsing |

### 4.2 Directory Structure

```
backend/
├── main.py                  # FastAPI app entry — CORS, routers, DB init, seeding
├── utils.py                 # Document ID generator, seed data utility
├── requirements.txt         # Python dependencies
├── routers/
│   ├── upload.py            # POST /api/upload
│   ├── analysis.py          # POST /api/analyze, GET /api/stream/:job_id, GET /api/analysis/:id
│   ├── dashboard.py         # GET /api/dashboard
│   └── reports.py           # GET /api/reports
├── agents/
│   ├── document_agent.py    # Agent 1: OCR entity parsing
│   ├── fraud_agent.py       # Agent 2: Rule-based fraud detection
│   ├── risk_agent.py        # Agent 3: Risk score & financial exposure
│   └── decision_agent.py    # Agent 4: Decision & compliance
├── langgraph/
│   └── workflow.py          # LangGraph StateGraph orchestrator + SSE generator
├── services/
│   └── ocr_service.py       # PyMuPDF OCR + regex entity extraction
├── database/
│   ├── database.py          # SQLAlchemy engine, session factory
│   ├── models.py            # Document, Analysis, AgentLog ORM models
│   └── schemas.py           # Pydantic response schemas
└── uploads/                 # Persisted uploaded document files
```

### 4.3 Application Startup Sequence

```mermaid
sequenceDiagram
    participant Server
    participant main.py
    participant database.py
    participant utils.py

    Server->>main.py: uvicorn main:app
    main.py->>database.py: create_engine(), Base.metadata.create_all()
    main.py->>utils.py: seed_initial_data_if_empty(db)
    utils.py-->>main.py: 200+ seeded documents & analyses loaded
    main.py->>main.py: Register routers (upload, analysis, dashboard, reports)
    main.py->>main.py: Apply CORS middleware (allow_origins=*)
    main.py-->>Server: API ready on :8000
```

---

## 5. Database Architecture

### 5.1 Database Engine

```python
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./finguard.db")
```

- **Default**: SQLite (`finguard.db`) — zero-configuration for development and demos.
- **Production**: Set `DATABASE_URL` env var to a PostgreSQL connection string. SQLAlchemy handles dialect switching transparently.

### 5.2 Entity Relationship Diagram

```mermaid
erDiagram
    Document {
        string id PK
        string filename
        string vendor
        string invoice_number
        string gst
        float  amount
        string doc_type
        datetime upload_time
    }

    Analysis {
        int    id PK
        string document_id FK
        float  fraud_score
        float  risk_score
        string risk_level
        float  confidence
        float  fraud_probability
        string decision
        float  financial_exposure
        text   summary
        json   recommendations
        json   fraud_reasons
        json   entities
        json   detected_risks
    }

    AgentLog {
        int    id PK
        string document_id FK
        string agent_name
        string status
        text   log
        datetime timestamp
    }

    Document ||--o| Analysis : "has one"
    Document ||--o{ AgentLog : "has many"
```

### 5.3 Table Descriptions

| Table | Description |
|---|---|
| `documents` | Master record per uploaded file — vendor, invoice number, GSTIN, amount, document type |
| `analysis` | Complete AI assessment output — fraud score, risk level, decision, exposure, detected risks, entities |
| `agent_logs` | Per-step execution logs from each agent with timestamps for full audit trail |

---

## 6. AI Architecture

### 6.1 LangGraph Workflow State

```python
class WorkflowState(TypedDict):
    document_id: str
    file_path: str
    filename: str
    doc_data: Dict[str, Any]   # Output of Agent 1
    fraud_res: Dict[str, Any]  # Output of Agent 2
    risk_res: Dict[str, Any]   # Output of Agent 3
    decision_res: Dict[str, Any] # Output of Agent 4
```

### 6.2 Agent Pipeline

```mermaid
flowchart LR
    OCR[PyMuPDF OCR] --> A1
    A1[Agent 1\nDocument Intelligence] --> A2
    A2[Agent 2\nFraud Investigation] --> A3
    A3[Agent 3\nRisk Assessment] --> A4
    A4[Agent 4\nDecision & Compliance] --> DB[(Database)]
    A1 & A2 & A3 & A4 --SSE Events--> UI[Frontend Portal]
```

### 6.3 Agent Responsibilities

| Agent | Module | Input | Output |
|---|---|---|---|
| Agent 1: Document Intelligence | `document_agent.py` | file_path, raw OCR dict | vendor, invoice_number, gstin, amount, doc_type, bank_details, entities[], logs[] |
| Agent 2: Fraud Investigation | `fraud_agent.py` | doc_data, db session | fraud_score, confidence, fraud_reasons[], detected_risks[], logs[] |
| Agent 3: Risk Assessment | `risk_agent.py` | doc_data, fraud_res | risk_score, risk_level, priority, financial_exposure, fraud_probability, logs[] |
| Agent 4: Decision & Compliance | `decision_agent.py` | doc_data, fraud_res, risk_res | decision, ai_explanation, recommendations[], logs[] |

---

## 7. OCR Pipeline

```mermaid
flowchart TD
    FILE[Uploaded PDF/Image File]
    FITZ[PyMuPDF fitz.open]
    TEXT[Raw Text Extraction per Page]
    REGEX[Regex Entity Extraction]
    FALLBACK{Text Found?}
    PLAINTEXT[Plain Text Fallback Reader]
    RESULT[Structured Dict: vendor, invoice_number, gstin, amount, doc_type, text]

    FILE --> FITZ --> TEXT --> FALLBACK
    FALLBACK -- Yes --> REGEX
    FALLBACK -- No --> PLAINTEXT --> REGEX
    REGEX --> RESULT
```

**Entity Extraction Patterns:**
- **GSTIN**: `\b\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z0-9]{1}Z[A-Z0-9]{1}\b`
- **Invoice Number**: `(?:Invoice|PO|Receipt|Contract|No|Ref)[\s#:]*([A-Z0-9/\-]{4,20})`
- **Amount**: `(?:Total|Amount|INR|₹|Value)[\s:]*(?:₹|INR)?\s*([\d,]+(?:\.\d{2})?)`
- **Vendor**: `(?:Vendor|Supplier|From|Billed By)[\s:]*([A-Za-z0-9\s.,]+)`
- **Document Type**: Keyword inference from filename and text content

---

## 8. Request Lifecycle — End-to-End

```mermaid
sequenceDiagram
    participant Officer as Officer Browser
    participant FE as Next.js Frontend
    participant BE as FastAPI Backend
    participant OCR as OCR Service
    participant WF as LangGraph Workflow
    participant A1 as Agent 1
    participant A2 as Agent 2
    participant A3 as Agent 3
    participant A4 as Agent 4
    participant DB as SQLite Database

    Officer->>FE: Upload PDF file
    FE->>BE: POST /api/upload (multipart/form-data)
    BE->>OCR: extract_text_and_metadata(file_path)
    OCR-->>BE: {vendor, invoice_number, gstin, amount, doc_type}
    BE->>DB: INSERT Document record
    BE-->>FE: {document_id, status: "uploaded"}

    FE->>BE: POST /api/analyze {document_id}
    BE-->>FE: {job_id, status: "started"}

    FE->>BE: GET /api/stream/{job_id} (SSE connection)
    BE->>WF: execute_workflow_generator(document_id)
    WF->>A1: run_document_agent()
    A1-->>WF: doc_data + logs
    WF-->>FE: SSE event: Agent 1 progress
    WF->>A2: run_fraud_agent(doc_data, db)
    A2-->>WF: fraud_res + logs
    WF-->>FE: SSE event: Agent 2 progress
    WF->>A3: run_risk_agent(doc_data, fraud_res)
    A3-->>WF: risk_res + logs
    WF-->>FE: SSE event: Agent 3 progress
    WF->>A4: run_decision_agent(doc_data, fraud_res, risk_res)
    A4-->>WF: decision_res + logs
    WF-->>FE: SSE event: Agent 4 complete
    WF->>DB: INSERT Analysis + AgentLog records
    WF-->>FE: SSE event: {event: "complete"}

    FE->>BE: GET /api/analysis/{document_id}
    BE->>DB: Query Document + Analysis + AgentLogs
    BE-->>FE: Full analysis JSON
    FE->>Officer: Render Analysis Report UI
```

---

## 9. SSE Streaming Architecture

The `GET /api/stream/{job_id}` endpoint returns a `StreamingResponse` with `media_type="text/event-stream"`. Each SSE event is a JSON-encoded dict:

```json
{
  "agent_id": 2,
  "agent_name": "Fraud Detection Agent",
  "status": "running",
  "log": "Cross-referencing invoice #ORB/2026/00417 against database records...",
  "progress": 45
}
```

The frontend opens an `EventSource` connection and renders each log line into the live agent progress panel, with a 0.35s inter-event delay for visual streaming effect.

---

## 10. Dashboard Data Flow

```mermaid
flowchart LR
    DB[(SQLite)] --> DASH[GET /api/dashboard]
    DASH --> STATS[Stats Aggregation\ntotal_docs, high/medium/low risk counts]
    DASH --> TREND[Monthly Fraud Trend\nJan–Aug detected vs prevented]
    DASH --> VENDOR[Vendor Risk Ranking\nTop 6 by flagged count]
    DASH --> FRAUD_TYPES[Common Fraud Types\nfrom fraud_reasons JSON]
    DASH --> RECENT[Recent Activity Feed\nLast 5 documents]
    STATS & TREND & VENDOR & FRAUD_TYPES & RECENT --> FE[Next.js Dashboard Page]
```

---

## 11. Technology Stack Summary

| Layer | Technology | Version |
|---|---|---|
| Frontend Framework | Next.js | 16.2.6 |
| Frontend Language | TypeScript | 5.7.3 |
| Styling | Tailwind CSS | 4.3.3 |
| Data Visualization | Recharts | 3.10.1 |
| Backend Framework | FastAPI | ≥0.110.0 |
| Backend Language | Python | 3.14 |
| ASGI Server | Uvicorn | ≥0.28.0 |
| AI Orchestration | LangGraph | ≥0.0.26 |
| OCR Engine | PyMuPDF (fitz) | ≥1.23.26 |
| ORM | SQLAlchemy | ≥2.0.28 |
| Database (Dev) | SQLite | Built-in |
| Database (Prod) | PostgreSQL | ≥14 (via psycopg2) |
| Streaming | SSE (sse-starlette) | ≥2.0.0 |
| Validation | Pydantic | ≥2.6.4 |

---

## 12. Design Decisions

| Decision | Rationale |
|---|---|
| **Multi-Agent over single LLM prompt** | Isolates responsibilities, prevents context drift, enables deterministic rule-based scoring |
| **LangGraph StateGraph** | Enforces strict sequential state passing between agents with typed `WorkflowState` |
| **SSE over WebSockets** | SSE is unidirectional, simpler, HTTP-native, and perfect for streaming agent logs to the browser |
| **PyMuPDF for OCR** | Zero-dependency, fast, handles PDF text layers and raw text extraction without external API calls |
| **SQLAlchemy ORM** | Dialect-agnostic — same code works on SQLite (dev) and PostgreSQL (prod) |
| **Next.js App Router** | File-system routing, per-page layouts, React Server Components capability |
| **Additive Risk Scoring** | Transparent attribution — each rule contributes a specific point value, making scores fully explainable |
| **CSS Custom Properties for Theming** | Single-file theme switching without JavaScript bundle overhead |
