"use client"

import { useCallback } from "react"
import { createGlassRefraction } from "@/lib/glass-refraction"

export function useGlassSurface<T extends HTMLElement>(ref?: React.Ref<T>, bend = 1) {
  return useCallback((node: T | null) => {
    const teardown = typeof ref === "function" ? ref(node) : undefined
    if (ref && typeof ref !== "function") ref.current = node
    const exposeNull = () => {
      if (typeof teardown === "function") teardown()
      else if (typeof ref === "function") ref(null)
      else if (ref) ref.current = null
    }
    if (!node) return
    const lens = createGlassRefraction(node,bend)
    if (!lens) return exposeNull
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
      exposeNull()
    }
  },[ref,bend])
}
