import { Field } from "./field"
import { GlassLens } from "./glass-lens"

export function LandingEdge() {
  return <section className="landing-section landing-edge" aria-labelledby="landing-edge-title">
    <h2 id="landing-edge-title">Refraction happens at the edge.</h2>
    <div className="landing-edge-layout">
      <div className="landing-edge-stage">
        <Field />
        <p className="landing-edge-text">In Chromium, a 2D canvas builds a displacement map and an SVG filter bends the background. The center stays almost flat. The rim bends it most. Other browsers use a CSS glass fallback.</p>
        <GlassLens />
      </div>
      <ol className="landing-edge-notes">
        <li><span aria-hidden="true">01</span> Center: almost flat</li>
        <li><span aria-hidden="true">02</span> Rim: strongest bend</li>
        <li><span aria-hidden="true">03</span> <span className="edge-native-note">Other browsers use blur</span><span className="edge-fallback-note">This browser shows blur</span></li>
      </ol>
    </div>
  </section>
}
