import { clamp, mix } from "@/lib/glass-motion"

type Point = [number, number]

/**
 * Rotate into the space where the menu opens down. The return path is one
 * clockwise outline, so the drop and the vessel share the same rim and clip.
 */
export function menuContour(panel: DOMRect, anchor: DOMRect, progress: number, side: string, offset = 0, dropEnabled = true) {
  const toLocal = (x: number, y: number): Point => {
    switch (side) {
      case "top": return [-x,-y]
      case "right": return [-y,x]
      case "left": return [y,-x]
      default: return [x,y]
    }
  }
  const toPanel = (x: number, y: number): Point => {
    switch (side) {
      case "top": return [-x,-y]
      case "right": return [y,-x]
      case "left": return [-y,x]
      default: return [x,y]
    }
  }
  const box = (rect: DOMRect) => {
    const a = toLocal(rect.left-panel.left,rect.top-panel.top)
    const b = toLocal(rect.right-panel.left,rect.bottom-panel.top)
    return { l:Math.min(a[0],b[0]), r:Math.max(a[0],b[0]), t:Math.min(a[1],b[1]), b:Math.max(a[1],b[1]) }
  }
  const from = box(anchor)
  const to = box(panel)
  const p = clamp(progress,0,1.075)
  const left = mix(from.l,to.l,p)
  const right = mix(from.r,to.r,p)
  const top = mix(from.t,to.t,p)
  const bottom = mix(from.b,to.b,p)
  const triggerRadius = Math.min(from.r-from.l,from.b-from.t)/2
  const radius = Math.min((right-left)/2,(bottom-top)/2,mix(triggerRadius,27,clamp(p)))
  const point = (x: number,y: number) => toPanel(x,y).map(value=>Math.round((value+offset)*100)/100).join(" ")

  const anchorX = (from.l+from.r)/2
  const anchorY = (from.t+from.b)/2
  const gap = top-anchorY
  const drop = triggerRadius*.68*clamp((p-.26)/.53)
  const room = (right-left)/2-radius
  const spread = Math.min(drop*.98,room*.92)
  const neckX = clamp(anchorX,left+radius+spread,right-radius-spread)
  const neckY = mix(anchorY,top,.65)
  const circle = Math.min(drop,Math.max(0,gap*.84))
  const shoulder = circle*.56
  const joinY = anchorY+circle*.829
  const connected = dropEnabled && circle>.85 && spread>.85
  const topEdge = connected
    ? `L ${point(neckX-spread,top)}
       C ${point(neckX-spread*.42,top)} ${point(anchorX-shoulder*.42,neckY)} ${point(anchorX-shoulder,joinY)}
       A ${circle.toFixed(2)} ${circle.toFixed(2)} 0 1 1 ${point(anchorX+shoulder,joinY)}
       C ${point(anchorX+shoulder*.42,neckY)} ${point(neckX+spread*.42,top)} ${point(neckX+spread,top)}`
    : ""
  return `M ${point(left+radius,top)} ${topEdge}
    L ${point(right-radius,top)} Q ${point(right,top)} ${point(right,top+radius)}
    L ${point(right,bottom-radius)} Q ${point(right,bottom)} ${point(right-radius,bottom)}
    L ${point(left+radius,bottom)} Q ${point(left,bottom)} ${point(left,bottom-radius)}
    L ${point(left,top+radius)} Q ${point(left,top)} ${point(left+radius,top)} Z`.replace(/\s+/g," ")
}
