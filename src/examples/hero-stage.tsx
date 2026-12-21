import { glassContact } from "@/lib/glass-contact"
import { useEffect, useRef, useState } from "react"
import { dockDestinations, ExposureDemo, MenuDemo, SwitchDemo, TabsDemo } from "@/examples/glass-demos"
import { motionFactor } from "@/lib/glass-motion"

const actions = ["switch", "exposure", "tabs", "menu"] as const
const tabs = dockDestinations.map(({ id }) => id)

export function HeroStage({ motion, reduction }: { motion: number; reduction: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const menu = useRef({ open: false, automatic: false })
  const reading = useRef(68)
  const [on, setOn] = useState(true)
  const [exposure, setExposure] = useState(reading.current)
  const [dragging, setDragging] = useState(false)
  const [tab, setTab] = useState(tabs[0])
  const [menuOpen, setMenuOpen] = useState(false)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [systemReduced, setSystemReduced] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches)
  const canPlay = motion > 0 && reduction !== "reduce" && (reduction === "full" || !systemReduced)

  function setReading(value: number) {
    reading.current = value
    setExposure(value)
  }

  function setOpen(open: boolean) {
    menu.current.open = open
    setMenuOpen(open)
  }

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setSystemReduced(preference.matches)
    preference.addEventListener("change", sync)
    return () => preference.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    const element = stage.current
    if (!element || !canPlay || paused || hovered || focused) return

    let timer = 0
    let scrollTimer = 0
    let frame = 0
    let visible = false
    let scrolling = false
    let remaining = [...actions]

    function stop() {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      setDragging(false)
      if (menu.current.automatic) setOpen(false)
    }

    function schedule(delay = 3400 + Math.random() * 2200) {
      timer = window.setTimeout(play, delay)
    }

    function play() {
      if (!element || !visible || scrolling || document.hidden) return
      if (menu.current.open || document.querySelector("dialog:modal")) return schedule()
      if (!remaining.length) remaining = [...actions]
      const [action] = remaining.splice(Math.floor(Math.random() * remaining.length), 1)
      switch (action) {
        case "switch":
          setOn(value => !value)
          break
        case "tabs":
          setTab(value => {
            const other = tabs.filter(candidate => candidate !== value)
            return other[Math.floor(Math.random() * other.length)]
          })
          break
        case "exposure": {
          const from = reading.current
          const to = from >= 56 ? 32 + Math.round(Math.random() * 13) : 66 + Math.round(Math.random() * 14)
          const duration = 620 * Math.max(.25, motionFactor(element))
          const start = performance.now()
          setDragging(true)
          function draw(now: number) {
            const progress = Math.min(1, (now - start) / duration)
            const eased = progress * progress * (3 - 2 * progress)
            setReading(Math.round(from + (to - from) * eased))
            if (progress < 1) frame = requestAnimationFrame(draw)
            else setDragging(false)
          }
          frame = requestAnimationFrame(draw)
          break
        }
        case "menu":
          menu.current.automatic = true
          setOpen(true)
          timer = window.setTimeout(() => {
            if (menu.current.automatic) setOpen(false)
            schedule()
          }, 1300)
          return
      }
      schedule()
    }

    function sync() {
      stop()
      if (visible && !scrolling && !document.hidden) schedule(2400 + Math.random() * 1200)
    }

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .6
      sync()
    }, { threshold: .6 })
    function onScroll() {
      if (!scrolling) {
        scrolling = true
        stop()
      }
      clearTimeout(scrollTimer)
      scrollTimer = window.setTimeout(() => { scrolling = false; sync() }, 160)
    }
    intersection.observe(element)
    window.addEventListener("scroll", onScroll, { passive: true })
    document.addEventListener("visibilitychange", sync)
    return () => {
      intersection.disconnect()
      clearTimeout(scrollTimer)
      window.removeEventListener("scroll", onScroll)
      document.removeEventListener("visibilitychange", sync)
      stop()
    }
  }, [canPlay, paused, hovered, focused])

  return (
    <div className="hero-stage" ref={stage} aria-label="Interactive Liquid Glass examples"
      onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true) }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}
      onPointerDownCapture={() => { menu.current.automatic = false }}>
      <div className="optical-field" aria-hidden><i/><i/><i/><i/></div>
      <div className="stage-tools">
        <MenuDemo landing align="end" open={menuOpen} automatic={() => menu.current.automatic}
          onInteract={() => { menu.current.automatic = false }} onOpenChange={setOpen}/>
      </div>
      <div className="stage-contents">
        <div className="stage-controls">
          <SwitchDemo checked={on} onCheckedChange={setOn}/>
          <ExposureDemo value={exposure} moving={dragging} onValueChange={setReading}/>
        </div>
        <div className="stage-row"><TabsDemo compact value={tab} onValueChange={setTab}/></div>
      </div>
      <div className="stage-footer">
        <span>Hold the switch, drag a tab, or adjust exposure.</span>
        {canPlay && <button {...glassContact} onClick={() => setPaused(value => !value)}>{paused ? "Resume demo" : "Pause demo"}</button>}
      </div>
    </div>
  )
}
