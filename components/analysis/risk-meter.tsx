import type { RiskLevel } from '@/lib/types'

const colorFor = (level: RiskLevel) =>
  level === 'high'
    ? 'var(--danger)'
    : level === 'medium'
      ? 'var(--warning)'
      : 'var(--success)'

export function RiskMeter({
  score,
  level,
}: {
  score: number
  level: RiskLevel
}) {
  const radius = 80
  const circumference = Math.PI * radius // semicircle length
  const clamped = Math.max(0, Math.min(100, score))
  const dash = (clamped / 100) * circumference
  const color = colorFor(level)

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 200 120"
        className="w-full max-w-[240px]"
        role="img"
        aria-label={`Overall risk score ${score} out of 100`}
      >
        {/* track */}
        <path
          d="M 20 105 A 80 80 0 0 1 180 105"
          fill="none"
          stroke="var(--border)"
          strokeWidth="14"
          strokeLinecap="round"
        />
        {/* value */}
        <path
          d="M 20 105 A 80 80 0 0 1 180 105"
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
        />
        <text
          x="100"
          y="92"
          textAnchor="middle"
          className="fill-navy"
          style={{ fontSize: 34, fontWeight: 700 }}
        >
          {score}
        </text>
        <text
          x="100"
          y="112"
          textAnchor="middle"
          className="fill-muted-foreground"
          style={{ fontSize: 12 }}
        >
          out of 100
        </text>
      </svg>
      <span
        className="mt-1 rounded px-3 py-1 text-xs font-semibold uppercase tracking-wide"
        style={{ color, backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)` }}
      >
        {level} Risk
      </span>
    </div>
  )
}
