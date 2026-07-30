'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { FileDown, FileJson, FileSpreadsheet, Eye, Filter, Search, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { fraudDocuments as fallbackDocuments, riskBadgeClass, decisionBadgeClass } from '@/lib/mock-data'
import type { RiskLevel } from '@/lib/types'
import { getReportsData } from '@/lib/api'

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function ReportsView() {
  const [documents, setDocuments] = useState<any[]>(fallbackDocuments)
  const [riskFilter, setRiskFilter] = useState<'all' | RiskLevel>('all')
  const [nlQuery, setNlQuery] = useState('')

  useEffect(() => {
    getReportsData()
      .then((data) => {
        if (data && data.length > 0) {
          setDocuments(data)
        }
      })
      .catch(() => {})
  }, [])

  const rows = useMemo(() => {
    let result = documents.filter((d) =>
      riskFilter === 'all' ? true : d.riskLevel === riskFilter,
    )

    if (nlQuery.trim()) {
      const q = nlQuery.toLowerCase()
      result = result.filter((d) => {
        return (
          (d.id && d.id.toLowerCase().includes(q)) ||
          (d.vendor && d.vendor.toLowerCase().includes(q)) ||
          (d.fileName && d.fileName.toLowerCase().includes(q)) ||
          (d.docType && d.docType.toLowerCase().includes(q)) ||
          (d.decision && d.decision.toLowerCase().includes(q)) ||
          (d.riskLevel && d.riskLevel.toLowerCase().includes(q))
        )
      })
    }

    return result
  }, [documents, riskFilter, nlQuery])

  const exportRows = rows.map((d) => ({
    id: d.id,
    document: d.fileName || d.filename,
    type: d.docType || d.doc_type,
    vendor: d.vendor,
    invoice: d.invoiceNumber || d.invoice_number,
    amount: d.amount,
    riskScore: d.riskScore,
    fraudProbability: d.fraudProbability,
    decision: d.decision,
    status: d.status,
  }))

  const exportCSV = () => {
    if (exportRows.length === 0) return
    const headers = Object.keys(exportRows[0]).join(',')
    const body = exportRows
      .map((r) =>
        Object.values(r)
          .map((v) => (typeof v === 'string' && v.includes(',') ? `"${v}"` : v))
          .join(','),
      )
      .join('\n')
    download('fraud-report.csv', `${headers}\n${body}`, 'text/csv')
  }

  const exportJSON = () =>
    download(
      'fraud-report.json',
      JSON.stringify(exportRows, null, 2),
      'application/json',
    )

  const exportPDF = () => window.print()

  return (
    <div className="space-y-4">
      {/* Export toolbar */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-bold text-navy">Export Fraud Report</h3>
          <p className="text-xs text-muted-foreground">
            Download the consolidated fraud assessment in your preferred format.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={exportPDF}>
            <FileDown className="size-4" />
            PDF
          </Button>
          <Button variant="outline" size="sm" onClick={exportCSV}>
            <FileSpreadsheet className="size-4" />
            CSV
          </Button>
          <Button variant="outline" size="sm" onClick={exportJSON}>
            <FileJson className="size-4" />
            JSON
          </Button>
        </div>
      </div>

      {/* Natural Language Investigation Search Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 md:flex-row md:items-center">
        <div className="flex flex-1 items-center rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
          <Search className="ml-3 size-4 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={nlQuery}
            onChange={(e) => setNlQuery(e.target.value)}
            placeholder='Natural Language Query e.g. "Show high risk Orbit Traders invoices"...'
            className="w-full bg-transparent px-3 py-2.5 text-xs outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="size-4 text-muted-foreground" aria-hidden="true" />
          <span className="text-xs text-muted-foreground">Risk Filter:</span>
          <div className="flex flex-wrap gap-1">
            {(['all', 'high', 'medium', 'low'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setRiskFilter(f)}
                className={cn(
                  'rounded-md border px-2.5 py-1 text-xs font-medium capitalize transition-colors',
                  riskFilter === f
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-foreground hover:bg-muted',
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="border-b border-border px-4 py-3">
          <h3 className="text-sm font-bold text-navy">
            Fraud Assessment Records
          </h3>
          <p className="text-xs text-muted-foreground">
            Showing {rows.length} of {documents.length} records
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="gov-table">
            <thead>
              <tr>
                <th>Document ID</th>
                <th>Vendor</th>
                <th>Type</th>
                <th className="text-right">Amount</th>
                <th className="text-right">Risk</th>
                <th>Decision</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id}>
                  <td className="font-medium text-foreground">{d.id}</td>
                  <td>{d.vendor}</td>
                  <td className="text-muted-foreground">{d.docType || d.doc_type}</td>
                  <td className="text-right tabular-nums">
                    ₹ {(d.amount || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="text-right">
                    <span
                      className={cn(
                        'inline-block rounded px-1.5 py-0.5 text-xs font-semibold',
                        riskBadgeClass(d.riskLevel || 'low'),
                      )}
                    >
                      {d.riskScore}
                    </span>
                  </td>
                  <td>
                    <span
                      className={cn(
                        'inline-block rounded px-1.5 py-0.5 text-xs font-medium',
                        decisionBadgeClass(d.decision || 'Approve'),
                      )}
                    >
                      {d.decision}
                    </span>
                  </td>
                  <td className="text-muted-foreground">{d.status}</td>
                  <td className="text-right">
                    <Button
                      variant="ghost"
                      size="xs"
                      nativeButton={false}
                      render={<Link href={`/analysis?id=${d.id}`} />}
                    >
                      <Eye className="size-3.5" />
                      View
                    </Button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-muted-foreground">
                    No investigation records match your natural language query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
