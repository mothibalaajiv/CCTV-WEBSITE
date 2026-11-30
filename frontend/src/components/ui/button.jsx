import * as React from "react"
import { cn } from "../../lib/utils"

const Button = React.forwardRef(({ className, variant = "default", size = "default", ...props }, ref) => {
  const variants = {
    default: "bg-accent text-accent-ink hover:bg-accent-hover",
    primary: "bg-accent text-accent-ink hover:bg-accent-hover",
    destructive: "bg-status-err-bg text-status-err border border-status-err-line hover:bg-accent hover:text-accent-ink",
    outline: "border border-line bg-transparent text-ink hover:bg-muted",
    secondary: "bg-subtle text-ink border border-line hover:bg-muted",
    ghost: "text-ink-2 hover:bg-subtle hover:text-ink",
    link: "text-accent underline-offset-4 hover:underline",
  }

  const sizes = {
    default: "h-11 sm:h-10 px-5 py-2",
    sm: "h-11 sm:h-9 px-3.5 text-sm",
    lg: "h-12 sm:h-11 px-6",
    icon: "h-11 w-11 sm:h-10 sm:w-10",
  }

  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
        variants[variant] || variants.default,
        sizes[size] || sizes.default,
        className
      )}
      {...props}
    />
  )
})
Button.displayName = "Button"

export { Button }
