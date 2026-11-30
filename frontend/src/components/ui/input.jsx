import * as React from "react"
import { cn } from "../../lib/utils"

const Input = React.forwardRef(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-md border border-[#1E3347] bg-[#0B1520]/80 px-3.5 py-2 text-sm text-[#F4F5F3] ring-offset-[#0B1520] file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#8FA2B5]/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C6A66B] focus-visible:border-[#C6A66B]/60 disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Input.displayName = "Input"

export { Input }
