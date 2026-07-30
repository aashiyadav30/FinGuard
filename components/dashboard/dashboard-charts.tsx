'use client'

import { useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  fraudTrend as fallbackTrend,
  riskDistribution as fallbackDistribution,
  vendorAnalysis as fallbackVendor,
} from '@/lib/mock-data'
import { getDashboardData } from '@/lib/api'

const axisStyle = { fontSize: 11, fill: 'var(--muted-foreground)' }

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="border-b border-border px-4 py-3">
        <h3 className="text-sm font-bold text-navy">{title}</h3>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>
      <div className="p-4">{children}</div>
    </div>
  )
}

export function FraudTrendChart() {
  const [data, setData] = useState<any[]>(fallbackTrend)

  useEffect(() => {
    getDashboardData()
      .then((res) => {
        if (res && res.fraud_trend) setData(res.fraud_trend)
      })
      .catch(() => {})
  }, [])

  return (
    <ChartCard
      title="Fraud Trend"
      subtitle="Cases detected vs prevented (last 9 months)"
    >
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="detGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.25} />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={axisStyle} />
          <YAxis tickLine={false} axisLine={false} tick={axisStyle} />
          <Tooltip
            contentStyle={{
              borderRadius: 6,
              border: '1px solid var(--border)',
              fontSize: 12,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area
            type="monotone"
            dataKey="detected"
            name="Detected"
            stroke="var(--primary)"
            strokeWidth={2}
            fill="url(#detGrad)"
          />
          <Area
            type="monotone"
            dataKey="prevented"
            name="Prevented"
            stroke="var(--success)"
            strokeWidth={2}
            fill="transparent"
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

export function RiskDistributionChart() {
  const [data, setData] = useState<any[]>(fallbackDistribution)

  useEffect(() => {
    getDashboardData()
      .then((res) => {
        if (res && res.risk_distribution) setData(res.risk_distribution)
      })
      .catch(() => {})
  }, [])

  const total = data.reduce((a, b) => a + (b.value || 0), 0)

  return (
    <ChartCard
      title="Risk Distribution"
      subtitle="Documents by assessed risk level"
    >
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={2}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color || (entry.name.includes('High') ? 'var(--danger)' : entry.name.includes('Medium') ? 'var(--warning)' : 'var(--success)')} stroke="var(--card)" strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => [
              `${value.toLocaleString('en-IN')} (${total > 0 ? ((value / total) * 100).toFixed(1) : 0}%)`,
              'Documents',
            ]}
            contentStyle={{
              borderRadius: 6,
              border: '1px solid var(--border)',
              fontSize: 12,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

export function VendorAnalysisChart() {
  const [data, setData] = useState<any[]>(fallbackVendor)

  useEffect(() => {
    getDashboardData()
      .then((res) => {
        if (res && res.vendor_analysis) setData(res.vendor_analysis)
      })
      .catch(() => {})
  }, [])

  return (
    <ChartCard
      title="Vendor Analysis"
      subtitle="Flagged documents by vendor"
    >
      <ResponsiveContainer width="100%" height={240}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 12, left: 8, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
          <XAxis type="number" tickLine={false} axisLine={false} tick={axisStyle} />
          <YAxis
            type="category"
            dataKey="vendor"
            width={110}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: 'var(--foreground)' }}
          />
          <Tooltip
            cursor={{ fill: 'var(--accent)' }}
            contentStyle={{
              borderRadius: 6,
              border: '1px solid var(--border)',
              fontSize: 12,
            }}
          />
          <Bar dataKey="flagged" name="Flagged" fill="var(--danger)" radius={[0, 3, 3, 0]} barSize={14} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
