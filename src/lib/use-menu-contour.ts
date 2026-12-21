import { useLayoutEffect, useRef, useState } from "react"
import { clamp, follow, motionFactor, smoothstep, spring, useGlassFrames } from "@/lib/glass-motion"
import { during } from "@/lib/motion-spring"
import { menuContour } from "@/lib/menu-contour"
import { createGlassRefraction } from "@/lib/glass-refraction"

export function useMenuContour(node: React.RefObject<HTMLDivElement | null>, element: HTMLDivElement | null, submenu = false) {
  const [progress] = useState(() => spring(0, "present-menu"))
  // Keep the small edge oscillation independent of the main expansion.
  const [ripple] = useState(() => spring(0, "ripple"))
  const anchor = useRef<HTMLElement | null>(null)
  const bounds = useRef<DOMRect | null>(null)
  const refraction = useRef<ReturnType<typeof createGlassRefraction>>(undefined)

  function restoreTrigger() {
    if (!submenu) {
      anchor.current?.style.removeProperty("--meniscus-trigger-opacity")
      anchor.current?.removeAttribute("data-meniscus-anchor")
    }
  }

  const layout = useRef<{ panel: DOMRect; source: DOMRect; bleed: number; side: string } | null>(null)

  // Measure only when Radix positions the portal or either box changes size.
  function measure() {
    if (!element) return
    const panel = element.getBoundingClientRect()
    const id = element.getAttribute("aria-labelledby")
    const trigger = id ? document.getElementById(id) : null
    if (trigger) {
      anchor.current = trigger
      bounds.current = trigger.getBoundingClientRect()
    }
    const triggerBounds = bounds.current
    if (!triggerBounds || !panel.width || !panel.height) return
    // Radix parks the portal offscreen until its first positioning pass.
    if (panel.bottom < -1000 || panel.right < -1000) return
    const side = element.dataset.meniscusPlacement ?? element.dataset.side ?? "bottom"
    const source = submenu ? submenuOrigin(panel, triggerBounds, side) : triggerBounds
    const bleed = Math.ceil(Math.max(0,panel.top-source.top,panel.left-source.left,
      source.right-panel.right,source.bottom-panel.bottom) + 12)
    layout.current = { panel, source, bleed, side }
    paint()
  }

  function paint() {
    if (!element || !layout.current) return
    const { panel, source, bleed, side } = layout.current
    const trigger = anchor.current
    const p = clamp(progress.value, 0, 1.012)
    const stretch = ripple.value * (submenu ? 1.4 : 3) * smoothstep(0, .45, p)
    const shape = menuContour(panel, source, p, bleed, side, stretch)
    element.querySelector("[data-meniscus-rim]")?.setAttribute("d", shape.path)
    const style = element.style
    style.setProperty("--meniscus-contour", shape.clip)
    style.setProperty("--meniscus-bleed", `-${bleed}px`)
    style.setProperty("--meniscus-material-contour", shape.material)
    style.setProperty("--meniscus-menu-visibility", String(smoothstep(0,.14,p)))
    style.setProperty("--meniscus-menu-shadow", String(smoothstep(.94, 1, p)))
    style.setProperty("--meniscus-ink", String(smoothstep(.22,.88,p)))

    // Blur only the text layer in motion, never the entire refractive surface.
    const blur = Math.min(2.4, Math.abs(progress.velocity) * .38)
    style.setProperty("--meniscus-ink-filter", blur > .12 ? `blur(${blur.toFixed(1)}px)` : "none")
    // Generate one displacement map for the final bounds, outside the moving frames.
    if (p === 1 && progress.velocity === 0) {
      refraction.current?.update({
        width: panel.width + bleed * 2,
        height: panel.height + bleed * 2,
        radii: [34,34,34,34],
        panel: { x: bleed, y: bleed, width: panel.width, height: panel.height },
      })
    }
    if (!submenu && p > .008 && trigger) {
      trigger.setAttribute("data-meniscus-anchor","")
      trigger.style.setProperty("--meniscus-trigger-opacity",String(1-smoothstep(0,.25,p)))
    } else restoreTrigger()
  }

  const invalidate = useGlassFrames(node,[progress, ripple],paint)
  useLayoutEffect(() => {
    if (!element) return
    refraction.current = createGlassRefraction(element,1.75)
    let release: (() => void) | undefined
    const sync = () => {
      const open = element.dataset.state === "open"
      const changed = progress.target !== +open
      progress.token = open ? "present-menu" : "dismiss"
      progress.to(+open, progress.token)
      if (!motionFactor(element) || (!submenu && open && element.matches(":has(:focus-visible)"))) {
        follow(progress,+open)
        follow(ripple, 0)
      } else if (changed) {
        ripple.velocity = clamp(ripple.velocity + (open ? 42 : -34), -45, 45)
      }
      measure()
      invalidate()
      release?.()
      if (!open) {
        release = during(() => {
          if (!element.isConnected || element.dataset.state !== "closed") return false
          if (progress.value !== 0 || progress.velocity !== 0) return true
          element.dispatchEvent(new AnimationEvent("animationend",{animationName:"meniscus-retain",bubbles:true}))
          return false
        })
      }
    }
    const observer = new MutationObserver(sync)
    observer.observe(element,{attributes:true,attributeFilter:["data-state","data-side","data-meniscus-placement"]})
    const position = new MutationObserver(measure)
    if (element.parentElement) position.observe(element.parentElement, { attributes: true, attributeFilter: ["style"] })
    const resize = new ResizeObserver(measure)
    resize.observe(element)
    const userPreference = matchMedia("(prefers-reduced-motion: reduce)")
    userPreference.addEventListener("change",sync)
    sync()
    if (anchor.current) resize.observe(anchor.current)
    return () => {
      release?.()
      observer.disconnect()
      position.disconnect()
      resize.disconnect()
      layout.current = null
      userPreference.removeEventListener("change",sync)
      refraction.current?.disconnect()
      restoreTrigger()
      if (element.dataset.state === "closed") follow(progress,0)
    }
  },[element,progress,ripple,submenu])
}

function submenuOrigin(panel: DOMRect, trigger: DOMRect, side: string) {
  // Start as a shallow lip against the parent, then grow directly into the panel.
  if (side === "top" || side === "bottom") {
    const width = panel.width * .52
    return new DOMRect(panel.left + (panel.width - width) / 2, side === "top" ? panel.bottom - 6 : panel.top, width, 6)
  }
  const height = Math.min(trigger.height, panel.height) * .78
  return new DOMRect(side === "left" ? panel.right - 6 : panel.left, panel.top + (trigger.height - height) / 2, 6, height)
}
