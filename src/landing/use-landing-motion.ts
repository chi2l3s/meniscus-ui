import { useLayoutEffect, type RefObject } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import Lenis from "lenis"
import "lenis/dist/lenis.css"

gsap.registerPlugin(ScrollTrigger, SplitText)

export function useLandingMotion(root: RefObject<HTMLDivElement | null>, motion: number, reduction: string) {
  useLayoutEffect(() => {
    const page = root.current
    if (!page || !motion || reduction === "reduce") return
    const factor = motion / 100
    const media = gsap.matchMedia()
    media.add({
      motion: reduction === "full" ? "all" : "(prefers-reduced-motion: no-preference)",
      pin: "(min-width: 1024px) and (min-height: 640px)",
    }, ({ conditions }) => {
      if (!conditions?.motion) return
      const lenis = new Lenis({ duration: .82, syncTouch: false })
      const frame = (time: number) => lenis.raf(time * 1000)
      const refresh = () => refreshDelay.restart(true)
      const refreshDelay = gsap.delayedCall(.15, () => ScrollTrigger.refresh()).pause()
      let active = true
      document.fonts.ready.then(() => { if (active) refresh() })
      lenis.on("scroll", ScrollTrigger.update)
      gsap.ticker.lagSmoothing(0)
      gsap.ticker.add(frame)
      ScrollTrigger.config({ ignoreMobileResize: true })
      const sizing = new ResizeObserver(refresh)
      const listener = new AbortController()
      const hero = page.querySelector<HTMLElement>(".landing-hero")!
      const heroField = hero.querySelector<HTMLElement>(".landing-hero-field")!
      const heroLens = heroField.querySelector<HTMLElement>(".landing-lens")!
      const edge = page.querySelector<HTMLElement>(".landing-edge")!
      const stage = edge.querySelector<HTMLElement>(".landing-edge-stage")!
      const edgeLens = stage.querySelector<HTMLElement>(".landing-lens")!
      const pinTop = () => {
        const dock = document.querySelector(".topbar")?.getBoundingClientRect()
        return Math.ceil((dock?.height ?? 64) + 23)
      }
      sizing.observe(heroField)
      sizing.observe(stage)
      let split: SplitText | undefined
      let intro: gsap.core.Tween
      const releaseIntro = () => intro?.kill()
      const finishOnScroll = () => {
        if (scrollY > 50 && intro?.isActive()) intro.progress(1)
      }
      const context = gsap.context(() => {
        gsap.from("[data-landing-glass] + .landing-lens-hint", { opacity: 0, duration: .25 * factor, delay: 1.55 * factor })
        gsap.from(".landing-hero-field .meniscus-field i", { scaleX: 0, transformOrigin: "left", duration: .8 * factor, stagger: { amount: .35 * factor }, ease: "power3.out" })
        if (scrollY < 50) {
          split = SplitText.create("#landing-title", {
            type: "lines", mask: "lines", autoSplit: true,
            onSplit: instance => gsap.from(instance.lines, { yPercent: 105, duration: .85 * factor, stagger: .075 * factor, ease: "expo.out", clearProps: "transform" }),
          })
          intro = gsap.from(heroLens, {
            x: () => -Math.min(155, heroField.clientWidth * .22), scale: .88,
            duration: 1.4 * factor, delay: .14 * factor, ease: "power3.inOut", immediateRender: true,
          })
        }
        if (conditions.pin) {
          gsap.to(".landing-hero-lens", { yPercent: -12, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } })
          gsap.to(".landing-hero-copy h1", { yPercent: -4, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } })
        }
        edge.dataset.animated = conditions.pin ? "pinned" : "mobile"
        if (conditions.pin) {
          const update = (p: number) => {
            edge.dataset.step = p < .43 ? "center" : p < .75 ? "rim" : "fallback"
            edge.toggleAttribute("data-sample-blur", p >= .75)
          }
          const timeline = gsap.timeline({
            scrollTrigger: { trigger: edge, start: () => "top top+=" + pinTop(), end: () => "+=" + innerHeight * 1.4,
              pin: true, scrub: .6, anticipatePin: 1, invalidateOnRefresh: true },
            onUpdate() { update(this.progress()) },
          })
          timeline.fromTo(edgeLens, { x: () => -stage.clientWidth * .39, yPercent: -40, scale: .9 },
            { x: () => -stage.clientWidth * .17, yPercent: -16, scale: 1, duration: 2, ease: "power2.out" })
            .to(edgeLens, { x: () => stage.clientWidth * .16, yPercent: -3, duration: 2, ease: "none" })
            .to(edgeLens, { x: () => -stage.clientWidth * .12, yPercent: 38, duration: 3.4, ease: "sine.inOut" })
            .to(edgeLens, { x: () => stage.clientWidth * .43, yPercent: 34, duration: 2.6, ease: "power2.in" })
          update(0)
        } else {
          gsap.fromTo(edgeLens, { yPercent: -48, xPercent: -6 }, {
            yPercent: 55, xPercent: 6, ease: "none",
            scrollTrigger: { trigger: stage, start: "top 80%", end: "bottom 35%", scrub: .6, invalidateOnRefresh: true },
          })
        }
        gsap.from("[data-playground-frame]", {
          y: 36, scale: .95, transformOrigin: "50% 0", ease: "none",
          scrollTrigger: { trigger: ".landing-controls", start: "top 92%", end: "top 45%", scrub: .6 },
        })
        const plates = gsap.utils.toArray<HTMLElement>(".landing-card-plate")
        const labels = gsap.utils.toArray<HTMLElement>(".landing-card-labels li")
        plates.forEach((plate, index) => {
          ScrollTrigger.create({
            trigger: plate, start: "top center", end: "bottom center",
            onToggle: trigger => {
              labels[index]?.toggleAttribute("data-active", trigger.isActive)
            },
          })
        })
        const startButton = page.querySelector("[data-toast-start]")
        if (startButton) {
          let shown = false
          const nudge = gsap.delayedCall(2.5, () => {
            shown = true
            context.add(() => gsap.to(startButton, { scale: .97, repeat: 1, yoyo: true, duration: .22 * factor, ease: "power2.out", clearProps: "scale" }))
          }).pause()
          ScrollTrigger.create({ trigger: ".landing-toast", start: "top 65%", end: "bottom 25%", onToggle: self => {
            if (self.isActive && !shown) nudge.restart(true)
            else nudge.pause(0)
          } })
          startButton.addEventListener("click", () => { shown = true; nudge.pause(0) }, { once: true, signal: listener.signal })
        }
        gsap.from("[data-index-rule]", { scaleX: 0, transformOrigin: "left", duration: .6 * factor, stagger: { amount: .5 * factor },
          ease: "power3.out", scrollTrigger: { trigger: ".landing-catalog", start: "top 80%", once: true } })
        gsap.from("[data-install-mark]", { scale: .92, duration: .85 * factor, ease: "expo.out",
          scrollTrigger: { trigger: ".landing-install-section", start: "top 75%", once: true } })
        ScrollTrigger.refresh()
      }, page)
      heroLens.addEventListener("pointerdown", releaseIntro, true)
      heroLens.addEventListener("keydown", releaseIntro, true)
      window.addEventListener("scroll", finishOnScroll, { passive: true })
      return () => {
        active = false
        listener.abort()
        heroLens.removeEventListener("pointerdown", releaseIntro, true)
        heroLens.removeEventListener("keydown", releaseIntro, true)
        window.removeEventListener("scroll", finishOnScroll)
        split?.revert()
        context.revert()
        sizing.disconnect()
        refreshDelay.kill()
        gsap.ticker.remove(frame)
        gsap.ticker.lagSmoothing(500, 33)
        ScrollTrigger.config({ ignoreMobileResize: false })
        lenis.destroy()
        delete edge.dataset.animated
        delete edge.dataset.step
        edge.removeAttribute("data-sample-blur")
        page.querySelectorAll(".landing-card-labels [data-active]").forEach(label => label.removeAttribute("data-active"))
      }
    }, page)
    return () => media.revert()
  }, [root, motion, reduction])
}
