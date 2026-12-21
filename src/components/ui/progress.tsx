"use client"

import { spring, useGlassFrames } from "@/lib/glass-motion"
import * as React from "react"
import { cn } from "cn"
import { Progress as ProgressPrimitive } from "radix-ui"

function Progress({
  className,
  value,
  max = 100,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  const limit = Number.isFinite(max) && max > 0 ? max : 100
  const fill = typeof value === "number" && value >= 0 && value <= limit ? value / limit : 0
  const indicator = React.useRef<HTMLDivElement>(null)
  const [amount] = React.useState(() => spring(fill))
  const invalidate = useGlassFrames(indicator, [amount], () => {
    if (indicator.current) indicator.current.style.scale = Math.min(1, Math.max(0,amount.value)) + " 1"
  })
  React.useLayoutEffect(() => {
    amount.target = fill
    invalidate()
  }, [fill])
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      max={max}
      className={cn(
        "relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-muted",
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="size-full flex-1 origin-left bg-primary rtl:origin-right"
        ref={indicator} style={{ scale: `${amount.value} 1`, transition: "none" }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }
