"use client"

import { useGlassSurface } from "@/lib/use-glass-surface"

import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ref, ...props }: React.ComponentProps<"textarea">) {
  const surface = useGlassSurface(ref)
  return (
    <textarea
      ref={surface}
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-lg border border-input bg-transparent px-3.5 py-3 text-base transition-colors outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
