'use client'

import { useEffect, useState } from 'react'
import { recentActivities as fallbackActivities } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import { getDashboardData } from '@/lib/api'

const dotMap: Record<string, string> = {
  high: 'bg-danger',
  medium: 'bg-warning',
  low: 'bg-success',
}

export function RecentActivities() {
  const [activities, setActivities] = useState<any[]>(fallbackActivities)

  useEffect(() => {
    getDashboardData()
      .then((data) => {
        if (data && data.recent_activities) {
          setActivities(data.recent_activities)
        }
      })
      .catch(() => {})
  }, [])

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <h3 className="text-sm font-bold text-navy">Recent Activities</h3>
          <p className="text-xs text-muted-foreground">
            Latest fraud detection events
          </p>
        </div>
      </div>
      <ul className="divide-y divide-border">
        {activities.map((item) => (
          <li key={item.id} className="flex items-start gap-3 px-4 py-3">
            <span
              className={cn(
                'mt-1.5 size-2 shrink-0 rounded-full',
                dotMap[item.level] || 'bg-success',
              )}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-sm text-foreground text-pretty">{item.text}</p>
              <p className="text-xs text-muted-foreground">{item.time}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
