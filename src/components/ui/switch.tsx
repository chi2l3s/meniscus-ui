"use client"

import { Samples, project } from "@/lib/motion-spring"
import { limits } from "@/lib/motion-tokens"
import * as React from "react"
import { cn } from "cn"
import { Switch as Primitive } from "radix-ui"
import { clamp, follow, motionFactor, spring, useGlassFrames } from "@/lib/glass-motion"
import { createSwitchOptics } from "@/lib/switch-optics"

type Props = React.ComponentProps<typeof Primitive.Root> & { size?: "sm" | "default" }

function Switch({
  className, size = "default", checked, defaultChecked, onCheckedChange, ref, asChild, children,
  onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onLostPointerCapture, onClick,
  ...props
}: Props) {
  const node = React.useRef<HTMLButtonElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const [local, setLocal] = React.useState(defaultChecked ?? false)
  const active = checked ?? local
  const [springs] = React.useState(() => [
    spring(+active), spring(0, "thumb"), spring(+active),
  ])
  const [position,lift,tint] = springs
  const painter = React.useRef<ReturnType<typeof createSwitchOptics>>(null)
  const gesture = React.useRef<{ id: number; start: number; base: number; dragged: boolean; samples: Samples; direction: number; travel: number } | null>(null)
  const dragChoice = React.useRef<boolean | null>(null)
  const invalidate = useGlassFrames(node, springs, () => {
    const element = node.current
    if (!element || !painter.current) return
    const style = getComputedStyle(element)
    painter.current(
      position.value, clamp(lift.value,0,1.12), clamp(tint.value),
      style.getPropertyValue("--meniscus-switch-on").trim() || "#34c759",
      style.getPropertyValue("--meniscus-track").trim() || "#8e8e93",
      style.getPropertyValue("--meniscus-lens").trim() || "#f2f2f7",
      clamp(parseFloat(style.getPropertyValue("--meniscus-glass")) || 0, 0, 1.5),
    )
  })

  React.useImperativeHandle(ref, () => node.current!, [])
  React.useLayoutEffect(() => {
    const element = node.current
    if (!element || !canvas.current) return
    painter.current = createSwitchOptics(canvas.current)
    element.toggleAttribute("data-optics", !!painter.current)
    const observer = new MutationObserver(invalidate)
    observer.observe(document.documentElement, { attributes: true })
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    motion.addEventListener("change", invalidate)
    invalidate()
    return () => {
      observer.disconnect()
      motion.removeEventListener("change", invalidate)
    }
  }, [])
  React.useLayoutEffect(() => {
    if (!gesture.current) position.target = tint.target = +active
    invalidate()
  }, [active])

  function release(event: React.PointerEvent<HTMLButtonElement>, commit: boolean) {
    const action = gesture.current
    if (!action || action.id !== event.pointerId) return
    gesture.current = null
    action.samples.add(event)
    const velocity = commit && action.dragged ? action.samples.velocity()[0] * action.direction / action.travel : 0
    const rect = event.currentTarget.getBoundingClientRect()
    const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom
    dragChoice.current = !commit ? active : action.dragged ? project(position.value, velocity) >= .5 : outside ? active : null
    if (action.dragged) position.velocity = tint.velocity = velocity
    lift.target = 0
    position.target = tint.target = +active
    invalidate()
  }

  const visuals = <>
    <Primitive.Thumb data-slot="switch-thumb" className="meniscus-switch-thumb" />
    <canvas aria-hidden ref={canvas} className="meniscus-switch-canvas" />
  </>
  const child = React.isValidElement<{children?: React.ReactNode}>(children) ? children : null
  return (
    <Primitive.Root
      {...props}
      asChild={asChild && !!child}
      ref={node}
      checked={active}
      onCheckedChange={value => {
        if (checked === undefined) setLocal(value)
        onCheckedChange?.(value)
      }}
      data-slot="switch"
      data-size={size}
      className={cn("meniscus-switch peer disabled:opacity-50", className)}
      onPointerDown={event => {
        onPointerDown?.(event)
        if (event.defaultPrevented || event.currentTarget.disabled || event.button !== 0 || !event.isPrimary) return
        dragChoice.current = null
        const samples = new Samples()
        samples.add(event)
        const direction = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1
        gesture.current = { samples, direction, travel: limits.travel * (size === "sm" ? .75 : 1), id: event.pointerId, start: event.clientX, base: position.value, dragged: false }
        if (motionFactor(event.currentTarget)) {
          lift.target = 1
          lift.step(limits.firstStep)
        }
        event.currentTarget.setPointerCapture(event.pointerId)
        invalidate()
      }}
      onPointerMove={event => {
        onPointerMove?.(event)
        const action = gesture.current
        if (event.defaultPrevented || !action || action.id !== event.pointerId) return
        action.samples.add(event)
        const delta = (event.clientX - action.start) * action.direction
        action.dragged ||= Math.abs(delta) > limits.slop
        if (action.dragged) {
          follow(position, clamp(action.base + delta / action.travel))
          follow(tint, position.value)
          invalidate()
        }
      }}
      onPointerUp={event => { onPointerUp?.(event); release(event, !event.defaultPrevented) }}
      onPointerCancel={event => { onPointerCancel?.(event); release(event, false) }}
      onLostPointerCapture={event => { onLostPointerCapture?.(event); release(event, false) }}
      onClick={event => {
        if (dragChoice.current === active && event.detail) event.preventDefault()
        else onClick?.(event)
        dragChoice.current = null
      }}
    >
      {asChild && child
        ? React.cloneElement(child, undefined, <>{visuals}{child.props.children}</>)
        : visuals}
    </Primitive.Root>
  )
}

export { Switch }
