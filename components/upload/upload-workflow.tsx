'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  UploadCloud,
  FileText,
  ScanText,
  ShieldAlert,
  Gauge,
  Gavel,
  CheckCircle2,
  Loader2,
  Circle,
  RotateCcw,
  ArrowRight,
  X,
  FileCheck,
  FileX,
  AlertTriangle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  agentDefinitions,
  decisionBadgeClass,
} from '@/lib/mock-data'
import type { AgentStatus, DocumentType } from '@/lib/types'
import { API_BASE, uploadDocument, startAnalysis, getDocumentAnalysis } from '@/lib/api'

type Phase = 'idle' | 'uploading' | 'processing' | 'done'

const docTypes: DocumentType[] = [
  'Invoice',
  'Purchase Order',
  'Bank Statement',
  'Receipt',
  'Contract',
]

const samplePresets = [
  { key: 'normal', name: 'Clean Invoice', tag: 'Low Risk', color: 'text-success border-success/30 bg-success/10', icon: FileCheck },
  { key: 'duplicate', name: 'Duplicate Invoice', tag: '+30 Fraud', color: 'text-danger border-danger/30 bg-danger/10', icon: FileX },
  { key: 'bank_change', name: 'Bank Change', tag: '+25 Risk', color: 'text-danger border-danger/30 bg-danger/10', icon: AlertTriangle },
  { key: 'tampered', name: 'Edited Contract', tag: '+25 Tampered', color: 'text-danger border-danger/30 bg-danger/10', icon: FileX },
  { key: 'po_variance', name: 'PO Variance', tag: '+20 Anomaly', color: 'text-warning border-warning/30 bg-warning/10', icon: AlertTriangle },
]

const agentIcons = [ScanText, ShieldAlert, Gauge, Gavel]

interface AgentState {
  status: AgentStatus
  logs: string[]
}

