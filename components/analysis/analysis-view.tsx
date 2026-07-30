'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import {
  AlertTriangle,
  Sparkles,
  FileText,
  CheckCircle2,
  Download,
  ChevronDown,
  ScanText,
  ShieldAlert,
  Gauge,
  Gavel,
  HelpCircle,
  ShieldCheck,
  Zap,
  ArrowLeftRight,
  Fingerprint
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { RiskMeter } from '@/components/analysis/risk-meter'
import { InvestigationCopilot } from '@/components/analysis/investigation-copilot'
import { EvidenceExplorerModal } from '@/components/analysis/evidence-explorer-modal'
import { RiskBreakdownBar } from '@/components/analysis/risk-breakdown-bar'
import { ConfidenceGauges } from '@/components/analysis/confidence-gauges'
import { DocumentComparisonModal } from '@/components/analysis/document-comparison-modal'
import { SimilarCases } from '@/components/analysis/similar-cases'
import {
  fraudDocuments as fallbackDocuments,
  agentDefinitions,
  riskBadgeClass,
  decisionBadgeClass,
} from '@/lib/mock-data'
import type { RiskLevel } from '@/lib/types'
import { getReportsData, getDocumentAnalysis } from '@/lib/api'

const agentIcons = [ScanText, ShieldAlert, Gauge, Gavel]

