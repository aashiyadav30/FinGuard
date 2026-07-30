'use client'

import { useMemo, useState } from 'react'
import { Search, ClipboardList } from 'lucide-react'
import { cn } from '@/lib/utils'
import { auditEntries, riskBadgeClass } from '@/lib/mock-data'
import type { RiskLevel } from '@/lib/types'

export function AuditView() {
  const [query, setQuery] = useState('')
  const [risk, setRisk] = useState<'all' | RiskLevel>('all')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return auditEntries.filter((e) => {
      const matchesQuery =
        !q ||
        e.documentName.toLowerCase().includes(q) ||
        e.vendor.toLowerCase().includes(q) ||
        e.reviewedBy.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q)
      const matchesRisk = risk === 'all' || e.riskLevel === risk
      return matchesQuery && matchesRisk
    })
  }, [query, risk])

  return (
    <div className="space-y-4">
      {/* Search bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 md:flex-row md:items-center">
        <div className="flex flex-1 items-center rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
          <Search className="ml-3 size-4 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by document, vendor, reviewer or audit ID..."
            className="w-full bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground"
            aria-label="Search audit logs"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'high', 'medium', 'low'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setRisk(f)}
              className={cn(
                'rounded-md border px-2.5 py-1.5 text-xs font-medium capitalize transition-colors',
                risk === f
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background text-foreground hover:bg-muted',
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <ClipboardList className="size-4 text-primary" aria-hidden="true" />
          <h3 className="text-sm font-bold text-navy">Audit History</h3>
          <span className="ml-auto text-xs text-muted-foreground">
            {filtered.length} record{filtered.length === 1 ? '' : 's'}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="gov-table">
            <thead>
              <tr>
                <th>Audit ID</th>
                <th>Document</th>
                <th>Vendor</th>
                <th className="text-right">Risk Score</th>
                <th>Action</th>
                <th>Status</th>
                <th>Reviewed By</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id}>
                  <td className="font-medium text-foreground">{e.id}</td>
                  <td>{e.documentName}</td>
                  <td>{e.vendor}</td>
                  <td className="text-right">
                    <span
                      className={cn(
                        'inline-block rounded px-1.5 py-0.5 text-xs font-semibold',
                        riskBadgeClass(e.riskLevel),
                      )}
                    >
                      {e.riskScore}
                    </span>
                  </td>
                  <td>{e.action}</td>
                  <td className="text-muted-foreground">{e.status}</td>
                  <td>{e.reviewedBy}</td>
                  <td className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {e.timestamp}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-muted-foreground">
                    No audit records match your search.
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
