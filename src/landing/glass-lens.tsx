import * as React from "react"
import gsap from "gsap"
import { clamp, motionFactor } from "@/lib/glass-motion"
import { useGlassSurface } from "@/lib/use-glass-surface"

export function GlassLens({ interactive = false }: { interactive?: boolean }) {
  const lens = React.useRef<HTMLDivElement>(null)
  const surface = useGlassSurface(lens, 1.05, false, "lens")
  const [touched, setTouched] = React.useState(false)
  const drag = React.useRef<{ id: number; x: number; y: number; fromX: number; fromY: number; horizontal: boolean } | null>(null)
  const hints = React.useId()

  function position(element: HTMLElement) {
    return { x: Number(gsap.getProperty(element, "x")), y: Number(gsap.getProperty(element, "y")) }
  }

  function bounds(element: HTMLElement) {
    const stage = element.parentElement!
    return {
      x: Math.max(0, (stage.clientWidth - element.offsetWidth) / 2 - 10),
      y: Math.max(0, (stage.clientHeight - element.offsetHeight) / 2 - 10),
    }
  }

  function settle(element: HTMLElement, x: number, y: number) {
    const limit = bounds(element)
    const target = { x: clamp(x, -limit.x, limit.x), y: clamp(y, -limit.y, limit.y) }
    gsap.killTweensOf(element, "x,y,scale")
    const duration = motionFactor(element) * .36
    if (duration) gsap.to(element, { ...target, scale: 1, duration, ease: "back.out(1.12)", overwrite: "auto" })
    else gsap.set(element, { ...target, scale: 1 })
  }

  React.useLayoutEffect(() => {
    const element = lens.current
    const stage = element?.parentElement
    if (!interactive || !element || !stage) return
    const observer = new ResizeObserver(() => {
      if (drag.current || gsap.isTweening(element)) return
      const { x, y } = position(element)
      const limit = bounds(element)
      gsap.set(element, { x: clamp(x, -limit.x, limit.x), y: clamp(y, -limit.y, limit.y) })
    })
    observer.observe(stage)
    const release = () => {
      if (!drag.current) return
      drag.current = null
      element.removeAttribute("data-held")
      const { x, y } = position(element)
      settle(element, x, y)
    }
    window.addEventListener("blur", release)
    return () => {
      observer.disconnect()
      window.removeEventListener("blur", release)
      gsap.killTweensOf(element)
    }
  }, [interactive])

  function finish(event: React.PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return
    const element = event.currentTarget
    drag.current = null
    element.removeAttribute("data-held")
    const { x, y } = position(element)
    settle(element, x, y)
  }

  if (!interactive) return <div ref={surface} className="landing-lens landing-lens-study" data-optical-lens data-landing-glass data-meniscus-lens-lift="1" aria-hidden="true" />

  return <>
    <div ref={surface} className="landing-lens landing-lens-drag" data-optical-lens data-landing-glass data-meniscus-lens-lift="1"
      role="group" tabIndex={0} aria-label="Glass lens" aria-describedby={hints}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return
        const element = event.currentTarget
        gsap.killTweensOf(element, "x,y,scale")
        const { x, y } = position(element)
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, fromX: x, fromY: y, horizontal: event.pointerType === "touch" }
        element.setPointerCapture(event.pointerId)
        element.setAttribute("data-held", "")
        if (motionFactor(element)) gsap.to(element, { scale: 1.04, duration: .14, ease: "power3.out" })
        setTouched(true)
      }}
      onPointerMove={event => {
        const start = drag.current
        if (!start || start.id !== event.pointerId) return
        const element = event.currentTarget
        const limit = bounds(element)
        const rubber = (value: number, maximum: number) => {
          const inside = clamp(value, -maximum, maximum)
          return inside + (value - inside) * .3
        }
        gsap.set(element, {
          x: rubber(start.fromX + event.clientX - start.x, limit.x),
          y: start.horizontal ? start.fromY : rubber(start.fromY + event.clientY - start.y, limit.y),
        })
      }}
      onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}
      onKeyDown={event => {
        const axes: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
        const axis = axes[event.key]
        if (!axis) return
        event.preventDefault()
        const size = event.shiftKey ? 96 : 24
        const { x, y } = position(event.currentTarget)
        setTouched(true)
        settle(event.currentTarget, x + axis[0] * size, y + axis[1] * size)
      }}
    />
    <p className="landing-lens-hint" data-touched={touched} aria-hidden="true">Drag the lens</p>
    <span className="sr-only" id={hints}>Drag the lens or use the arrow keys to move it. Hold Shift for a larger step.</span>
  </>
}
