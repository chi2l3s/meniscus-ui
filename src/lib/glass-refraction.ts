type Shape = { width: number; height: number; radii?: number[]; path?: string }

const svgNS = "http://www.w3.org/2000/svg"
const svg = <K extends keyof SVGElementTagNameMap>(tag: K) => document.createElementNS(svgNS,tag)
let nextId = 0

// SVG-backed backdrop filters sample the real composited backdrop in Chromium.
// Other engines keep the CSS material when they cannot use an SVG backdrop.
function supportsRefraction() {
  return typeof window !== "undefined"
    && /(?:Chrome|Chromium|Edg)\//.test(navigator.userAgent)
    && CSS.supports("backdrop-filter","url(#glass-refraction)")
    && typeof Path2D !== "undefined"
}

function displacement(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  shape: Shape,
) {
  const sample = Math.max(1.8,shape.width/192,shape.height/160)
  const w = Math.max(2,Math.ceil(shape.width/sample))
  const h = Math.max(2,Math.ceil(shape.height/sample))
  canvas.width = w
  canvas.height = h
  const stepX = shape.width/w
  const stepY = shape.height/h
  const diagonal = Math.hypot(stepX,stepY)
  context.setTransform(1/stepX,0,0,1/stepY,0,0)
  if (shape.path) context.fill(new Path2D(shape.path))
  else {
    context.beginPath()
    context.roundRect(0,0,shape.width,shape.height,shape.radii ?? 0)
    context.fill()
  }
  const ink = context.getImageData(0,0,w,h).data
  const map = context.createImageData(w,h)
  const distance = new Float32Array(w*h)
  const inside = (i: number) => ink[i*4+3]>=128
  // Seed the signed distance field at the actual contour and propagate it in two passes.
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y*w+x
    const side = inside(i)
    const partial = ink[i*4+3] > 0 && ink[i*4+3] < 255
    distance[i] = partial
      || (x>0 && inside(i-1)!==side) || (x<w-1 && inside(i+1)!==side)
      || (y>0 && inside(i-w)!==side) || (y<h-1 && inside(i+w)!==side)
      || (side && (x===0 || y===0 || x===w-1 || y===h-1))
      ? (partial ? Math.abs(ink[i*4+3]/255-.5)*sample : sample*.5)
      : 100000
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y*w+x
    if (x>0) distance[i] = Math.min(distance[i],distance[i-1]+stepX)
    if (y>0) {
      distance[i] = Math.min(distance[i],distance[i-w]+stepY)
      if (x>0) distance[i] = Math.min(distance[i],distance[i-w-1]+diagonal)
      if (x<w-1) distance[i] = Math.min(distance[i],distance[i-w+1]+diagonal)
    }
  }
  for (let y = h-1; y >= 0; y--) for (let x = w-1; x >= 0; x--) {
    const i = y*w+x
    if (x<w-1) distance[i] = Math.min(distance[i],distance[i+1]+stepX)
    if (y<h-1) {
      distance[i] = Math.min(distance[i],distance[i+w]+stepY)
      if (x>0) distance[i] = Math.min(distance[i],distance[i+w-1]+diagonal)
      if (x<w-1) distance[i] = Math.min(distance[i],distance[i+w+1]+diagonal)
    }
  }
  for (let i = 0; i < distance.length; i++) if (inside(i)) distance[i] = -distance[i]

  function signed(x: number,y: number) {
    if (x<0 || x>=w || y<0 || y>=h) return sample*.8
    return distance[y*w+x]
  }
  const edgeWidth = Math.min(14,Math.min(shape.width,shape.height)*.23)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y*w+x
    const d = distance[i]
    let dx = 0
    let dy = 0
    if (d < sample && d > -edgeWidth*4) {
      const nx = (signed(x+1,y)-signed(x-1,y))/(2*stepX)
      const ny = (signed(x,y+1)-signed(x,y-1))/(2*stepY)
      const length = Math.hypot(nx,ny) || 1
      // Same inward, exponential edge sampling as the Sleep 3 optical pass.
      const strength = Math.exp(-Math.abs(d)/edgeWidth)
      dx = -nx/length*strength*.43
      dy = -ny/length*strength*.43
    }
    const body = d<0 ? .026 : 0
    map.data[i*4] = 255*(.5+dx-body*((x+.5)/w*2-1))
    map.data[i*4+1] = 255*(.5+dy-body*((y+.5)/h*2-1))
    map.data[i*4+2] = 128
    map.data[i*4+3] = 255
  }
  context.setTransform(1,0,0,1,0,0)
  context.putImageData(map,0,0)
  return canvas.toDataURL()
}

