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
graph TD
    subgraph Frontend["User Browser & Portal"]
        UI["Next.js 16 Portal"]
        LP["Landing Page"]
        DB["Dashboard Page"]
        UP["Upload Page"]
        AN["Analysis Page"]
        RP["Reports Page"]
    end

    subgraph Backend["FastAPI REST Services"]
        MAIN["main.py Entry"]
        R_UP["POST /api/upload"]
        R_AN["POST /api/analyze"]
        R_ST["GET /api/stream"]
        R_DOC["GET /api/analysis"]
        R_DB["GET /api/dashboard"]
        R_RP["GET /api/reports"]
    end

    subgraph AI["LangGraph AI Engine"]
        WF["LangGraph Workflow"]
        A1["Agent 1: Document Intelligence"]
        A2["Agent 2: Fraud Investigation"]
        A3["Agent 3: Risk Assessment"]
        A4["Agent 4: Decision & Compliance"]
    end

    subgraph Storage["Services & Database"]
        OCR["PyMuPDF OCR Service"]
        DOC_T[("documents Table")]
        ANA_T[("analysis Table")]
        LOG_T[("agent_logs Table")]
    end

    UI --> LP & DB & UP & AN & RP
    UP --> R_UP --> OCR --> DOC_T
    AN --> R_AN --> WF
    WF --> A1 --> A2 --> A3 --> A4
    A1 & A2 & A3 & A4 --> LOG_T
    A4 --> ANA_T
    R_ST -.-> AN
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

---

## 5. Database Architecture

### 5.1 Entity Relationship Diagram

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

---

## 6. AI Architecture

### 6.1 Agent Pipeline

```mermaid
flowchart LR
    OCR["PyMuPDF OCR"] --> A1["Agent 1: Document Intelligence"]
    A1 --> A2["Agent 2: Fraud Investigation"]
    A2 --> A3["Agent 3: Risk Assessment"]
    A3 --> A4["Agent 4: Decision & Compliance"]
    A4 --> DB[("Database")]
    A1 & A2 & A3 & A4 -.- UI["Frontend Portal"]
```

---

## 7. OCR Pipeline

```mermaid
flowchart TD
    FILE["Uploaded PDF File"]
    FITZ["PyMuPDF fitz Parser"]
    TEXT["Raw Text Extraction"]
    REGEX["Regex Entity Parser"]
    RESULT["Structured Dict"]

    FILE --> FITZ --> TEXT --> REGEX --> RESULT
```
