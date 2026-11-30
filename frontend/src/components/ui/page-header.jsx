import * as React from "react"
import { cn } from "../../lib/utils"

export function PageHeader({ title, description, badge, action, className }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 border-b border-line pb-5 sm:pb-6 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className="space-y-1.5 min-w-0">
        {badge && <div className="text-xs font-medium text-accent">{badge}</div>}
        <h1 className="font-display text-2xl font-normal tracking-tight text-ink sm:text-3xl lg:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-sm text-ink-2 sm:text-base">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0 w-full sm:w-auto [&>a]:block [&>a>button]:w-full sm:[&>a>button]:w-auto [&>button]:w-full sm:[&>button]:w-auto">{action}</div>}
    </div>
  )
}
