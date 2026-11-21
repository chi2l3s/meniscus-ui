import { useLayoutEffect, useRef } from "react"
import { ArrowRight, ArrowUpRight, Layers3, MousePointer2, PanelsTopLeft } from "lucide-react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Lenis from "lenis"
import "lenis/dist/lenis.css"
import { HeroStage } from "@/examples/hero-stage"

const showcases = [
  { path: "tabs", icon: PanelsTopLeft, title: "Follow the touch", description: "Drag a lens across the dock. The rim bends with it, then glides back into place." },
  { path: "card", icon: Layers3, title: "Work in layers", description: "Build with transparent panels, quiet edges and shared material tokens." },
  { path: "toast", icon: MousePointer2, title: "Keep the context", description: "An island for notifications that changes shape as a task moves from loading to done." },
]

export default function Landing({ motion, reduction }: { motion: number; reduction: string }) {
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!motion || reduction === "reduce") return
    gsap.registerPlugin(ScrollTrigger)
    const media = gsap.matchMedia()
    media.add(reduction === "full" ? "all" : "(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ duration: .85, syncTouch: false })
      const frame = (time: number) => lenis.raf(time * 1000)
      lenis.on("scroll", ScrollTrigger.update)
      gsap.ticker.add(frame)
      const context = gsap.context(() => {
        gsap.from("[data-hero-in]", { opacity: 0, y: 22, duration: .65, stagger: .09, ease: "power3.out", clearProps: "opacity,transform" })
        gsap.utils.toArray<HTMLElement>("[data-slide]").forEach(section => {
          gsap.from(section, {
            opacity: 0, y: 52, scale: .975, ease: "none",
            scrollTrigger: { trigger: section, start: "top 97%", end: "top 68%", scrub: .55 },
          })
        })
      }, root)
      return () => {
        context.revert()
        gsap.ticker.remove(frame)
        lenis.destroy()
      }
    }, root)
    return () => media.revert()
  }, [motion, reduction])

  return <div className="landing" ref={root}>
    <section className="landing-hero">
      <div className="landing-hero-copy">
        <span className="landing-index" data-hero-in>Meniscus UI <span>·</span> shadcn registry</span>
        <h1 data-hero-in>Liquid Glass<br/><em>for the web.</em></h1>
        <p data-hero-in>Refractive surfaces and touch-responsive components for React. Bring the material into your own interface.</p>
        <div className="intro-actions" data-hero-in>
          <a className="catalog-primary" href="#components">Explore components <ArrowRight size={18}/></a>
          <a className="catalog-secondary" href="#installation">Read the docs <ArrowUpRight size={16}/></a>
        </div>
      </div>
      <div className="landing-mark-stage" data-hero-in aria-hidden="true">
        <img src={import.meta.env.BASE_URL + "meniscus-mark.webp"} width="880" height="536" alt=""/>
      </div>
    </section>

    <section className="landing-playground" aria-labelledby="landing-preview">
      <div className="landing-section-heading" data-slide>
        <h2 id="landing-preview">Glass you can touch.</h2>
        <p>Drag the dock, hold a switch or open the menu. Every control here runs live.</p>
      </div>
      <div data-slide><HeroStage motion={motion} reduction={reduction}/></div>
    </section>

    <section className="landing-showcases" aria-label="Explore the components">
      {showcases.map(({ path, icon: Icon, title, description }) => (
        <a key={path} className="landing-slide" href={"#components/" + path} data-slide>
          <span className="landing-slide-mark"><Icon size={29}/></span>
          <span className="landing-slide-copy"><strong>{title}</strong><span>{description}</span></span>
          <ArrowUpRight size={23}/>
        </a>
      ))}
    </section>
    <section className="landing-install" data-slide>
      <h2>Start building.</h2>
      <a className="catalog-primary" href="#installation">Installation guide <ArrowRight size={18}/></a>
    </section>
  </div>
}
