import { useLayoutEffect, useRef } from "react"

export const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(value, max))
export const mix = (a: number, b: number, amount: number) => a + (b - a) * amount
export function smoothstep(start: number, end: number, value: number) {
  const t = clamp((value - start) / (end - start))
  return t * t * (3 - 2 * t)
}

export function spring(value: number, stiffness: number, damping: number) {
  return { value, target: value, velocity: 0, stiffness, damping }
}

export type Spring = ReturnType<typeof spring>

export function follow(s: Spring, value: number, velocity = 0) {
  s.value = s.target = value
  s.velocity = velocity
}

function advance(s: Spring, dt: number) {
  for (let remaining = dt; remaining > 0; remaining -= .008) {
    const step = Math.min(.008, remaining)
    s.velocity += ((s.target - s.value) * s.stiffness - s.velocity * s.damping) * step
    s.value += s.velocity * step
  }
  if (Math.abs(s.target - s.value) >= .001 || Math.abs(s.velocity) >= .026) return true
  follow(s, s.target)
  return false
}

export function motionFactor(element: HTMLElement) {
  const root = element.closest<HTMLElement>("[data-meniscus-motion]")
  const preference = root?.dataset.meniscusMotion
  if (preference === "reduce" || preference === "off" || (preference !== "full" && matchMedia("(prefers-reduced-motion: reduce)").matches)) return 0
  const factor = parseFloat(getComputedStyle(element).getPropertyValue("--meniscus-motion"))
  return Number.isFinite(factor) ? clamp(factor, 0, 2) : 1
}

export function useGlassFrames(
  element: React.RefObject<HTMLElement | null>,
  springs: Spring[],
  paint: () => void,
) {
  const frame = useRef(0)
  const previous = useRef(0)
  const intensity = useRef(1)
  const stopWatching = useRef<(() => void) | null>(null)
  const render = useRef(paint)
  const values = useRef(springs)
  useLayoutEffect(() => {
    render.current = paint
    values.current = springs
  })
  useLayoutEffect(() => () => {
    cancelAnimationFrame(frame.current)
    frame.current = 0
    stopWatching.current?.()
    stopWatching.current = null
  }, [])
  function draw(now: number) {
    frame.current = 0
    const node = element.current
    if (!node) {
      stopWatching.current?.()
      stopWatching.current = null
      return
    }
    const elapsed = Math.min(.033, (now - previous.current) / 1000)
    previous.current = now
    const factor = intensity.current
    let moving = false
    for (const s of values.current) {
      if (factor === 0) follow(s, s.target)
      else moving = advance(s, elapsed / Math.max(.25, factor)) || moving
    }
    render.current()
    if (moving) frame.current = requestAnimationFrame(draw)
    else {
      stopWatching.current?.()
      stopWatching.current = null
    }
  }
  return function invalidate() {
    if (frame.current) return
    const node = element.current
    if (!node) return
    const refresh = () => { intensity.current = motionFactor(node) }
    refresh()
    const media = matchMedia("(prefers-reduced-motion: reduce)")
    const observer = new MutationObserver(refresh)
    const options = { attributeFilter: ["data-meniscus-motion", "style", "class"] }
    const root = node.ownerDocument.documentElement
    const preference = node.closest("[data-meniscus-motion]")
    observer.observe(root, options)
    if (preference && preference !== root && preference !== node) observer.observe(preference, options)
    media.addEventListener("change", refresh)
    stopWatching.current = () => {
      observer.disconnect()
      media.removeEventListener("change", refresh)
    }
    previous.current = performance.now()
    frame.current = requestAnimationFrame(draw)
  }
}
