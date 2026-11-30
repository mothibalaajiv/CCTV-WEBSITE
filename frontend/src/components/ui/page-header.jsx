import * as React from "react"
import { cn } from "../../lib/utils"

export function PageHeader({ title, description, badge, action, className }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className="space-y-1.5">
        {badge && <div className="text-xs font-medium text-accent">{badge}</div>}
        <h1 className="font-display text-3xl font-normal tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-sm text-ink-2 sm:text-base">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
