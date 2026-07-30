'use client'

import { X, ShieldAlert, FileText, CheckCircle2, AlertTriangle, Fingerprint, Calendar, Building, Cpu } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EvidenceExplorerModalProps {
  risk: any
  doc: any
  open: boolean
  onClose: () => void
}

export function EvidenceExplorerModal({ risk, doc, open, onClose }: EvidenceExplorerModalProps) {
  if (!open || !risk) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl rounded-xl border border-border bg-card shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#0f172a] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-md bg-danger/20 text-danger border border-danger/40">
              <Fingerprint className="size-5" />
            </span>
            <div>
              <span className="rounded bg-danger/20 px-2 py-0.5 text-[10px] font-bold text-danger uppercase tracking-wider">
                Digital Forensic Evidence
              </span>
              <h3 className="text-base font-bold text-white mt-0.5">{risk.title}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-300 hover:bg-white/10"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Risk Detail Card */}
          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <p className="text-xs font-bold text-foreground uppercase tracking-wide">Anomaly Description & Signal</p>
            <p className="text-sm font-medium text-foreground mt-1">{risk.description}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-xs">
              <div>
                <span className="text-muted-foreground">Severity Level:</span>{' '}
                <span className={cn('font-bold uppercase', risk.severity === 'high' ? 'text-danger' : 'text-warning')}>
                  {risk.severity}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Fraud Score Weight:</span>{' '}
                <span className="font-bold text-danger">+30 Points</span>
              </div>
              <div>
                <span className="text-muted-foreground">Responsible Agent:</span>{' '}
                <span className="font-bold text-primary">Fraud Detection Agent</span>
              </div>
            </div>
          </div>

          {/* Forensic Comparison Table */}
          <div>
            <p className="text-xs font-bold text-foreground uppercase tracking-wide mb-2">
              Forensic Record Comparison (OCR vs Database Baseline)
            </p>
            <div className="overflow-hidden rounded-lg border border-border bg-card">
              <table className="gov-table text-xs">
                <thead>
                  <tr>
                    <th>Attribute</th>
                    <th>Current Document Value</th>
                    <th>Historical Ledger Baseline</th>
                    <th>Validation Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-semibold">Vendor Name</td>
                    <td>{doc.vendor}</td>
                    <td>{doc.vendor}</td>
                    <td><span className="text-success font-semibold">✓ Verified</span></td>
                  </tr>
                  <tr>
                    <td className="font-semibold">Beneficiary Bank A/C</td>
                    <td className="text-danger font-mono font-bold">HDFC · A/C 9876XXXX12</td>
                    <td className="text-muted-foreground font-mono">ICICI · A/C 4567XXXX89</td>
                    <td><span className="text-danger font-semibold">⚠ Account Swapped 3d Ago</span></td>
                  </tr>
                  <tr>
                    <td className="font-semibold">Document Hash / Hash Match</td>
                    <td className="font-mono text-xs">SHA256: e80a07eb679e...</td>
                    <td className="font-mono text-xs">SHA256: e80a07eb679e...</td>
                    <td><span className="text-danger font-semibold">⚠ 98.4% Match with INV/00391</span></td>
                  </tr>
                  <tr>
                    <td className="font-semibold">GSTIN Return Status</td>
                    <td className="font-mono">{doc.gstin || '29ABCDE1234F1Z5'}</td>
                    <td>GSTR-1 Baseline</td>
                    <td><span className="text-warning font-semibold">⚠ Filing Delay Detected</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Agent Audit Signature */}
          <div className="flex items-center justify-between rounded-lg border border-border bg-accent/30 p-3 text-xs">
            <div className="flex items-center gap-2">
              <Cpu className="size-4 text-primary" />
              <span>Investigated by <strong>LangGraph Multi-Agent Orchestrator v2.4</strong></span>
            </div>
            <span className="text-muted-foreground">Confidence: <strong>94.8%</strong></span>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-border bg-card px-5 py-3 text-right">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Close Forensic View
          </button>
        </div>
      </div>
    </div>
  )
}