export function createGlassRefraction(element: HTMLElement, bend = 1) {
  if (!supportsRefraction()) return
  const canvas = element.ownerDocument.createElement("canvas")
  const context = canvas.getContext("2d",{ willReadFrequently:true })
  if (!context) return
  const root = svg("svg")
  const filter = svg("filter")
  const image = svg("feImage")
  const field = svg("feDisplacementMap")
  const id = "meniscus-refraction-"+(++nextId)
  root.setAttribute("aria-hidden","true")
  root.setAttribute("width","0")
  root.setAttribute("height","0")
  root.style.cssText = "position:fixed;inset:0;pointer-events:none"
  filter.id = id
  filter.setAttribute("x","0%")
  filter.setAttribute("y","0%")
  filter.setAttribute("width","100%")
  filter.setAttribute("height","100%")
  filter.setAttribute("color-interpolation-filters","sRGB")
  image.setAttribute("x","0")
  image.setAttribute("y","0")
  image.setAttribute("preserveAspectRatio","none")
  image.setAttribute("result","vector")
  field.setAttribute("in","SourceGraphic")
  field.setAttribute("in2","vector")
  field.setAttribute("xChannelSelector","R")
  field.setAttribute("yChannelSelector","G")
  filter.append(image,field)
  root.append(filter)
  element.ownerDocument.body.append(root)

  let timer: ReturnType<typeof setTimeout> | undefined
  let latest: Shape | undefined
  let rendered = ""
  let lastFrame = -Infinity
  function updateStrength() {
    const intensity = Number.parseFloat(getComputedStyle(element).getPropertyValue("--meniscus-glass"))
    const amount = Number.isFinite(intensity) ? Math.max(0,Math.min(intensity,1.5)) : 1
    field.setAttribute("scale",String(52*bend*amount))
  }
  function draw() {
    timer = undefined
    if (!latest || !element.isConnected) return
    const {width,height,path,radii} = latest
    const key = [width,height,path ?? radii?.join(":")].join("|")
    if (key === rendered || width < 2 || height < 2) return
    lastFrame = performance.now()
    const data = displacement(canvas,context!,latest)
    image.setAttribute("width",String(width))
    image.setAttribute("height",String(height))
    image.setAttribute("href",data)
    element.style.setProperty("--meniscus-refraction",`url("#${id}")`)
    element.style.setProperty("--meniscus-material-blur","1.15px")
    rendered = key
    updateStrength()
  }
  function update(shape: Shape) {
    latest = shape
    if (timer !== undefined) return
    const untilNext = 32-(performance.now()-lastFrame)
    if (untilNext > 0) timer = setTimeout(draw,untilNext)
    else draw()
  }

  const theme = new MutationObserver(updateStrength)
  theme.observe(element.ownerDocument.documentElement,{attributes:true,attributeFilter:["style","class"]})
  const preferences = [
    matchMedia("(prefers-reduced-transparency: reduce)"),
    matchMedia("(prefers-contrast: more)"),
  ]
  preferences.forEach(preference=>preference.addEventListener("change",updateStrength))
  return {
    update,
    disconnect() {
      clearTimeout(timer)
      theme.disconnect()
      preferences.forEach(preference=>preference.removeEventListener("change",updateStrength))
      element.style.removeProperty("--meniscus-refraction")
      element.style.removeProperty("--meniscus-material-blur")
      root.remove()
    },
  }
}
