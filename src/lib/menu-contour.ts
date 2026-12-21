import { clamp, mix } from "@/lib/glass-motion"

// Interpolate the four edges together. The edge shared with the trigger stays fixed.
export function menuContour(panel: DOMRect, anchor: DOMRect, progress: number, bleed: number, side: string, stretch: number) {
  const p = clamp(progress, 0, 1.012)
  // Flex only the glass edges. Text remains upright and at native resolution.
  const horizontal = side === "left" || side === "right"
  const dx = horizontal ? stretch : -stretch * .7
  const dy = horizontal ? -stretch * .7 : stretch
  const x = mix(anchor.left - panel.left, 0, p) - dx * (horizontal ? Number(side === "left") : .5)
  const y = mix(anchor.top - panel.top, 0, p) - dy * (horizontal ? .5 : Number(side === "top"))
  const w = mix(anchor.width, panel.width, p) + dx
  const h = mix(anchor.height, panel.height, p) + dy
  const r = Math.min(w / 2, h / 2, mix(Math.min(anchor.width, anchor.height) / 2, 34, clamp(p)))
  const arc = 'A' + r + ' ' + r + ' 0 0 1 '
  const path = `M${x+r} ${y}H${x+w-r}${arc}${x+w} ${y+r}V${y+h-r}${arc}${x+w-r} ${y+h}H${x+r}${arc}${x} ${y+h-r}V${y+r}${arc}${x+r} ${y}Z`
  const inset = (pad: number) =>
    `inset(${y+pad}px ${panel.width-x-w+pad}px ${panel.height-y-h+pad}px ${x+pad}px round ${r}px)`
  return { path, clip: inset(0), material: inset(bleed) }
}