export function UploadWorkflow() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [docType, setDocType] = useState<DocumentType>('Invoice')
  const [fileName, setFileName] = useState<string>('')
  const [progress, setProgress] = useState(0)
  const [dragActive, setDragActive] = useState(false)
  const [documentId, setDocumentId] = useState<string>('')
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  const [agents, setAgents] = useState<AgentState[]>(
    agentDefinitions.map(() => ({ status: 'pending', logs: [] })),
  )
  
  const eventSourceRef = useRef<EventSource | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const cleanupSSE = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
      eventSourceRef.current = null
    }
  }

  useEffect(() => () => cleanupSSE(), [])

  const processSSEStream = useCallback((jobId: string, docId: string) => {
    setPhase('processing')
    cleanupSSE()

    const es = new EventSource(`${API_BASE}/stream/${jobId}`)
    eventSourceRef.current = es

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)

        if (data.event === 'complete') {
          cleanupSSE()
          // Fetch final analysis result for Document
          getDocumentAnalysis(docId).then((result) => {
            setAnalysisResult(result)
            setPhase('done')
          }).catch((err) => {
            console.error('Failed to fetch analysis result:', err)
            setPhase('done')
          })
          return
        }

        if (data.agent_id) {
          const agentIndex = data.agent_id - 1
          setAgents((prev) =>
            prev.map((a, i) => {
              if (i === agentIndex) {
                const newLogs = data.log && !a.logs.includes(data.log) 
                  ? [...a.logs, data.log] 
                  : a.logs
                return {
                  ...a,
                  status: data.status as AgentStatus,
                  logs: newLogs,
                }
              }
              return a
            }),
          )
        }
      } catch (err) {
        console.error('Error parsing SSE event', err)
      }
    }

    es.onerror = () => {
      cleanupSSE()
      getDocumentAnalysis(docId).then((res) => {
        setAnalysisResult(res)
        setPhase('done')
      }).catch(() => setPhase('done'))
    }
  }, [])

  const beginUpload = useCallback(
    async (file: File | null, presetKey?: string) => {
      cleanupSSE()
      const name = file ? file.name : (presetKey ? `${presetKey}_sample.pdf` : `sample_${docType.toLowerCase().replace(/\s+/g, '_')}.pdf`)
      setFileName(name)
      setPhase('uploading')
      setProgress(20)
      setAgents(agentDefinitions.map(() => ({ status: 'pending', logs: [] })))

      try {
        setProgress(50)
        const uploadRes = await uploadDocument(file, docType, presetKey)
        setDocumentId(uploadRes.document_id)
        setProgress(100)

        // Start LangGraph analysis workflow
        const analyzeRes = await startAnalysis(uploadRes.document_id)
        
        // Start streaming SSE
        processSSEStream(analyzeRes.job_id, uploadRes.document_id)
      } catch (err) {
        console.error('Upload / Analysis error:', err)
        alert('Failed to upload or analyze document. Backend may be offline.')
        setPhase('idle')
      }
    },
    [docType, processSSEStream],
  )

  const onFile = (files: FileList | null) => {
    if (files && files.length > 0) {
      beginUpload(files[0])
    } else {
      beginUpload(null)
    }
  }

  const reset = () => {
    cleanupSSE()
    setPhase('idle')
    setProgress(0)
    setFileName('')
    setDocumentId('')
    setAnalysisResult(null)
    setAgents(agentDefinitions.map(() => ({ status: 'pending', logs: [] })))
  }

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      {/* Left column: uploader / progress */}
      <div className="space-y-4 lg:col-span-2">
        <div className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-4 py-3">
            <h3 className="text-sm font-bold text-navy">Document Submission</h3>
            <p className="text-xs text-muted-foreground">
              Supported: PDF invoices, purchase orders, bank statements,
              receipts, contracts
            </p>
          </div>

          <div className="space-y-4 p-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Document Type
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {docTypes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    disabled={phase !== 'idle'}
                    onClick={() => setDocType(t)}
                    className={cn(
                      'rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50',
                      docType === t
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background text-foreground hover:bg-muted',
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {phase === 'idle' && (
              <>
                <div
                  onDragOver={(e) => {
                    e.preventDefault()
                    setDragActive(true)
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setDragActive(false)
                    onFile(e.dataTransfer.files)
                  }}
                  className={cn(
                    'flex flex-col items-center justify-center rounded-md border-2 border-dashed px-4 py-8 text-center transition-colors',
                    dragActive
                      ? 'border-primary bg-accent'
                      : 'border-input bg-muted/40',
                  )}
                >
                  <span className="flex size-12 items-center justify-center rounded-full bg-accent">
                    <UploadCloud className="size-6 text-primary" aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-sm font-medium text-foreground">
                    Drag &amp; drop your {docType.toLowerCase()} here
                  </p>
                  <p className="text-xs text-muted-foreground">
                    or browse from your device (max 20 MB)
                  </p>
                  <input
                    ref={inputRef}
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    className="hidden"
                    onChange={(e) => onFile(e.target.files)}
                  />
                  <div className="mt-4 flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => inputRef.current?.click()}
                    >
                      Browse Files
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => beginUpload(null, 'normal')}
                    >
                      Use Sample
                    </Button>
                  </div>
                </div>

                {/* Preset Sample Documents for Quick Hackathon Demo */}
                <div className="rounded-md border border-border bg-muted/20 p-3">
                  <p className="text-xs font-bold text-navy">Quick Demo Sample Presets</p>
                  <p className="text-[11px] text-muted-foreground mb-2">Click any preset to trigger instant multi-agent analysis:</p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {samplePresets.map((preset) => {
                      const Icon = preset.icon
                      return (
                        <button
                          key={preset.key}
                          type="button"
                          onClick={() => beginUpload(null, preset.key)}
                          className="flex flex-col items-start rounded-md border border-border bg-card p-2 text-left hover:border-primary hover:bg-accent/40 transition-colors"
                        >
                          <div className="flex items-center gap-1.5 w-full justify-between">
                            <Icon className="size-3.5 text-primary" />
                            <span className={cn('rounded px-1 py-0.5 text-[9px] font-semibold', preset.color)}>
                              {preset.tag}
                            </span>
                          </div>
                          <span className="mt-1 text-xs font-semibold text-foreground truncate w-full">
                            {preset.name}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </>
            )}

            {phase !== 'idle' && (
              <div className="rounded-md border border-border bg-muted/40 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-md bg-danger/10 text-danger">
                    <FileText className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {docType} · {documentId ? documentId : 'PDF'}
                    </p>
                  </div>
                  {phase === 'done' && (
                    <button
                      type="button"
                      onClick={reset}
                      className="rounded p-1 text-muted-foreground hover:bg-muted"
                      aria-label="Remove"
                    >
                      <X className="size-4" />
                    </button>
                  )}
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      {phase === 'uploading'
                        ? 'Uploading & encrypting...'
                        : 'Upload complete'}
                    </span>
                    <span className="font-medium text-foreground">
                      {Math.round(progress)}%
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-border">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-200"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {phase === 'done' && (
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={reset}
              >
                <RotateCcw className="size-4" />
                Analyse Another Document
              </Button>
            )}
          </div>
        </div>

        {phase === 'done' && analysisResult && (
          <div className="rounded-lg border border-border bg-card">
            <div className="border-b border-border px-4 py-3">
              <h3 className="text-sm font-bold text-navy">Final Decision</h3>
            </div>
            <div className="space-y-3 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Recommendation
                </span>
                <span
                  className={cn(
                    'rounded px-2 py-0.5 text-xs font-semibold',
                    decisionBadgeClass(analysisResult.decision),
                  )}
                >
                  {analysisResult.decision}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Risk Score
                </span>
                <span className="text-sm font-bold text-danger">
                  {analysisResult.riskScore}/100
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Fraud Probability
                </span>
                <span className="text-sm font-bold text-foreground">
                  {analysisResult.fraudProbability}%
                </span>
              </div>
              <Button
                size="sm"
                className="w-full"
                nativeButton={false}
                render={<Link href={`/analysis?id=${analysisResult.id}`} />}
              >
                View Full Report
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Right column: agent reasoning panel */}
      <div className="lg:col-span-3">
        <div className="rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <h3 className="text-sm font-bold text-navy">
                Multi-Agent Reasoning Engine
              </h3>
              <p className="text-xs text-muted-foreground">
                LangGraph orchestrated · agents execute sequentially
              </p>
            </div>
            {phase === 'processing' && (
              <span className="flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                <Loader2 className="size-3 animate-spin" />
                Running
              </span>
            )}
            {phase === 'done' && (
              <span className="flex items-center gap-1.5 rounded-md border border-success/30 bg-success/10 px-2 py-1 text-xs font-medium text-success">
                <CheckCircle2 className="size-3" />
                Completed
              </span>
            )}
          </div>

          <div className="p-4">
            {phase === 'idle' && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-muted">
                  <ScanText className="size-7 text-muted-foreground" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-medium text-foreground">
                  Awaiting document
                </p>
                <p className="max-w-sm text-xs text-muted-foreground">
                  Upload a document or click any preset sample above to watch the four AI agents extract, detect, assess and decide in real time.
                </p>
              </div>
            )}

            {phase !== 'idle' && (
              <ol className="space-y-3">
                {agentDefinitions.map((agent, i) => {
                  const state = agents[i]
                  const Icon = agentIcons[i]
                  const logs = state.logs
                  return (
                    <li
                      key={agent.id}
                      className={cn(
                        'rounded-md border p-3 transition-colors',
                        state.status === 'running'
                          ? 'border-primary/40 bg-accent/40'
                          : state.status === 'completed'
                            ? 'border-border bg-card'
                            : 'border-border bg-muted/30 opacity-70',
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            'flex size-9 items-center justify-center rounded-md',
                            state.status === 'completed'
                              ? 'bg-success/10 text-success'
                              : state.status === 'running'
                                ? 'bg-primary/10 text-primary'
                                : 'bg-muted text-muted-foreground',
                          )}
                        >
                          <Icon className="size-4.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-foreground">
                              Agent {agent.id}: {agent.name}
                            </p>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {agent.role}
                          </p>
                        </div>
                        <StatusPill status={state.status} />
                      </div>

                      {logs.length > 0 && (
                        <div className="mt-3 space-y-1.5 rounded border border-border bg-navy/[0.03] p-2.5 font-mono text-[11px] leading-relaxed">
                          {logs.map((log, li) => (
                            <p
                              key={li}
                              className="flex gap-2 text-foreground"
                            >
                              <span className="text-primary">›</span>
                              <span>{log}</span>
                            </p>
                          ))}
                          {state.status === 'running' && (
                            <p className="flex gap-2 text-muted-foreground">
                              <span className="text-primary">›</span>
                              <span className="inline-flex items-center gap-1">
                                <Loader2 className="size-3 animate-spin" />
                                processing…
                              </span>
                            </p>
                          )}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatusPill({ status }: { status: AgentStatus }) {
  if (status === 'completed') {
    return (
      <span className="flex items-center gap-1 text-xs font-medium text-success">
        <CheckCircle2 className="size-3.5" />
        Completed
      </span>
    )
  }
  if (status === 'running') {
    return (
      <span className="flex items-center gap-1 text-xs font-medium text-primary">
        <Loader2 className="size-3.5 animate-spin" />
        Running…
      </span>
    )
  }
  return (
    <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
      <Circle className="size-3.5" />
      Pending
    </span>
  )
}
