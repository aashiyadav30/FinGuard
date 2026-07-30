import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'

export function PageHeader({
  title,
  description,
  breadcrumb,
  actions,
}: {
  title: string
  description?: string
  breadcrumb: string[]
  actions?: ReactNode
}) {
  return (
    <div className="border-b border-border bg-card">
      <div className="flex flex-col gap-3 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground"
          >
            {breadcrumb.map((crumb, i) => (
              <span key={crumb} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="size-3" aria-hidden="true" />}
                <span
                  className={
                    i === breadcrumb.length - 1
                      ? 'font-medium text-primary'
                      : ''
                  }
                >
                  {crumb}
                </span>
              </span>
            ))}
          </nav>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-navy text-balance">
            {title}
          </h1>
          {description && (
            <p className="mt-0.5 text-sm text-muted-foreground text-pretty">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </div>
  )
}
