"use client"

import { useGlassSurface } from "@/lib/use-glass-surface"
import { motionFactor } from "@/lib/glass-motion"
import * as React from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { IconPlaceholder } from "@/lib/icon"

const toast = ToastPrimitive.createToastManager()
const islandDuration = 280
type IslandRowPosition = { top: number; width: number }

function ToastProvider({ ...props }: ToastPrimitive.Provider.Props) {
  return <ToastPrimitive.Provider {...props} />
}

function ToastPortal({ ...props }: ToastPrimitive.Portal.Props) {
  return <ToastPrimitive.Portal data-slot="toast-portal" {...props} />
}

function ToastViewport({ className, ...props }: ToastPrimitive.Viewport.Props) {
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      className={cn(
        "pointer-events-none fixed inset-x-4 bottom-4 z-50 mx-auto w-auto max-w-sm outline-none sm:right-4 sm:left-auto sm:mx-0 sm:w-full",
        className
      )}
      {...props}
    />
  )
}

function Toast({ className, ref, ...props }: ToastPrimitive.Root.Props) {
  const surface = useGlassSurface(ref)
  return (
    <ToastPrimitive.Root
      ref={surface}
      data-slot="toast"
      className={cn(
        "group/toast pointer-events-auto absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom rounded-2xl border bg-popover text-popover-foreground shadow-lg will-change-transform outline-none select-none",
        "[--gap:0.75rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]",
        "h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))] [transition:transform_500ms_cubic-bezier(0.22,1,0.36,1),opacity_500ms,height_150ms]",
        "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
        "data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
        "data-limited:opacity-0 data-starting-style:[transform:translateY(150%)]",
        "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)]",
        "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        className
      )}
      {...props}
    />
  )
}

function ToastContent({ className, ...props }: ToastPrimitive.Content.Props) {
  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className={cn(
        "flex h-full items-center gap-3 overflow-hidden p-4 transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] data-behind:opacity-0 data-expanded:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      className={cn("text-sm font-medium", className)}
      {...props}
    />
  )
}

function ToastDescription({
  className,
  ...props
}: ToastPrimitive.Description.Props) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function ToastAction({
  className,
  render = <Button variant="outline" size="sm" />,
  ...props
}: ToastPrimitive.Action.Props) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      render={render}
      className={cn("shrink-0", className)}
      {...props}
    />
  )
}

function ToastClose({
  className,
  children,
  render = <Button variant="ghost" size="icon-sm" />,
  ...props
}: ToastPrimitive.Close.Props) {
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label="Close toast"
      render={render}
      className={cn(
        "relative shrink-0 text-muted-foreground after:absolute after:-inset-2 after:content-[''] hover:text-foreground",
        className
      )}
      {...props}
    >
      {children ?? (
        <IconPlaceholder
          lucide="XIcon"
          tabler="IconX"
          hugeicons="Cancel01Icon"
          phosphor="XIcon"
          remixicon="RiCloseLine"
          aria-hidden="true"
        />
      )}
    </ToastPrimitive.Close>
  )
}

function ToastIcon({ type }: { type: string | undefined }) {
  let icon: React.ReactNode = null

  if (type === "success") {
    icon = (
      <IconPlaceholder
        lucide="CircleCheckIcon"
        tabler="IconCircleCheck"
        hugeicons="CheckmarkCircle02Icon"
        phosphor="CheckCircleIcon"
        remixicon="RiCheckboxCircleLine"
        aria-hidden="true"
      />
    )
  }

  if (type === "info") {
    icon = (
      <IconPlaceholder
        lucide="InfoIcon"
        tabler="IconInfoCircle"
        hugeicons="InformationCircleIcon"
        phosphor="InfoIcon"
        remixicon="RiInformationLine"
        aria-hidden="true"
      />
    )
  }

  if (type === "warning") {
    icon = (
      <IconPlaceholder
        lucide="TriangleAlertIcon"
        tabler="IconAlertTriangle"
        hugeicons="Alert02Icon"
        phosphor="WarningIcon"
        remixicon="RiErrorWarningLine"
        aria-hidden="true"
      />
    )
  }

  if (type === "error") {
    icon = (
      <IconPlaceholder
        lucide="OctagonXIcon"
        tabler="IconAlertOctagon"
        hugeicons="MultiplicationSignCircleIcon"
        phosphor="XCircleIcon"
        remixicon="RiCloseCircleLine"
        className="text-destructive"
        aria-hidden="true"
      />
    )
  }

  if (type === "loading") {
    icon = <Spinner aria-hidden="true"/>
  }

  if (!icon) {
    return null
  }

  return (
    <span
      data-slot="toast-icon"
      className="shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"
    >
      {icon}
    </span>
  )
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager()

  return toasts.map((toastItem) => (
    <Toast key={toastItem.id} toast={toastItem}>
      <ToastContent>
        <ToastIcon type={toastItem.type} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <ToastTitle />
          <ToastDescription />
        </div>
        <ToastAction />
        <ToastClose />
      </ToastContent>
    </Toast>
  ))
}

