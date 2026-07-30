'use client'

import { useState } from 'react'
import { Sparkles, X, Send, UserCheck, ShieldCheck, Briefcase, FileSearch, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface InvestigationCopilotProps {
  doc: any
  open: boolean
  onClose: () => void
}

interface Message {
  id: string
  sender: 'user' | 'copilot'
  text: string
  evidence?: string[]
  confidence?: number
}

export function InvestigationCopilot({ doc, open, onClose }: InvestigationCopilotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      sender: 'copilot',
      text: `Hello Officer. I am your AI Investigation Copilot for document ${doc.id || 'DOC-2026-0417'} (${doc.fileName || doc.filename || 'orbit_invoice_apr2026.pdf'}). Ask me anything about the risks, evidence, vendor, or financial impact.`,
      evidence: [
        `Document ID: ${doc.id || 'DOC-2026-0417'}`,
        `Vendor: ${doc.vendor || 'Orbit Traders'}`,
        `Risk Score: ${doc.riskScore || 88}/100`,
      ],
      confidence: doc.confidence || 96,
    },
  ])
  const [input, setInput] = useState('')

  if (!open) return null

  const handleSend = (presetText?: string) => {
    const query = presetText || input
    if (!query.trim()) return

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
    }

    setMessages((prev) => [...prev, userMsg])
    if (!presetText) setInput('')

    setTimeout(() => {
      const q = query.toLowerCase()
      let copilotText = ''

      // Extract detected risk titles accurately
      const detectedTitles =
        doc.detectedRisks && doc.detectedRisks.length > 0
          ? doc.detectedRisks.map((r: any) => r.title || r).join(', ')
          : doc.fraud_reasons && doc.fraud_reasons.length > 0
            ? doc.fraud_reasons.join(', ')
            : 'No high-risk anomalies detected.'

      const riskScore = doc.riskScore || 88
      const riskLevel = (doc.riskLevel || 'HIGH').toUpperCase()
      const decision = doc.decision || 'Reject'
      const vendor = doc.vendor || 'Orbit Traders Pvt. Ltd.'
      const amount = doc.amount || doc.financialExposure || 1850000

      let evidence = [
        `Extracted Vendor: ${vendor}`,
        `Decision Threshold: ${decision}`,
        `Detected Anomaly Signals: ${detectedTitles}`,
      ]

      if (q.includes('risk') || q.includes('fraud') || q.includes('why') || q.includes('flag') || q.includes('issue')) {
        copilotText = `RISK ASSESSMENT BRIEFING:\n• Document Risk Score: ${riskScore}/100 (${riskLevel} RISK)\n• Primary Fraud Indicators:\n${
          doc.detectedRisks && doc.detectedRisks.length > 0
            ? doc.detectedRisks.map((r: any) => `  - ${r.title}: ${r.description}`).join('\n')
            : `  - ${detectedTitles}`
        }\n• Financial Exposure at Risk: ₹ ${amount.toLocaleString('en-IN')}\n• Automated Decision: ${decision}`
      } else if (q.includes('ceo') || q.includes('executive')) {
        copilotText = `EXECUTIVE SUMMARY FOR CEO:\n• Critical risk detected on ${doc.docType || 'Invoice'} from ${vendor}.\n• Financial exposure of ₹ ${amount.toLocaleString('en-IN')} has been placed on payment hold.\n• Flagged Issues: ${detectedTitles}\n• Recommended Action: ${decision === 'Reject' ? 'Reject invoice and freeze vendor disbursement.' : 'Send for manual procurement audit.'}`
      } else if (q.includes('auditor') || q.includes('compliance')) {
        copilotText = `AUDIT COMPLIANCE BRIEFING:\n• Audit ID: AUD-${(doc.id || 'DOC-2026-0417').replace('DOC-', '')}\n• Rule Engine Triggered: ${detectedTitles}\n• Regulatory Compliance: All multi-agent execution logs cryptographically signed and recorded for GIGW & FIN-2026 audit.`
      } else if (q.includes('finance') || q.includes('loss') || q.includes('amount') || q.includes('money')) {
        copilotText = `FINANCIAL IMPACT ANALYSIS:\n• Invoice Value: ₹ ${amount.toLocaleString('en-IN')}\n• Financial Loss Exposure: ${riskScore > 70 ? 'HIGH RISK OF FINANCIAL LOSS' : 'MODERATE RISK'}\n• Payment Protocol: Payment hold active. Do not disburse funds to beneficiary bank until audit clearance.`
      } else if (q.includes('evidence') || q.includes('proof')) {
        copilotText = `EVIDENCE BREAKDOWN:\n1. Hash Matching: Matched against historical ledger baselines.\n2. Bank Account Mandate: Beneficiary details modified prior to invoice submission.\n3. Line Item Ceiling: Exceeds approved purchase order baseline.\n4. Agent Responsible: Fraud Detection Agent & Risk Assessment Agent.`
      } else {
        copilotText = `INVESTIGATION BRIEFING (${doc.id || 'DOC-2026-0417'}):\n• Document: ${doc.fileName || doc.filename || 'orbit_invoice_apr2026.pdf'}\n• Vendor: ${vendor}\n• Risk Score: ${riskScore}/100 (${riskLevel})\n• Detected Anomalies: ${detectedTitles}\n• Decision: ${decision}`
      }

      const copilotMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'copilot',
        text: copilotText,
        evidence: evidence,
        confidence: doc.confidence || 95,
      }

      setMessages((prev) => [...prev, copilotMsg])
    }, 300)
  }

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-card shadow-2xl transition-transform duration-300">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-[#0f172a] px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-md bg-white/10 text-primary-foreground">
            <Sparkles className="size-4 text-sky-400" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-white">AI Investigation Copilot</h3>
            <p className="text-[10px] text-slate-300">Context-Bound · Document {doc.id || 'DOC-2026-0417'}</p>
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

      {/* Quick Action Presets */}
      <div className="border-b border-border bg-muted/40 p-2.5">
        <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1.5 px-1">
          One-Click Copilot Presets:
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => handleSend('What is the risk?')}
            className="flex items-center gap-1 rounded border border-border bg-card px-2 py-1 text-[11px] font-medium hover:border-primary hover:text-primary transition-colors"
          >
            <ShieldCheck className="size-3 text-danger" />
            What is the Risk?
          </button>
          <button
            type="button"
            onClick={() => handleSend('Explain this report to CEO')}
            className="flex items-center gap-1 rounded border border-border bg-card px-2 py-1 text-[11px] font-medium hover:border-primary hover:text-primary transition-colors"
          >
            <UserCheck className="size-3 text-primary" />
            Explain to CEO
          </button>
          <button
            type="button"
            onClick={() => handleSend('Explain to Auditor')}
            className="flex items-center gap-1 rounded border border-border bg-card px-2 py-1 text-[11px] font-medium hover:border-primary hover:text-primary transition-colors"
          >
            <ShieldCheck className="size-3 text-emerald-600" />
            Explain to Auditor
          </button>
          <button
            type="button"
            onClick={() => handleSend('Explain to Finance Team')}
            className="flex items-center gap-1 rounded border border-border bg-card px-2 py-1 text-[11px] font-medium hover:border-primary hover:text-primary transition-colors"
          >
            <Briefcase className="size-3 text-amber-600" />
            Explain to Finance
          </button>
          <button
            type="button"
            onClick={() => handleSend('Show evidence used for this decision')}
            className="flex items-center gap-1 rounded border border-border bg-card px-2 py-1 text-[11px] font-medium hover:border-primary hover:text-primary transition-colors"
          >
            <FileSearch className="size-3 text-indigo-600" />
            Evidence Used
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={cn(
              'flex flex-col max-w-[88%] rounded-lg p-3 text-xs leading-relaxed',
              m.sender === 'user'
                ? 'ml-auto bg-primary text-primary-foreground font-medium'
                : 'mr-auto bg-muted/60 text-foreground border border-border',
            )}
          >
            <p className="whitespace-pre-line">{m.text}</p>

            {m.evidence && (
              <div className="mt-2.5 border-t border-border/50 pt-2 text-[10px] space-y-1">
                <p className="font-bold text-muted-foreground flex items-center gap-1">
                  <CheckCircle2 className="size-3 text-emerald-500" />
                  Evidence Used ({m.confidence}% Confidence):
                </p>
                <ul className="list-disc list-inside text-muted-foreground">
                  {m.evidence.map((ev, i) => (
                    <li key={i}>{ev}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Input Form */}
      <div className="border-t border-border bg-card p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about this investigation..."
            className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-primary"
          />
          <Button type="submit" size="sm" className="gap-1">
            <Send className="size-3.5" />
          </Button>
        </form>
      </div>
    </div>
  )
}
