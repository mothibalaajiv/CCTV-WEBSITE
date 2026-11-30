import * as React from "react"
import { cn } from "../../lib/utils"

const badgeVariants = {
  default: "bg-accent-soft text-accent border border-status-err-line",
  accent: "bg-accent text-accent-ink border border-accent",
  secondary: "bg-subtle text-ink-2 border border-line",
  muted: "bg-muted text-ink-2 border border-line",
  outline: "border border-line text-ink-2 bg-transparent",
  success: "bg-status-ok-bg text-status-ok border border-status-ok-line",
  warning: "bg-status-warn-bg text-status-warn border border-status-warn-line",
  destructive: "bg-status-err-bg text-status-err border border-status-err-line",
}

function Badge({ className, variant = "muted", ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-xs font-medium tracking-wide transition-colors",
        badgeVariants[variant] || badgeVariants.muted,
        className
      )}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
