import * as React from "react"
import { cn } from "../../lib/utils"

const Button = React.forwardRef(({ className, variant = "default", size = "default", ...props }, ref) => {
  const variants = {
    default: "bg-[#C6A66B] text-[#0B1520] hover:bg-[#D6B77D] font-semibold shadow-sm hover:shadow transition-all",
    gold: "bg-gradient-to-r from-[#C6A66B] to-[#E0C792] text-[#0B1520] hover:brightness-105 font-semibold shadow-md shadow-[#C6A66B]/15",
    destructive: "bg-rose-950/40 text-rose-200 border border-rose-900/40 hover:bg-rose-900/50 hover:border-rose-700/50",
    outline: "border border-[#1E3347] bg-[#101D2B]/60 text-[#F4F5F3] hover:bg-[#162638] hover:border-[#C6A66B]/40 hover:text-[#E0C792]",
    secondary: "bg-[#243B50] text-[#F4F5F3] hover:bg-[#2F4B66] border border-[#2F4B66]/60",
    ghost: "text-[#8FA2B5] hover:bg-[#162638] hover:text-[#F4F5F3]",
    link: "text-[#C6A66B] underline-offset-4 hover:underline hover:text-[#D6B77D]",
  }

  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-9 rounded-md px-3",
    lg: "h-11 rounded-md px-8",
    icon: "h-10 w-10",
  }

  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  )
})
Button.displayName = "Button"

export { Button }