function ToastIsland() {
  const { toasts } = ToastPrimitive.useToastManager()
  const activeCount = toasts.filter(item => item.transitionStatus !== "ending").length
  const open = activeCount > 0
  const grouped = activeCount > 1
  const island = React.useRef<HTMLDivElement>(null)
  const content = React.useRef<HTMLDivElement>(null)
  const surface = useGlassSurface(island, 1.25)
  const positions = React.useRef(new Map<HTMLElement, IslandRowPosition>())

  const layout = React.useCallback(() => {
    const shell = island.current
    const list = content.current
    if (!shell || !list) return
    const next = new Map<HTMLElement, IslandRowPosition>()
    const previous = positions.current
    const duration = islandDuration * motionFactor(shell)
    const easing = getComputedStyle(shell).getPropertyValue("--island-ease").trim() || "ease-out"

    // Closing rows leave the layout immediately and keep their last position
    // while Base UI finishes the exit.
    for (const row of list.children) {
      if (!(row instanceof HTMLElement)) continue
      const old = previous.get(row)
      const ending = row.hasAttribute("data-ending")
      if (!ending) row.dataset.layout = list.dataset.grouped === "true" ? "grouped" : "single"
      if (ending && old) {
        const offset = displayedRowOffset(row)
        row.getAnimations().forEach(animation => animation.cancel())
        row.style.setProperty("--island-exit-top", `${old.top + offset}px`)
        row.style.setProperty("--island-exit-width", `${old.width}px`)
      }
    }

    let bottom = 0
    for (const row of list.children) {
      if (!(row instanceof HTMLElement) || row.hasAttribute("data-ending")) continue
      const top = row.offsetTop
      bottom = Math.max(bottom, top + row.offsetHeight)
      const old = previous.get(row)
      next.set(row, { top, width: row.offsetWidth })
      if (!old || (old.top === top && duration)) continue
      const offset = old.top + displayedRowOffset(row) - top
      row.getAnimations().forEach(animation => animation.cancel())
      if (duration && Math.abs(offset) > .5) {
        row.animate(
          [{ transform: `translateY(${offset}px)` }, { transform: "none" }],
          { duration, easing, fill: "backwards" },
        )
      }
    }
    positions.current = next
    shell.toggleAttribute("data-scrollable", bottom > list.clientHeight)

    if (shell.dataset.open === "true") {
      const { width, height } = list.getBoundingClientRect()
      shell.style.inlineSize = `${width}px`
      shell.style.blockSize = `${height}px`
    } else {
      shell.style.removeProperty("inline-size")
      shell.style.removeProperty("block-size")
    }
  }, [])

  React.useLayoutEffect(() => {
    layout()
  }, [layout, toasts])

  React.useLayoutEffect(() => {
    const list = content.current
    if (!list || !open) return
    const observer = new ResizeObserver(layout)
    observer.observe(list)
    return () => observer.disconnect()
  }, [layout, open])

  return <ToastViewport className="meniscus-island-viewport">
    <div ref={surface} data-slot="toast-island" data-open={open}
      style={{ "--island-duration": `${islandDuration}ms` } as React.CSSProperties}>
      <div className="meniscus-island-scroll">
        <div ref={content} className="meniscus-island-messages" data-grouped={grouped}>
          {toasts.map(item => {
            const variant = item.data?.islandSize
            const ending = item.transitionStatus === "ending"
            return <div key={item.id} className="meniscus-island-row" data-ending={ending || undefined}>
              <ToastPrimitive.Root toast={item} data-slot="toast"
                data-island-size={variant === "small" || variant === "large" ? variant : "medium"}
                swipeDirection={["left", "right"]}
                inert={ending}>
                <ToastContent>
                  <ToastIcon type={item.type}/>
                  <div className="meniscus-island-copy">
                    <ToastTitle/><ToastDescription/>
                  </div>
                  {item.actionProps && <ToastAction/>}
                  <ToastClose/>
                </ToastContent>
              </ToastPrimitive.Root>
            </div>
          })}
        </div>
      </div>
    </div>
  </ToastViewport>
}

function displayedRowOffset(row: HTMLElement) {
  const { transform } = getComputedStyle(row)
  return transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m42
}

function Toaster({
  children,
  toastManager = toast,
  placement = "island",
  timeout = 5000,
  limit,
  ...props
}: ToastPrimitive.Provider.Props & { placement?: "island" | "bottom" }) {
  return (
    <ToastProvider toastManager={toastManager} {...props}
      timeout={timeout}
      limit={placement === "island" ? Infinity : limit}>
      {children}
      <ToastPortal>
        {placement === "island" ? <ToastIsland/> : <ToastViewport><ToastList/></ToastViewport>}
      </ToastPortal>
    </ToastProvider>
  )
}

const createToastManager = ToastPrimitive.createToastManager
const useToastManager = ToastPrimitive.useToastManager

export {
  Toaster,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  createToastManager,
  toast,
  useToastManager,
}
