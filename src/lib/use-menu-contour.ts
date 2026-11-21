import { useLayoutEffect, useRef, useState } from "react"
import { clamp, follow, mix, motionFactor, smoothstep, spring, useGlassFrames } from "@/lib/glass-motion"
import { menuContour } from "@/lib/menu-contour"
import { createGlassRefraction } from "@/lib/glass-refraction"

export function useMenuContour(node: React.RefObject<HTMLDivElement | null>, element: HTMLDivElement | null, submenu = false) {
  const [progress] = useState(() => submenu ? spring(0, 360, 31) : spring(0, 252, 22))
  const anchor = useRef<HTMLElement | null>(null)
  const bounds = useRef<DOMRect | null>(null)
  const refraction = useRef<ReturnType<typeof createGlassRefraction>>(undefined)

  function restoreTrigger() {
    if (!submenu) {
      anchor.current?.style.removeProperty("--meniscus-trigger-opacity")
      anchor.current?.removeAttribute("data-meniscus-anchor")
    }
  }

  function paint() {
    if (!element) return
    const p = clamp(progress.value,0,1.075)
    const panel = element.getBoundingClientRect()
    const id = element.getAttribute("aria-labelledby")
    const trigger = id ? document.getElementById(id) : null
    if (trigger) {
      if (!submenu) anchor.current = trigger
      bounds.current = trigger.getBoundingClientRect()
    }
    const triggerBounds = bounds.current
    if (!triggerBounds || !panel.width || !panel.height) return

    const side = element.dataset.meniscusPlacement ?? element.dataset.side ?? "bottom"
    const source = submenu ? submenuOrigin(panel, triggerBounds, side) : triggerBounds
    const path = menuContour(panel,source,p,side,0,!submenu)
    const rim = element.querySelector<SVGPathElement>("[data-meniscus-rim]")
    rim?.setAttribute("d",path)
    element.style.setProperty("--meniscus-contour", `path("${path}")`)
    element.style.setProperty("--meniscus-menu-visibility", String(smoothstep(0,.15,p)))
    element.style.setProperty("--meniscus-ink", String(smoothstep(submenu ? .16 : .24, .84, p)))
    const bleed = Math.ceil(Math.max(0,panel.top-source.top,panel.left-source.left,
      source.right-panel.right,source.bottom-panel.bottom) + 24)
    element.style.setProperty("--meniscus-bleed", `-${bleed}px`)
    const material = menuContour(panel,source,p,side,bleed,!submenu)
    element.style.setProperty("--meniscus-material-contour", `path("${material}")`)
    if (p > .015) {
      const radius = mix(Math.min(source.width, source.height) / 2, 27, Math.min(p, 1))
      refraction.current?.update({
        width: panel.width + bleed * 2,
        height: panel.height + bleed * 2,
        radii: [radius, radius, radius, radius],
        panel: {
          x: mix(source.left - panel.left, 0, p) + bleed,
          y: mix(source.top - panel.top, 0, p) + bleed,
          width: mix(source.width, panel.width, p),
          height: mix(source.height, panel.height, p),
        },
      })
    }
    if (!submenu && p > .008 && trigger) {
      trigger.setAttribute("data-meniscus-anchor","")
      trigger.style.setProperty("--meniscus-trigger-opacity",String(1-smoothstep(0,.25,p)))
    } else restoreTrigger()
  }

  const invalidate = useGlassFrames(node,[progress],paint)
  useLayoutEffect(() => {
    if (!element) return
    refraction.current = createGlassRefraction(element,1.75)
    const sync = () => {
      const open = element.dataset.state === "open"
      const immediate = element.hasAttribute("data-meniscus-immediate")
      if (open && immediate) element.removeAttribute("data-meniscus-immediate")
      progress.target = +open
      if (!motionFactor(element) || immediate || (!submenu && open && element.matches(":has(:focus-visible)"))) {
        follow(progress,+open)
      }
      paint()
      invalidate()
    }
    const observer = new MutationObserver(sync)
    observer.observe(element,{attributes:true,attributeFilter:["data-state","data-side","data-meniscus-placement"]})
    const resize = new ResizeObserver(paint)
    resize.observe(element)
    const userPreference = matchMedia("(prefers-reduced-motion: reduce)")
    userPreference.addEventListener("change",sync)
    sync()
    return () => {
      observer.disconnect()
      resize.disconnect()
      userPreference.removeEventListener("change",sync)
      refraction.current?.disconnect()
      restoreTrigger()
      if (element.dataset.state === "closed") follow(progress,0)
    }
  },[element,progress,submenu])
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
