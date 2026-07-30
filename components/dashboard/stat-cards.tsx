'use client'

import { useEffect, useState } from 'react'
import {
  FileText,
  ShieldAlert,
  ShieldQuestion,
  ShieldCheck,
  BadgeIndianRupee,
  Clock,
  TrendingUp,
  TrendingDown,
} from 'lucide-react'
import { dashboardStats as fallbackStats } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import { getDashboardData } from '@/lib/api'

const iconMap: Record<string, typeof FileText> = {
  processed: FileText,
  high: ShieldAlert,
  medium: ShieldQuestion,
  low: ShieldCheck,
  prevented: BadgeIndianRupee,
  pending: Clock,
}

const accentMap: Record<string, string> = {
  processed: 'text-primary bg-primary/10',
  high: 'text-danger bg-danger/10',
  medium: 'text-warning bg-warning/10',
  low: 'text-success bg-success/10',
  prevented: 'text-navy bg-navy/10',
  pending: 'text-primary bg-primary/10',
}

export function StatCards() {
  const [stats, setStats] = useState<any[]>(fallbackStats)

  useEffect(() => {
    getDashboardData()
      .then((data) => {
        if (data && data.stats) {
          setStats(data.stats)
        }
      })
      .catch(() => {})
  }, [])

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      {stats.map((stat) => {
        const Icon = iconMap[stat.key] ?? FileText
        const Trend = stat.trend === 'down' ? TrendingDown : TrendingUp
        return (
          <div
            key={stat.key}
            className="rounded-lg border border-border bg-card p-4"
          >
            <div className="flex items-start justify-between">
              <span
                className={cn(
                  'flex size-9 items-center justify-center rounded-md',
                  accentMap[stat.key],
                )}
              >
                <Icon className="size-4.5" aria-hidden="true" />
              </span>
              <span
                className={cn(
                  'flex items-center gap-0.5 text-xs font-medium',
                  stat.trend === 'down'
                    ? 'text-muted-foreground'
                    : 'text-success',
                )}
              >
                <Trend className="size-3" aria-hidden="true" />
                {stat.delta}
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-navy">
              {stat.value}
            </p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        )
      })}
    </div>
  )
}
