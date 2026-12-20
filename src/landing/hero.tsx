import { ArrowRight, ArrowUpRight } from "lucide-react"
import catalog from "@/catalog.json"
import { Field } from "./field"
import { GlassLens } from "./glass-lens"
import { InstallCommand } from "./install"

const specimens = ["switch", "slider", "tabs", "dropdown-menu", "toast"]

export function LandingHero() {
  return <section className="landing-hero" aria-labelledby="landing-title">
    <div className="landing-hero-copy">
      <h1 id="landing-title">Glass that bends what’s behind it.</h1>
      <p>React components with real refraction in Chromium and a CSS glass fallback. Install any of the {catalog.length} components with the shadcn CLI.</p>
      <div className="intro-actions">
        <a className="catalog-primary" href="#components">Browse components <ArrowRight size={18} /></a>
        <a className="catalog-secondary" href="#installation">Installation <ArrowUpRight size={16} /></a>
      </div>
      <InstallCommand compact />
    </div>
    <div className="landing-hero-field">
      <Field lines />
      <nav className="landing-specimens" aria-label="Featured components">
        {specimens.map(name => {
          const item = catalog.find(entry => entry.name === name)
          return item && <a key={name} href={`#components/${item.name}`}>{name === "tabs" ? "Dock Tabs" : item.title}</a>
        })}
      </nav>
      <div className="landing-hero-lens"><GlassLens interactive /></div>
    </div>
  </section>
}
