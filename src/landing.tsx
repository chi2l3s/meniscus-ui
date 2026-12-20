import { useRef } from "react"
import { LandingHero } from "./landing/hero"
import { LandingEdge } from "./landing/edge"
import { LandingControls } from "./landing/controls"
import { LandingCard } from "./landing/card-scene"
import { LandingToast } from "./landing/toast-scene"
import { LandingCatalog } from "./landing/catalog-index"
import { LandingInstall } from "./landing/install"
import { useLandingMotion } from "./landing/use-landing-motion"
import { useLiveGlass } from "./landing/use-live-glass"
import "./landing/landing.css"

export default function Landing({ motion, reduction }: { motion: number; reduction: string }) {
  const root = useRef<HTMLDivElement>(null)
  useLiveGlass(root)
  useLandingMotion(root, motion, reduction)

  return <div ref={root} className="landing">
    <LandingHero />
    <LandingEdge />
    <LandingControls motion={motion} reduction={reduction} />
    <LandingCard />
    <LandingToast />
    <LandingCatalog />
    <LandingInstall />
  </div>
}
