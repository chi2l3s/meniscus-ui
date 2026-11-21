"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"
import { useGlassSurface } from "@/lib/use-glass-surface"

const buttonVariants = cva(
  "meniscus-button group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding text-base font-semibold whitespace-nowrap outline-none select-none disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.125rem]",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 dark:bg-destructive/20 dark:hover:bg-destructive/30",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-12 gap-2 px-5",
        xs: "h-8 gap-1.5 px-3 text-[.8125rem] [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 gap-1.5 px-3.5 text-sm [&_svg:not([class*='size-'])]:size-4",
        lg: "h-13 gap-2 px-6 text-[1.0625rem]",
        icon: "size-12",
        "icon-xs": "size-8 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-9 [&_svg:not([class*='size-'])]:size-4",
        "icon-lg": "size-13",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ref,
  onPointerDown, onPointerMove, onPointerUp, onPointerLeave, onPointerCancel,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"
  const surface = useGlassSurface(ref, .7)
  const glass = variant === "outline" || variant === "secondary"
  const contact = React.useRef<{ pointerId: number; bounds: DOMRect } | null>(null)

  function move(event: React.PointerEvent<HTMLButtonElement>) {
    const button = event.currentTarget
    if (contact.current?.pointerId !== event.pointerId) return
    const { bounds } = contact.current
    const x = Math.max(-.5, Math.min(.5, (event.clientX - bounds.left) / bounds.width - .5))
    const y = Math.max(-.5, Math.min(.5, (event.clientY - bounds.top) / bounds.height - .5))
    button.style.setProperty("--meniscus-touch-x", `${x * 9}px`)
    button.style.setProperty("--meniscus-touch-y", `${y * 7}px`)
  }

  function release(event: React.PointerEvent<HTMLButtonElement>) {
    if (contact.current?.pointerId !== event.pointerId) return
    contact.current = null
    event.currentTarget.removeAttribute("data-meniscus-contact")
  }

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      ref={glass ? surface : ref}
      className={cn(buttonVariants({ variant, size, className }))}
      onPointerDown={event => {
        onPointerDown?.(event)
        const button = event.currentTarget
        if (event.defaultPrevented || event.button !== 0 || !event.isPrimary
          || button.disabled || button.getAttribute("aria-disabled") === "true") return
        const bounds = button.getBoundingClientRect()
        if (!bounds.width || !bounds.height) return
        contact.current = { pointerId: event.pointerId, bounds }
        button.setAttribute("data-meniscus-contact", "")
        move(event)
      }}
      onPointerMove={event => { onPointerMove?.(event); if (!event.defaultPrevented) move(event) }}
      onPointerUp={event => { release(event); onPointerUp?.(event) }}
      onPointerLeave={event => { release(event); onPointerLeave?.(event) }}
      onPointerCancel={event => { release(event); onPointerCancel?.(event) }}
      {...props}
    />
  )
}

export { Button, buttonVariants }
