import { clamp, mix, smoothstep } from "@/lib/glass-motion"

const width = 92
const height = 46
type RGB = [number, number, number]
type RGBA = [number, number, number, number]

function capsule(x: number, y: number, halfW: number, halfH: number) {
  return Math.hypot(Math.max(Math.abs(x) - halfW + halfH, 0), y) - halfH
}

function over(front: RGBA, back: RGBA): RGBA {
  return [
    front[0] + back[0] * (1-front[3]),
    front[1] + back[1] * (1-front[3]),
    front[2] + back[2] * (1-front[3]),
    front[3] + back[3] * (1-front[3]),
  ]
}

export function createSwitchOptics(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d")
  const sampler = document.createElement("canvas")
  sampler.width = sampler.height = 1
  const sample = sampler.getContext("2d", { willReadFrequently: true })
  if (!context || !sample) return null
  const ratio = clamp(canvas.ownerDocument.defaultView?.devicePixelRatio ?? 1, 2.5, 3)
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  const image = context.createImageData(canvas.width, canvas.height)
  const pixelX = width / image.width
  const pixelY = height / image.height
  const palette = new Map<string, RGB>()
  function rgb(css: string): RGB {
    const color = palette.get(css)
    if (color) return color
    sample!.clearRect(0, 0, 1, 1)
    sample!.fillStyle = css
    sample!.fillRect(0, 0, 1, 1)
    const data = sample!.getImageData(0, 0, 1, 1).data
    const result: RGB = [data[0]/255, data[1]/255, data[2]/255]
    if (palette.size > 16) palette.clear()
    palette.set(css, result)
    return result
  }
  const coverage = (distance: number) => 1-smoothstep(-.5/ratio,.5/ratio,distance)
  return function paint(position: number, lift: number, tint: number, on: string, off: string, glass: string, intensity: number) {
    const start = rgb(off)
    const end = rgb(on)
    const pigment = start.map((channel,i) => mix(channel,end[i],tint)) as RGB
    const surface = rgb(glass)
    const center = width/2 + (22 + 6*lift)*(clamp(position,-.06,1.06) - .5)
    const halfW = (38+20*lift)/2
    const halfH = (24+14*lift)/2
    const refraction = clamp(lift*intensity,0,1.2)
    function track(x: number, y: number): RGBA {
      const alpha = coverage(capsule(x-width/2, y-height/2, 32, 14)) * mix(.3, 1, clamp(tint))
      return [pigment[0]*alpha, pigment[1]*alpha, pigment[2]*alpha, alpha]
    }
    const stops: RGBA[] = [[1,1,1,.46], [...pigment,.36], [0,0,0,.43], [...pigment,.77]]
    const sweepX = halfW*1.24
    const sweepY = halfH*2
    for (let row = 0; row < image.height; row++) {
      for (let column = 0; column < image.width; column++) {
        const x = (column+.5)*pixelX
        const y = (row+.5)*pixelY
        const dx = x-center
        const dy = y-height/2
        const distance = capsule(dx,dy,halfW,halfH)
        const lens = coverage(distance)
        const i = (row*image.width+column)*4
        if (lens === 0 && (Math.abs(y-height/2) > 16 || Math.abs(x-width/2) > 33)) {
          image.data[i+3] = 0
          continue
        }
        let color = track(x,y)
        // SwitchRefraction samples the pigment track, including two offset rim samples.
        if (refraction > .03 && lens > 0) {
          const u = dx/halfW
          const v = dy/halfH
          const edge = smoothstep(.34,1,Math.hypot(u,v))
          const qx = x - dx*(.15+.17*edge)*refraction
          const qy = y + (dy+u*halfH*.32)*(.64+.49*edge)*refraction
          const core = track(qx,qy)
          const a = track(qx+u*edge*refraction*2.5,qy+v*edge*refraction*2.5)
          const b = track(qx-u*edge*refraction*2,qy-v*edge*refraction*2)
          const prism = [a[0]-core[0],0,b[2]-core[2]]
          const opacity = smoothstep(0,.67,refraction)*lens
          const channels = surface.map((channel,i) => Math.max(0,
            channel*(.84+.22*edge)*(1-core[3])
            + core[i]*(.80+.23*smoothstep(-.72,.46,v))
            + prism[i]*edge*.43)*opacity)
          color = over([channels[0],channels[1],channels[2],opacity],color)
        }
        const white = (1-.96*Math.min(1,refraction))*lens
        color = over([white,white,white,white],color)
        if (refraction > .01 && Math.abs(distance) < 1) {
          const t = clamp(((dx+halfW)*sweepX+(dy+halfH)*sweepY)/(sweepX*sweepX+sweepY*sweepY))*3
          const index = Math.min(2,Math.floor(t))
          const rim = stops[index].map((channel,i) => mix(channel,stops[index+1][i],t-index))
          const alpha = rim[3]*refraction*coverage(Math.abs(distance)-.425)
          color = over([rim[0]*alpha,rim[1]*alpha,rim[2]*alpha,alpha],color)
        }
        const alpha = color[3]
        image.data[i] = alpha ? color[0]/alpha*255 : 0
        image.data[i+1] = alpha ? color[1]/alpha*255 : 0
        image.data[i+2] = alpha ? color[2]/alpha*255 : 0
        image.data[i+3] = alpha*255
      }
    }
    context!.putImageData(image,0,0)
  }
}