function Metric({
  label,
  value,
  level,
}: {
  label: string
  value: string
  level?: RiskLevel
}) {
  const color =
    level === 'high'
      ? 'text-danger'
      : level === 'medium'
        ? 'text-warning'
        : level === 'low'
          ? 'text-success'
          : 'text-navy'
  return (
    <div className="rounded-md border border-border bg-card p-4 text-center">
      <p className={cn('text-2xl font-bold', color)}>{value}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

function AnalysisViewContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const queryId = searchParams.get('id')

  const [documents, setDocuments] = useState<any[]>(fallbackDocuments)
  const [selectedId, setSelectedId] = useState<string>(queryId || fallbackDocuments[0].id)
  const [doc, setDoc] = useState<any>(fallbackDocuments[0])
  const [open, setOpen] = useState(false)

  // Modals & Drawers state
  const [copilotOpen, setCopilotOpen] = useState(false)
  const [evidenceOpen, setEvidenceOpen] = useState(false)
  const [selectedRisk, setSelectedRisk] = useState<any>(null)
  const [compareOpen, setCompareOpen] = useState(false)

  // Sync selectedId if queryId in URL changes
  useEffect(() => {
    if (queryId) {
      setSelectedId(queryId)
    }
  }, [queryId])

  // Fetch document list from backend
  useEffect(() => {
    getReportsData()
      .then((data) => {
        if (data && data.length > 0) {
          setDocuments(data)
          if (!queryId) {
            setSelectedId(data[0].id)
          }
        }
      })
      .catch(() => {})
  }, [queryId])

  // Fetch active document detailed analysis when selectedId changes
  useEffect(() => {
    if (!selectedId) return
    getDocumentAnalysis(selectedId)
      .then((data) => {
        setDoc(data)
      })
      .catch(() => {
        const found = documents.find((d) => d.id === selectedId) || fallbackDocuments[0]
        setDoc(found)
      })
  }, [selectedId, documents])

  const handleSelectDocument = (id: string) => {
    setSelectedId(id)
    setOpen(false)
    router.push(`/analysis?id=${id}`, { scroll: false })
  }

  const handleOpenEvidence = (risk: any) => {
    setSelectedRisk(risk)
    setEvidenceOpen(true)
  }

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-md bg-accent text-primary">
            <FileText className="size-5" aria-hidden="true" />
          </span>
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-left hover:bg-muted"
              aria-haspopup="listbox"
              aria-expanded={open}
            >
              <span>
                <span className="block text-sm font-semibold text-foreground">
                  {doc.fileName || doc.filename}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {doc.id} · {doc.docType || doc.doc_type}
                </span>
              </span>
              <ChevronDown className="size-4 text-muted-foreground" />
            </button>
            {open && (
              <ul
                className="absolute z-10 mt-1 w-72 rounded-md border border-border bg-popover p-1 shadow-md max-h-64 overflow-y-auto"
                role="listbox"
              >
                {documents.map((d) => (
                  <li key={d.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectDocument(d.id)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded px-3 py-2 text-left text-sm hover:bg-muted',
                        d.id === selectedId && 'bg-muted',
                      )}
                      role="option"
                      aria-selected={d.id === selectedId}
                    >
                      <span className="truncate">{d.fileName || d.filename}</span>
                      <span
                        className={cn(
                          'shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase',
                          riskBadgeClass(d.riskLevel || 'low'),
                        )}
                      >
                        {d.riskLevel}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* AI Copilot Button */}
          <Button
            size="sm"
            onClick={() => setCopilotOpen(true)}
            className="gap-1.5 bg-primary text-primary-foreground font-bold shadow-xs"
          >
            <Sparkles className="size-4 text-sky-300 animate-pulse" />
            AI Copilot
          </Button>

          {/* Document Comparison Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCompareOpen(true)}
            className="gap-1.5"
          >
            <ArrowLeftRight className="size-4" />
            Compare Diff
          </Button>

          <span
            className={cn(
              'rounded px-2.5 py-1 text-xs font-semibold',
              decisionBadgeClass(doc.decision || 'Approve'),
            )}
          >
            Decision: {doc.decision}
          </span>

          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/reports" />}
          >
            <Download className="size-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Multi-Stage Confidence Gauges */}
      <ConfidenceGauges confidence={doc.confidence} />

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Risk meter + metrics */}
        <div className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-4 py-3">
            <h3 className="text-sm font-bold text-navy">Risk Meter</h3>
          </div>
          <div className="p-4">
            <RiskMeter score={doc.riskScore || 0} level={doc.riskLevel || 'low'} />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Metric
                label="Fraud Probability"
                value={`${doc.fraudProbability || 0}%`}
                level={doc.riskLevel || 'low'}
              />
              <Metric label="Model Confidence" value={`${doc.confidence || 90}%`} />
            </div>
            <div className="mt-3 rounded-md border border-border bg-muted/40 p-3">
              <p className="text-xs text-muted-foreground">Financial Exposure</p>
              <p className="text-lg font-bold text-navy">
                {doc.financialExposure > 0
                  ? `₹ ${doc.financialExposure.toLocaleString('en-IN')}`
                  : 'None'}
              </p>
            </div>
          </div>
        </div>

        {/* Document summary */}
        <div className="rounded-lg border border-border bg-card lg:col-span-2">
          <div className="border-b border-border px-4 py-3">
            <h3 className="text-sm font-bold text-navy">Document Summary</h3>
            <p className="text-xs text-muted-foreground">
              Entities extracted by the Document Understanding Agent
            </p>
          </div>
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-b-lg bg-border sm:grid-cols-2 lg:grid-cols-3">
            {(doc.entities || []).map((e: any) => (
              <div key={e.label} className="bg-card p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {e.label}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {e.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additive Risk Score Breakdown */}
      <RiskBreakdownBar score={doc.riskScore || 0} reasons={doc.fraud_reasons} />

      {/* EXPLAINABILITY PANEL */}
      <div className="rounded-lg border border-primary/30 bg-card">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3 bg-primary/5">
          <HelpCircle className="size-4.5 text-primary" aria-hidden="true" />
          <h3 className="text-sm font-bold text-navy">Explainability Panel: Why Was This Document Flagged?</h3>
          <span className="ml-auto rounded bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
            AI Transparency Mode
          </span>
        </div>
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-md border border-border bg-muted/30 p-3">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Fraud Score Weighting</p>
              <p className="text-xl font-bold text-danger mt-1">{doc.fraudProbability || doc.riskScore}%</p>
              <p className="text-xs text-muted-foreground mt-0.5">Calculated by lightweight rule engine matching historical priors.</p>
            </div>
            <div className="rounded-md border border-border bg-muted/30 p-3">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Business Exposure</p>
              <p className="text-xl font-bold text-navy mt-1">₹ {(doc.financialExposure || 0).toLocaleString('en-IN')}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Direct financial liability if approved without audit.</p>
            </div>
            <div className="rounded-md border border-border bg-muted/30 p-3">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Automated Action</p>
              <p className="text-xl font-bold text-primary mt-1">{doc.decision || 'Approve'}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Based on corporate policy FIN-2026-11 thresholding.</p>
            </div>
          </div>

          <div className="rounded-md border border-border bg-card p-3">
            <p className="text-xs font-bold text-navy mb-2">Click any indicator to inspect Digital Forensic Evidence:</p>
            <div className="space-y-2 text-xs">
              {(doc.detectedRisks && doc.detectedRisks.length > 0) ? (
                doc.detectedRisks.map((r: any, idx: number) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleOpenEvidence(r)}
                    className="flex items-center justify-between w-full border-b border-border/50 pb-2 last:border-0 last:pb-0 hover:bg-muted/50 p-1.5 rounded text-left transition-colors"
                  >
                    <span className="font-semibold text-foreground flex items-center gap-1.5">
                      <Fingerprint className="size-3.5 text-danger" />
                      ✓ {r.title}
                    </span>
                    <span className={cn('rounded px-1.5 py-0.5 font-mono text-[10px] font-bold', r.severity === 'high' ? 'bg-danger/10 text-danger' : r.severity === 'medium' ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success')}>
                      {r.severity === 'high' ? 'Inspect Forensic Evidence →' : 'Inspect Details →'}
                    </span>
                  </button>
                ))
              ) : (
                <div className="flex items-center justify-between p-1">
                  <span className="font-semibold text-success">✓ Clean document verification passed</span>
                  <span className="rounded bg-success/10 text-success px-1.5 py-0.5 font-mono text-[10px]">0 Risk</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Detected issues */}
        <div className="rounded-lg border border-border bg-card lg:col-span-2">
          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
            <AlertTriangle className="size-4 text-warning" aria-hidden="true" />
            <h3 className="text-sm font-bold text-navy">Detected Issues</h3>
            <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
              {(doc.detectedRisks || []).length} findings
            </span>
          </div>
          <ul className="divide-y divide-border">
            {(doc.detectedRisks || []).map((risk: any) => (
              <li
                key={risk.id}
                onClick={() => handleOpenEvidence(risk)}
                className="flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-muted/40 transition-colors"
              >
                <span
                  className={cn(
                    'mt-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase',
                    riskBadgeClass(risk.severity),
                  )}
                >
                  {risk.severity}
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                    {risk.title}
                    <span className="text-[10px] text-primary font-normal">(Click for Evidence Explorer)</span>
                  </p>
                  <p className="text-xs text-muted-foreground text-pretty">
                    {risk.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Agent timeline */}
        <div className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-4 py-3">
            <h3 className="text-sm font-bold text-navy">
              Agent Execution Timeline
            </h3>
          </div>
          <ol className="p-4">
            {agentDefinitions.map((agent, i) => {
              const Icon = agentIcons[i]
              return (
                <li key={agent.id} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < agentDefinitions.length - 1 && (
                    <span
                      className="absolute left-[15px] top-8 h-full w-px bg-border"
                      aria-hidden="true"
                    />
                  )}
                  <span className="z-10 flex size-8 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="pt-0.5">
                    <p className="text-sm font-semibold text-foreground">
                      {agent.name}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-success">
                      <CheckCircle2 className="size-3" />
                      Completed · {agent.role}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>

      {/* Similar Historical Cases */}
      <SimilarCases />

      {/* AI explanation */}
      <div className="rounded-lg border border-border bg-card">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <Sparkles className="size-4 text-primary" aria-hidden="true" />
          <h3 className="text-sm font-bold text-navy">AI Explanation & Suggested Actions</h3>
        </div>
        <div className="space-y-4 p-4">
          <p className="text-sm leading-relaxed text-foreground text-pretty">
            {doc.aiExplanation}
          </p>
          <div className="rounded-md border border-border bg-accent/40 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Actionable Recommendations
            </p>
            <ul className="mt-2 space-y-1.5">
              {(doc.recommendations || []).map((rec: string, i: number) => (
                <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Modals */}
      <InvestigationCopilot doc={doc} open={copilotOpen} onClose={() => setCopilotOpen(false)} />
      <EvidenceExplorerModal risk={selectedRisk} doc={doc} open={evidenceOpen} onClose={() => setEvidenceOpen(false)} />
      <DocumentComparisonModal doc={doc} open={compareOpen} onClose={() => setCompareOpen(false)} />
    </div>
  )
}

export function AnalysisView() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted-foreground">Loading analysis report...</div>}>
      <AnalysisViewContent />
    </Suspense>
  )
}
