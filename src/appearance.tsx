import { useGlassSurface } from "@/lib/use-glass-surface"
import { glassContact } from "@/lib/glass-contact"
import * as React from "react"
import { Check, X } from "lucide-react"
import { Slider } from "@/components/ui/slider"

const accents = {
  Blue: { light: "#0088ff", dark: "#0091ff", ink: "#005bb0", onLight: "#071321", onDark: "#071321" },
  Iris: { light: "#6155f5", dark: "#6d7cff", ink: "#493bbd", onLight: "#fff", onDark: "#0b1020" },
  Moss: { light: "#386b45", dark: "#a2d7a5", ink: "#315c3c", onLight: "#fff", onDark: "#0c2013" },
  Rose: { light: "#96365c", dark: "#f2a8ce", ink: "#903355", onLight: "#fff", onDark: "#321424" },
}
const defaults = { theme: "system", accent: "Blue", glass: 100, clarity: 72, motion: 100, reduction: "system" } as const
type Settings = {
  theme: "system" | "light" | "dark"
  accent: keyof typeof accents
  clarity: number
  glass: number
  motion: number
  reduction: "system" | "full" | "reduce"
}
const storage = "meniscus.appearance.v2"
const inRange = (n: unknown, fallback: number) => typeof n === "number" && Number.isFinite(n) ? Math.max(0,Math.min(150,n)) : fallback

function restore(): Settings {
  try {
    const stored = localStorage.getItem(storage)
    const s = stored ? JSON.parse(stored) : {
      ...JSON.parse(localStorage.getItem("meniscus.appearance.v1") ?? "{}"),
      accent: defaults.accent,
    }
    return {
      theme: ["system","light","dark"].includes(s.theme) ? s.theme : defaults.theme,
      accent: Object.hasOwn(accents,s.accent) ? s.accent : defaults.accent,
      clarity: Math.min(100,inRange(s.clarity,defaults.clarity)),
      glass: inRange(s.glass,100),
      motion: inRange(s.motion,100),
      reduction: ["system","full","reduce"].includes(s.reduction) ? s.reduction : defaults.reduction,
    }
  } catch { return defaults }
}

export function useAppearance() {
  const [settings,setSettings] = React.useState<Settings>(restore)
  React.useLayoutEffect(() => {
    const root = document.documentElement
    const system = matchMedia("(prefers-color-scheme: dark)")
    const update = () => {
      const dark = settings.theme === "dark" || (settings.theme==="system" && system.matches)
      const accent = accents[settings.accent]
      root.classList.toggle("dark",dark)
      root.dataset.meniscusMotion = settings.motion === 0 ? "off" : settings.reduction
      root.style.setProperty("--meniscus-pigment",accent[dark?"dark":"light"])
      root.style.setProperty("--primary",accent[dark?"dark":"light"])
      root.style.setProperty("--primary-foreground",accent[dark?"onDark":"onLight"])
      root.style.setProperty("--meniscus-accent-ink",dark ? accent.dark : accent.ink)
      root.style.setProperty("--glass-clarity",String(settings.clarity/100))
      root.style.setProperty("--meniscus-glass",String(settings.glass/100))
      root.style.setProperty("--meniscus-motion",String(settings.motion/100))
      root.style.setProperty("--meniscus-css-motion",String(settings.reduction==="reduce"?0:settings.motion/100))
    }
    update()
    system.addEventListener("change",update)
    try { localStorage.setItem(storage,JSON.stringify(settings)) } catch {}
    return () => system.removeEventListener("change",update)
  },[settings])
  return { settings,setSettings }
}

export function Appearance({ settings,setSettings,close }: ReturnType<typeof useAppearance> & { close: () => void }) {
  const panel = React.useRef<HTMLElement>(null)
  const surface = useGlassSurface(panel)
  React.useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key==="Escape") { close(); document.querySelector<HTMLButtonElement>(".appearance-button")?.focus() }
    }
    function outside(e: PointerEvent) {
      const target = e.target
      if (target instanceof Element && !panel.current?.contains(target) && !target.closest(".appearance-button")) close()
    }
    document.addEventListener("keydown",escape)
    document.addEventListener("pointerdown",outside)
    return () => {
      document.removeEventListener("keydown",escape)
      document.removeEventListener("pointerdown",outside)
    }
  },[close])
  const update = <K extends keyof Settings>(key: K,value: Settings[K]) => setSettings(prev=>({...prev,[key]:value}))
  return <section className="appearance-panel" id="appearance" aria-labelledby="appearance-title" ref={surface} data-slot="appearance-panel">
    <div className="appearance-title"><h2 id="appearance-title">Appearance</h2><button {...glassContact} aria-label="Close appearance" onClick={close}><X size={17}/></button></div>
    <fieldset><legend>Theme</legend><div className="setting-segment">
      {(["light","dark","system"] as const).map(theme=><button {...glassContact} key={theme} aria-pressed={settings.theme===theme} onClick={()=>update("theme",theme)}>{theme}</button>)}
    </div></fieldset>
    <fieldset><legend>Accent</legend><div className="accent-options">{Object.entries(accents).map(([name,color])=>
      <button {...glassContact} key={name} style={{"--swatch":color.light} as React.CSSProperties} title={name} aria-label={name} aria-pressed={settings.accent===name}
        onClick={()=>update("accent",name as Settings["accent"])}><span>{settings.accent===name && <Check size={16}/>}</span></button>)}</div></fieldset>
    <div className="range-setting"><span id="glass-intensity-label">Glass intensity</span><output>{settings.glass}%</output>
      <Slider aria-labelledby="glass-intensity-label" min={0} max={150} step={5} value={[settings.glass]} onValueChange={([value])=>update("glass",value)}/></div>
    <div className="range-setting"><span id="glass-clarity-label">Glass tint</span><output>{settings.clarity}%</output>
      <Slider aria-labelledby="glass-clarity-label" min={0} max={100} step={1} value={[settings.clarity]} onValueChange={([value])=>update("clarity",value)}/></div>
    <div className="range-setting"><span id="motion-intensity-label">Motion intensity</span><output>{settings.motion}%</output>
      <Slider aria-labelledby="motion-intensity-label" min={0} max={150} step={5} value={[settings.motion]} onValueChange={([value])=>update("motion",value)}/></div>
    <fieldset><legend>Motion preference</legend><div className="setting-segment">
      {([["system","System"],["reduce","Reduce"],["full","Full"]] as const).map(([value,label])=>
        <button {...glassContact} key={value} aria-pressed={settings.reduction===value} onClick={()=>update("reduction",value)}>{label}</button>
      )}
    </div></fieldset>
    <button {...glassContact} className="reset-settings" onClick={()=>setSettings(defaults)}>Reset to defaults</button>
  </section>
}
