"use client"

import { limits } from "@/lib/motion-tokens"
import { glassContact } from "@/lib/glass-contact"

import * as React from "react"
import { cn } from "cn"
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui"

import { IconPlaceholder } from "@/lib/icon"
import { keepInsideViewport } from "@/lib/use-glass-surface"
import { useMenuContour } from "@/lib/use-menu-contour"

function DropdownMenu({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return (
    <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
  )
}

function DropdownMenuTrigger({
  onPointerDown, onPointerMove, ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  const opening = React.useRef<{ id: number; x: number; y: number } | null>(null)
  return (
    <DropdownMenuPrimitive.Trigger
      {...glassContact} data-slot="dropdown-menu-trigger"
      onPointerDown={event => {
        onPointerDown?.(event)
        const trigger = event.currentTarget
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || !event.isPrimary
          || trigger.disabled || trigger.dataset.state === "open" || trigger.hasPointerCapture(event.pointerId)) return
        // The first item may cover the trigger before the opening pointerup.
        // Keep a stationary release on the trigger, but allow dragging into items.
        trigger.setPointerCapture(event.pointerId)
        opening.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
      }}
      onPointerMove={event => {
        onPointerMove?.(event)
        const start = opening.current
        if (start?.id !== event.pointerId || !event.currentTarget.hasPointerCapture(event.pointerId)) return
        if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > limits.slop) {
          opening.current = null
          event.currentTarget.releasePointerCapture(event.pointerId)
        }
      }}
      {...props}
    />
  )
}

function useMenuPanel(ref: React.Ref<HTMLDivElement> | undefined, submenu = false) {
  const node = React.useRef<HTMLDivElement>(null)
  const [element, setElement] = React.useState<HTMLDivElement | null>(null)
  const attach = React.useCallback((current: HTMLDivElement | null) => {
    node.current = current
    setElement(current)
    if (typeof ref === "function") {
      const cleanup = ref(current)
      if (typeof cleanup === "function") return () => {
        node.current = null
        setElement(null)
        cleanup()
      }
    } else if (ref) ref.current = current
  }, [ref])
  React.useLayoutEffect(() => {
    if (element && submenu) return keepInsideViewport(element, true)
  }, [element, submenu])
  useMenuContour(node, element, submenu)
  return { node, attach }
}

function GlassMenuRim() {
  const rimId = React.useId()
  return <svg className="meniscus-menu-rim" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={rimId} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0" stopColor="white" stopOpacity=".39"/>
        <stop offset=".33" stopColor="white" stopOpacity=".05"/>
        <stop offset=".67" stopColor="black" stopOpacity=".25"/>
        <stop offset="1" stopColor="white" stopOpacity=".20"/>
      </linearGradient>
    </defs>
    <path data-meniscus-rim fill="none" stroke={`url(#${rimId})`} strokeWidth=".8" strokeLinejoin="round"/>
  </svg>
}

function DropdownMenuContent({
  className, align = "start", sideOffset, children, asChild, ref, forceMount,
  onEscapeKeyDown, onPointerDownOutside, ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  const { node, attach } = useMenuPanel(ref)
  const child = React.isValidElement<{children?: React.ReactNode}>(children) ? children : null
  return (
    <DropdownMenuPrimitive.Portal forceMount={forceMount}>
      <DropdownMenuPrimitive.Content
        ref={attach} data-slot="dropdown-menu-content" data-meniscus-in-place={sideOffset == null ? "" : undefined} sideOffset={sideOffset ?? 0} align={align}
        asChild={asChild && !!child} forceMount={forceMount}
        data-meniscus-slotted={asChild && !!child ? "" : undefined}
        onEscapeKeyDown={onEscapeKeyDown}
        onPointerDownOutside={event => {
          onPointerDownOutside?.(event)
          const triggerId = node.current?.getAttribute("aria-labelledby")
          const trigger = triggerId && document.getElementById(triggerId)
          // The trigger already toggles state. A retained closing layer must
          // not also register the same press as an outside dismissal.
          const target = event.detail.originalEvent.target
          if (trigger && target instanceof Node && trigger.contains(target)) event.preventDefault()
        }}
        className={cn(
          "meniscus-morph-menu z-50 max-h-(--radix-dropdown-menu-content-available-height) w-(--radix-dropdown-menu-trigger-width) min-w-32 rounded-[25px] text-popover-foreground outline-none",
          className
        )}
        {...props}
      >
        {asChild && child
          ? React.cloneElement(child,undefined,<>{child.props.children}<GlassMenuRim/></>)
          : <><div className="meniscus-menu-ink p-1.5">{children}</div><GlassMenuRim/></>}
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return (
    <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <DropdownMenuPrimitive.Item
      {...glassContact} data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "group/dropdown-menu-item relative flex cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-hidden select-none data-inset:pl-7 data-[variant=destructive]:text-destructive data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-[variant=destructive]:*:[svg]:text-destructive",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      {...glassContact} data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      className={cn(
        "relative flex cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none data-inset:pl-7 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      checked={checked}
      {...props}
    >
      <span
        className="pointer-events-none absolute right-2 flex items-center justify-center"
        data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <DropdownMenuPrimitive.ItemIndicator>
          <IconPlaceholder
            lucide="CheckIcon"
            tabler="IconCheck"
            hugeicons="Tick02Icon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
          />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return (
    <DropdownMenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.RadioItem
      {...glassContact} data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      className={cn(
        "relative flex cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none data-inset:pl-7 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <span
        className="pointer-events-none absolute right-2 flex items-center justify-center"
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <DropdownMenuPrimitive.ItemIndicator>
          <IconPlaceholder
            lucide="CheckIcon"
            tabler="IconCheck"
            hugeicons="Tick02Icon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
          />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "px-1.5 py-1 text-xs font-medium text-muted-foreground data-inset:pl-7",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ml-auto text-xs tracking-widest text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSub({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      {...glassContact} data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "flex cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-hidden select-none data-inset:pl-7 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <IconPlaceholder
        lucide="ChevronRightIcon"
        tabler="IconChevronRight"
        hugeicons="ArrowRight01Icon"
        phosphor="CaretRightIcon"
        remixicon="RiArrowRightSLine"
        className="cn-rtl-flip ml-auto"
      />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

function DropdownMenuSubContent({
  className, ref, forceMount, children, asChild, sideOffset = 7,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  const { attach } = useMenuPanel(ref, true)
  const child = React.isValidElement<{children?: React.ReactNode}>(children) ? children : null
  return (
    <DropdownMenuPrimitive.Portal forceMount={forceMount}>
      <DropdownMenuPrimitive.SubContent
        ref={attach}
        forceMount={forceMount}
        data-slot="dropdown-menu-sub-content"
        data-meniscus-slotted={asChild && !!child ? "" : undefined}
        asChild={asChild && !!child}
        sideOffset={sideOffset}
        className={cn("meniscus-morph-menu z-50 min-w-[96px] rounded-[25px] text-popover-foreground outline-none", className)}
        {...props}
      >
        {asChild && child
          ? React.cloneElement(child,undefined,<>{child.props.children}<GlassMenuRim/></>)
          : <><div className="meniscus-menu-ink">{children}</div><GlassMenuRim/></>}
      </DropdownMenuPrimitive.SubContent>
    </DropdownMenuPrimitive.Portal>
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
