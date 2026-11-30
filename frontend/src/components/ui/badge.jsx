import * as React from "react"
import { cn } from "../../lib/utils"

const badgeVariants = {
  default: "bg-[#C6A66B]/15 text-[#D4B982] border border-[#C6A66B]/30",
  gold: "bg-gradient-to-r from-[#C6A66B]/20 to-[#E0C792]/20 text-[#E0C792] border border-[#C6A66B]/40 shadow-sm",
  secondary: "bg-[#243B50]/60 text-slate-200 border border-[#243B50]",
  outline: "border border-[#1E3347] text-[#F4F5F3] bg-transparent",
  success: "bg-emerald-950/40 text-emerald-300 border border-emerald-800/40",
  warning: "bg-[#C6A66B]/10 text-[#C6A66B] border border-[#C6A66B]/30",
  destructive: "bg-rose-950/30 text-rose-300 border border-rose-900/40",
  muted: "bg-[#162638] text-[#8FA2B5] border border-[#1E3347]"
}

function Badge({ className, variant = "default", ...props }) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium tracking-wide transition-colors focus:outline-none focus:ring-2 focus:ring-[#C6A66B] focus:ring-offset-2",
        badgeVariants[variant] || badgeVariants.default,
        className
      )}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
