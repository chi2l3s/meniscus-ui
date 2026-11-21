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
        gsap.to("[data-hero-mark]", {
          yPercent: 19, rotate: -7, scale: .92, ease: "none",
          scrollTrigger: { trigger: ".landing-hero", start: "top top", end: "bottom top", scrub: .8 },
        })
        gsap.from("[data-playground-frame]", {
          y: 46, scale: .91, ease: "none",
          scrollTrigger: { trigger: ".landing-playground", start: "top 90%", end: "top 28%", scrub: .75 },
        })
        gsap.utils.toArray<HTMLElement>("[data-slide]").forEach(section => {
          gsap.from(section, {
            opacity: 0, y: 63, scale: .955, ease: "none",
            scrollTrigger: { trigger: section, start: "top 98%", end: "top 66%", scrub: .65 },
          })
        })
        gsap.utils.toArray<HTMLElement>(".landing-scene").forEach((scene, index) => {
          gsap.fromTo(scene.querySelector("[data-scene-art]"),
            { x: index % 2 === 0 ? -44 : 44, y: 45, rotate: index === 1 ? -12 : 8 },
            {
              x: 0, y: -30, rotate: 0, ease: "none",
              scrollTrigger: { trigger: scene, start: "top bottom", end: "bottom 25%", scrub: .75 },
            })
          gsap.from(scene.querySelector(".landing-scene-copy"), {
            y: 35, opacity: 0, ease: "none",
            scrollTrigger: { trigger: scene, start: "top 96%", end: "top 55%", scrub: .5 },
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
        <h1 data-hero-in>Liquid Glass<br/><em>for the web.</em></h1>
        <p data-hero-in>Touch-responsive components and refractive glass surfaces for your React app.</p>
        <div className="intro-actions" data-hero-in>
          <a className="catalog-primary" href="#components">Explore components <ArrowRight size={18}/></a>
          <a className="catalog-secondary" href="#installation">Read the docs <ArrowUpRight size={16}/></a>
        </div>
      </div>
      <div className="landing-mark-stage" data-hero-in aria-hidden="true">
        <img data-hero-mark src={import.meta.env.BASE_URL + "meniscus-mark.webp"} width="880" height="536" alt=""/>
      </div>
    </section>

    <section className="landing-playground" aria-labelledby="landing-preview">
      <div className="landing-section-heading" data-slide>
        <h2 id="landing-preview">Glass you can touch.</h2>
        <p>Drag the dock, hold a switch or open the menu. Every control here runs live.</p>
      </div>
      <div data-playground-frame><HeroStage motion={motion} reduction={reduction}/></div>
    </section>

    <section className="landing-showcases" aria-labelledby="landing-scenes">
      <div className="landing-showcase-heading" data-slide>
        <h2 id="landing-scenes">One material.<br/>Three ways to use it.</h2>
        <a href="#components" className="landing-text-link">Browse the library <ArrowRight size={18}/></a>
      </div>
      <div className="landing-scenes">
        {showcases.map(({ path, icon: Icon, title, description }) => (
          <article className="landing-scene" key={path} data-scene={path}>
            <div className="landing-scene-visual" aria-hidden="true">
              <div className="landing-scene-art" data-scene-art><span/><span/><span/><Icon size={54}/></div>
            </div>
            <div className="landing-scene-copy">
              <h3>{title}</h3><p>{description}</p>
              <a className="landing-text-link" href={"#components/" + path}>Open example <ArrowUpRight size={17}/></a>
            </div>
          </article>
        ))}
      </div>
    </section>
    <section className="landing-install" data-slide>
      <h2>Start building.</h2>
      <a className="catalog-primary" href="#installation">Installation guide <ArrowRight size={18}/></a>
    </section>
  </div>
}
