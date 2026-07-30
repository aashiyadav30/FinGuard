'use client'

import { FileText, Cpu, Database, Server, Radio, LayoutDashboard, ShieldAlert, ArrowRight } from 'lucide-react'

export function ArchitectureDiagram() {
  return (
    <div className="rounded-xl border border-border bg-navy/95 p-6 text-white shadow-xl">
      <div className="text-center mb-6">
        <span className="rounded-full bg-primary/20 px-3 py-1 text-xs font-bold text-primary border border-primary/30 uppercase tracking-widest">
          System Architecture
        </span>
        <h2 className="text-xl font-extrabold mt-2 text-white">FinGuard AI End-to-End Orchestration Flow</h2>
        <p className="text-xs text-slate-400 mt-1">Lightweight, high-speed multi-agent fraud detection pipeline</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
        {/* Node 1: User & Frontend */}
        <div className="rounded-lg border border-slate-700 bg-slate-800/80 p-4 text-center">
          <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-primary/20 text-primary">
            <LayoutDashboard className="size-5" />
          </div>
          <p className="mt-2 font-bold text-sm text-white">Next.js Frontend</p>
          <p className="text-[11px] text-slate-400">React + Tailwind CSS</p>
          <div className="mt-3 rounded bg-slate-900/60 p-1.5 font-mono text-[10px] text-slate-300">
            EventSource (SSE)
          </div>
        </div>

        {/* Arrow 1 */}
        <div className="hidden md:flex justify-center text-slate-500">
          <ArrowRight className="size-6 animate-pulse text-primary" />
        </div>

        {/* Node 2: FastAPI & OCR */}
        <div className="rounded-lg border border-slate-700 bg-slate-800/80 p-4 text-center">
          <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-sky-500/20 text-sky-400">
            <Server className="size-5" />
          </div>
          <p className="mt-2 font-bold text-sm text-white">FastAPI Core</p>
          <p className="text-[11px] text-slate-400">PyMuPDF OCR Engine</p>
          <div className="mt-3 rounded bg-slate-900/60 p-1.5 font-mono text-[10px] text-sky-300">
            POST /upload & /analyze
          </div>
        </div>

        {/* Arrow 2 */}
        <div className="hidden md:flex justify-center text-slate-500">
          <ArrowRight className="size-6 animate-pulse text-sky-400" />
        </div>

        {/* Node 3: LangGraph 4 Agents */}
        <div className="rounded-lg border border-primary/50 bg-primary/10 p-4 text-center relative">
          <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold">
            4
          </span>
          <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
            <Cpu className="size-5" />
          </div>
          <p className="mt-2 font-bold text-sm text-white">LangGraph Pipeline</p>
          <p className="text-[11px] text-emerald-300">4 Sequential AI Agents</p>
          <div className="mt-3 rounded bg-slate-900/60 p-1.5 font-mono text-[10px] text-emerald-300">
            StateGraph Orchestrator
          </div>
        </div>
      </div>

      {/* Agents Sub-grid */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 border-t border-slate-800 pt-6">
        <div className="rounded border border-slate-700 bg-slate-800/50 p-3 text-left">
          <span className="text-[10px] font-bold text-sky-400 uppercase">Agent 1</span>
          <p className="text-xs font-bold text-white mt-0.5">Document Intelligence</p>
          <p className="text-[11px] text-slate-400 mt-1">OCR & Entity Extraction (Vendor, GSTIN, Amount)</p>
        </div>

        <div className="rounded border border-slate-700 bg-slate-800/50 p-3 text-left">
          <span className="text-[10px] font-bold text-danger uppercase">Agent 2</span>
          <p className="text-xs font-bold text-white mt-0.5">Fraud Investigation</p>
          <p className="text-[11px] text-slate-400 mt-1">Rule Engine (+30 Dup, +25 Bank, +25 Tamper)</p>
        </div>

        <div className="rounded border border-slate-700 bg-slate-800/50 p-3 text-left">
          <span className="text-[10px] font-bold text-amber-400 uppercase">Agent 3</span>
          <p className="text-xs font-bold text-white mt-0.5">Risk Assessment</p>
          <p className="text-[11px] text-slate-400 mt-1">Exposure Calc & Priority Score (P1/P2/P3)</p>
        </div>

        <div className="rounded border border-slate-700 bg-slate-800/50 p-3 text-left">
          <span className="text-[10px] font-bold text-emerald-400 uppercase">Agent 4</span>
          <p className="text-xs font-bold text-white mt-0.5">Decision & Compliance</p>
          <p className="text-[11px] text-slate-400 mt-1">Summary & Actionable Recommendations</p>
        </div>
      </div>

      {/* Database & Output Row */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Database className="size-4 text-primary" />
          <span>PostgreSQL / SQLite Storage (`documents`, `analysis`, `agent_logs`)</span>
        </div>
        <div className="flex items-center gap-2">
          <Radio className="size-4 text-emerald-400" />
          <span>Real-time Server-Sent Events (SSE) Live Stream</span>
        </div>
      </div>
    </div>
  )
}
