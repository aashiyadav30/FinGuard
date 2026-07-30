'use client'

import { X, ArrowLeftRight, FileText, CheckCircle2, AlertTriangle } from 'lucide-react'

interface DocumentComparisonModalProps {
  doc: any
  open: boolean
  onClose: () => void
}

export function DocumentComparisonModal({ doc, open, onClose }: DocumentComparisonModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-4xl rounded-xl border border-border bg-card shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border bg-navy px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-md bg-primary/20 text-primary">
              <ArrowLeftRight className="size-5 text-sky-400" />
            </span>
            <div>
              <span className="rounded bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold text-sky-300 uppercase tracking-wider">
                Document Diff Inspector
              </span>
              <h3 className="text-base font-bold text-white mt-0.5">Side-by-Side Comparison</h3>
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

        {/* Diff Content */}
        <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left: Active Document */}
            <div className="rounded-lg border border-danger/40 bg-danger/5 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-danger/20 pb-2">
                <span className="text-xs font-bold text-danger uppercase">Current Document (Flagged)</span>
                <span className="text-xs font-mono font-semibold">{doc.id}</span>
              </div>
              <div className="space-y-2 text-xs">
                <div><span className="text-muted-foreground">Vendor:</span> <strong className="text-foreground">{doc.vendor}</strong></div>
                <div><span className="text-muted-foreground">Invoice No:</span> <strong className="text-foreground">{doc.invoiceNumber || doc.invoice_number}</strong></div>
                <div><span className="text-muted-foreground">Amount:</span> <strong className="text-danger font-bold">₹ {(doc.amount || 0).toLocaleString('en-IN')}</strong></div>
                <div><span className="text-muted-foreground">GSTIN:</span> <strong className="text-foreground font-mono">{doc.gstin || '29ABCDE1234F1Z5'}</strong></div>
                <div><span className="text-muted-foreground">Beneficiary Bank:</span> <strong className="text-danger font-mono bg-danger/10 px-1 py-0.5 rounded">HDFC · A/C 9876XXXX12 (Modified)</strong></div>
              </div>
            </div>

            {/* Right: Matched Historical PO / Invoice */}
            <div className="rounded-lg border border-success/40 bg-success/5 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-success/20 pb-2">
                <span className="text-xs font-bold text-success uppercase">Historical PO / Baseline Match</span>
                <span className="text-xs font-mono font-semibold">PO-2026-0391</span>
              </div>
              <div className="space-y-2 text-xs">
                <div><span className="text-muted-foreground">Vendor:</span> <strong className="text-foreground">{doc.vendor}</strong></div>
                <div><span className="text-muted-foreground">PO No:</span> <strong className="text-foreground">ORB/PO/0391</strong></div>
                <div><span className="text-muted-foreground">Approved Ceiling:</span> <strong className="text-success font-bold">₹ {((doc.amount || 0) * 0.82).toLocaleString('en-IN')}</strong></div>
                <div><span className="text-muted-foreground">GSTIN:</span> <strong className="text-foreground font-mono">{doc.gstin || '29ABCDE1234F1Z5'}</strong></div>
                <div><span className="text-muted-foreground">Beneficiary Bank:</span> <strong className="text-success font-mono bg-success/10 px-1 py-0.5 rounded">ICICI · A/C 4567XXXX89 (Verified Baseline)</strong></div>
              </div>
            </div>
          </div>

          <div className="rounded-md border border-border bg-card p-3 text-xs text-muted-foreground">
            <p className="font-bold text-navy">Diff Summary:</p>
            <p className="mt-1 leading-relaxed">
              Line items exceed approved purchase order baseline ceiling by <strong>18.6%</strong>. Beneficiary bank account changed 3 days prior to invoice submission.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-border bg-card px-5 py-3 text-right">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-navy px-4 py-2 text-xs font-semibold text-white hover:bg-navy/90"
          >
            Done Inspecting
          </button>
        </div>
      </div>
    </div>
  )
}
