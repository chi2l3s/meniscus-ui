import { ArrowRight } from "lucide-react"
import { HeroStage } from "@/examples/hero-stage"

export function LandingControls({ motion, reduction }: { motion: number; reduction: string }) {
  return <section className="landing-section landing-controls" aria-labelledby="landing-controls-title">
    <div className="landing-section-copy">
      <h2 id="landing-controls-title">Hold, drag, open.</h2>
      <p>Switch, Slider, Dock Tabs and Dropdown are live. Try holding the glass or moving it across the dock.</p>
      <a href="#components" className="landing-text-link">Open the catalog <ArrowRight size={17} /></a>
    </div>
    <div data-playground-frame><HeroStage motion={motion} reduction={reduction} /></div>
  </section>
}
