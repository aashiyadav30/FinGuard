# FinGuard — Financial Fraud Detection & Audit Intelligence Platform

<p align="center">
  <img src="https://img.shields.io/badge/Live_Demo-Online-success?style=for-the-badge&logo=render&logoColor=white" alt="Live Demo" />
  <img src="https://img.shields.io/badge/Next.js-16.2.6-black?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/FastAPI-0.110.0-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/LangGraph-Multi--Agent-blue?style=for-the-badge&logo=python&logoColor=white" alt="LangGraph" />
  <img src="https://img.shields.io/badge/PyMuPDF-OCR-orange?style=for-the-badge" alt="PyMuPDF OCR" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.3.3-38BDF8?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
</p>

---

## 🌐 Live Application
👉 **[FinGuard Web Portal](https://fin-guard-h1hw.onrender.com/)**

---

## 📌 Executive Summary

**FinGuard** is an enterprise-grade AI financial fraud investigation platform built for banks, government regulators, SMEs, and audit firms. It automates the detection of invoice fraud, vendor bank mandate tampering, GST discrepancies, and duplicate billing using a transparent, explainable, and fully auditable multi-agent AI workflow.

The platform replaces slow, error-prone manual document reviews with a **1.8-second automated investigation pipeline** that provides every compliance officer, statutory auditor, and finance manager with deterministic, evidence-backed fraud risk assessments.

---

## 🚨 Problem Statement

Financial fraud in procurement, invoicing, and vendor payments costs organizations billions of dollars annually. Current industry challenges include:

- **Manual Verification Bottlenecks**: Finance teams manually review thousands of invoices and purchase orders per month, causing audit fatigue and human oversight.
- **Duplicate & Near-Duplicate Billing**: Fraudulent vendors submit near-identical invoices across business units or billing cycles to exploit fragmented accounting systems.
- **Vendor Bank Account Tampering**: Beneficiary bank details are silently modified days prior to payment processing, redirecting funds to unverified accounts.
- **Black-Box AI Limitations**: Traditional machine learning models output opaque "High Risk" scores without evidence trails — making them inadmissible for statutory audits and court enforcement.

---

## ✨ Key Features & Capabilities

### 🔍 PyMuPDF OCR & Entity Extraction Engine
Instant text extraction and regex-based entity parsing for Vendor Name, GSTIN, Invoice Number, Total Amount, Issue Date, and Beneficiary Bank Account details across PDFs, receipts, purchase orders, bank statements, and contracts.

### 🤖 4-Agent LangGraph Orchestration Pipeline
A sequential multi-agent state graph where four specialized agents analyze each document step-by-step:
1. **Document Intelligence Agent**: Parses OCR text, classifies document type, and structures key-value entities.
2. **Fraud Investigation Agent**: Executes deterministic rule checks (+30 Duplicate Hash, +25 Bank Mandate Swap, +25 Tampering, +20 PO Variance, +10 GST Gap).
3. **Financial Risk Assessment Agent**: Calculates a 0–100 risk score, assigns severity level (`LOW`, `MEDIUM`, `HIGH`), and computes potential financial loss exposure (₹).
4. **Decision & Compliance Agent**: Determines policy verdict (`Approve`, `Reject`, `Manual Review`, `Escalate`), generates executive summaries, and outlines actionable recommendations.

### 📊 Additive Risk Score Breakdown
Eliminates black-box AI by explicitly attributing every risk point to a named forensic rule. Displayed as a segmented horizontal breakdown bar in the Analysis report for 100% audit transparency.

### ⚡ Live Server-Sent Events (SSE) Streaming
Streams live execution logs from each agent directly to the analyst's screen in real time (`GET /api/stream/{job_id}`), allowing officers to watch the investigation progress without page reloads.

### 🧑‍💼 Context-Aware AI Investigation Copilot
A slide-over investigative drawer bound strictly to document evidence (zero hallucination). Features one-click role presets:
- **What is the Risk?** — Plain-language risk summary
- **Explain to CEO** — Executive impact statement
- **Explain to Auditor** — Technical fraud evidence briefing
- **Explain to Finance** — Financial liability and payment hold recommendation
- **Evidence Used** — Forensic signals triggering each risk flag

### 🔬 Digital Forensic Evidence Explorer Modal
Triggered by clicking any detected risk card. Displays character-level OCR vs. Database baseline comparisons, document hash match %, responsible agent, and confidence rating.

### 🗺 Regional Fraud Risk Heatmap
Interactive 2×2 jurisdiction zone map visualizing regional risk concentration, flagged invoice counts, and total monetary exposure by zone.

### 📑 Side-by-Side Document Diff Inspector & Similar Cases Matcher
Compares current invoices against matched historical PO baselines and lists vector/hash similarity matches from the historical database.

### 🔎 Natural Language Investigation Search
Filters historical assessment records on `/reports` via free-text queries (e.g., *"Show high risk Orbit Traders invoices"*).

### 🎬 Interactive 60-Second Demo Mode
Automated guided walkthrough banner that navigates through the portal automatically for quick system demonstrations.

### 🎨 Government & Regulator Appealing Aesthetic
Clean, official UI adhering to government website design guidelines (GIGW compliant), featuring Royal Blue (`#0b5cad`) in Light Mode, Deep Slate (`#0f172a`) in Dark Mode, and a `Contrast` theme toggle.

---

## 🏗 System Architecture

```mermaid
graph TB
    subgraph "User Browser"
        UI[Next.js 16 Web Portal]
    end

    subgraph "Frontend — app/"
        DB[Dashboard /dashboard]
        UP[Upload /upload]
        AN[Analysis /analysis]
        RP[Reports /reports]
        AU[Audit /audit]
    end

    subgraph "Backend — FastAPI"
        MAIN[main.py — Entry Point]
        R_UP[/api/upload]
        R_AN[/api/analyze]
        R_ST[/api/stream/:job_id]
        R_DOC[/api/analysis/:doc_id]
        R_DB[/api/dashboard]
        R_RP[/api/reports]
    end

    subgraph "AI Orchestration Engine"
        WF[LangGraph Workflow]
        A1[Agent 1: Document Intelligence]
        A2[Agent 2: Fraud Investigation]
        A3[Agent 3: Risk Assessment]
        A4[Agent 4: Decision & Compliance]
    end

    subgraph "Services & Storage"
        OCR[PyMuPDF OCR Engine]
        SQLDB[(SQLAlchemy ORM / SQLite / PostgreSQL)]
    end

    UI --> DB & UP & AN & RP & AU
    UP --> R_UP --> OCR --> SQLDB
    AN --> R_AN --> WF
    WF --> A1 --> A2 --> A3 --> A4 --> SQLDB
    R_ST --SSE Live Stream--> AN
    R_DOC --> SQLDB
    R_DB --> SQLDB
    R_RP --> SQLDB
```

---

## 🔄 End-to-End Investigation Workflow

```
1. Officer uploads document or selects a preset sample card on /upload
2. PyMuPDF extracts OCR text and key-value entities in <200ms
3. FastAPI registers job and opens EventSource stream (/api/stream/{job_id})
4. Agent 1 (Document Intelligence) parses & classifies entities
5. Agent 2 (Fraud Investigation) evaluates deterministic fraud rules
6. Agent 3 (Risk Assessment) calculates Risk Score & Financial Exposure
7. Agent 4 (Decision & Compliance) generates Verdict & Executive Briefing
8. Analysis record persisted to database & streamed to frontend
9. Officer inspects Forensic Evidence Explorer, queries AI Copilot, and exports PDF/CSV
```

---

## 🛠 Technology Stack

| Tier | Technology | Description |
|---|---|---|
| **Frontend** | Next.js 16.2.6 | App Router, SSR, Turbopack |
| **Frontend** | React 19 & TypeScript 5.7 | Type-safe component architecture |
| **Styling** | Tailwind CSS 4.3.3 | Utility-first styling & CSS custom properties |
| **Data Viz** | Recharts 3.10.1 | Dynamic charts (LineChart, PieChart) |
| **Backend** | FastAPI ≥0.110.0 | High-performance Python 3.14 REST API |
| **Server** | Uvicorn ≥0.28.0 | ASGI web server |
| **AI Engine** | LangGraph ≥0.0.26 | Multi-agent state graph orchestrator |
| **OCR** | PyMuPDF (fitz) ≥1.23.26 | PDF text extraction & entity parsing |
| **Database** | SQLAlchemy ORM ≥2.0.28 | Database-agnostic ORM (SQLite / PostgreSQL) |
| **Streaming** | sse-starlette ≥2.0.0 | Server-Sent Events streaming |

---

## ⚡ Getting Started (Local Setup)

### Prerequisites
- **Node.js**: ≥ 20.x
- **Python**: ≥ 3.10
- **Git**

### Step 1: Clone Repository
```bash
git clone https://github.com/aashiyadav30/FinGuard.git
cd FinGuard
```

### Step 2: Set Up Backend (FastAPI)
```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # macOS/Linux
# or venv\Scripts\activate       # Windows

pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```
> The backend server starts on **`http://localhost:8000`**.  
> Swagger API docs are available at **`http://localhost:8000/docs`**.

### Step 3: Set Up Frontend (Next.js)
```bash
# Open a new terminal in project root
npm install
npm run dev
```
> The frontend application starts on **`http://localhost:3000`**.

---

## 🔌 API Reference Summary

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | System health check |
| `POST` | `/api/upload` | Upload document for OCR entity parsing |
| `POST` | `/api/analyze` | Start 4-agent LangGraph analysis job |
| `GET` | `/api/stream/{job_id}` | SSE stream of real-time agent execution events |
| `GET` | `/api/analysis/{document_id}` | Retrieve complete analysis report & evidence |
| `GET` | `/api/dashboard` | Aggregated dashboard metrics & charts |
| `GET` | `/api/reports` | List all historical investigation records |

*Detailed API documentation available in [`docs/api.md`](./docs/api.md).*

---

## 📚 Complete Documentation Suite

Detailed technical documentation is available in the [`docs/`](./docs) folder:

- 🏛 **[`docs/architecture.md`](./docs/architecture.md)** — Architecture, Mermaid diagrams, ERD & data flow.
- ⚙️ **[`docs/implementation_approach.md`](./docs/implementation_approach.md)** — Module-wise implementation strategy.
- 🔌 **[`docs/api.md`](./docs/api.md)** — Complete API specifications with request/response schemas.
- 📖 **[`docs/PROJECT_DOCUMENTATION.md`](./docs/PROJECT_DOCUMENTATION.md)** — Master technical project documentation.

---

## 🎖 Hackathon & Event

Built for the **Singapore × India Fintech Hackathon 2026**.

*Developed with focus on transparency, explainability, high performance, and enterprise audit readiness.*
