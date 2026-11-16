"use client"

import { useCallback } from "react"
import { createGlassRefraction } from "@/lib/glass-refraction"

function keepInsideViewport(node: HTMLElement) {
  const wrapper = node.closest<HTMLElement>("[data-radix-popper-content-wrapper]")
  const view = node.ownerDocument.defaultView
  if (!wrapper || !view) return

  const update = () => {
    const { left, right } = wrapper.getBoundingClientRect()
    const viewport = view.visualViewport
    const start = (viewport?.offsetLeft ?? 0) + 8
    const end = viewport
      ? Math.min(viewport.offsetLeft + viewport.width, node.ownerDocument.documentElement.clientWidth) - 8
      : node.ownerDocument.documentElement.clientWidth - 8
    const x = Math.max(start - left, Math.min(0, end - right))
    node.style.setProperty("--meniscus-submenu-shift", `${Math.round(x)}px`)
  }

  const position = new MutationObserver(update)
  position.observe(wrapper, { attributes: true, attributeFilter: ["style"] })
  const size = new ResizeObserver(update)
  size.observe(wrapper)
  view.addEventListener("resize", update)
  view.visualViewport?.addEventListener("resize", update)
  update()
  return () => {
    position.disconnect()
    size.disconnect()
    view.removeEventListener("resize", update)
    view.visualViewport?.removeEventListener("resize", update)
    node.style.removeProperty("--meniscus-submenu-shift")
  }
}

export function useGlassSurface<T extends HTMLElement>(ref?: React.Ref<T>, bend = 1, constrainX = false) {
  return useCallback((node: T | null) => {
    const teardown = typeof ref === "function" ? ref(node) : undefined
    if (ref && typeof ref !== "function") ref.current = node
    const exposeNull = () => {
      if (typeof teardown === "function") teardown()
      else if (typeof ref === "function") ref(null)
      else if (ref) ref.current = null
    }
    if (!node) return
    const releasePosition = constrainX ? keepInsideViewport(node) : undefined
    const lens = createGlassRefraction(node,bend)
    if (!lens) return () => { releasePosition?.(); exposeNull() }
    const update = () => {
      const width = node.offsetWidth
      const height = node.offsetHeight
      const style = getComputedStyle(node)
      const radii = [style.borderTopLeftRadius,style.borderTopRightRadius,
        style.borderBottomRightRadius,style.borderBottomLeftRadius].map(value=>{
        const number = Number.parseFloat(value) || 0
        return value.endsWith("%") ? Math.min(width,height)*number/100 : number
      })
      lens.update({width,height,radii})
    }
    const size = new ResizeObserver(update)
    size.observe(node)
    update()
    return () => {
      size.disconnect()
      lens.disconnect()
      releasePosition?.()
      exposeNull()
    }
  },[ref,bend,constrainX])
}
