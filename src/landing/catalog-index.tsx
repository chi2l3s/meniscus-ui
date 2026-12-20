import { ArrowRight } from "lucide-react"
import catalog from "@/catalog.json"

export function LandingCatalog() {
  return <section className="landing-section landing-catalog" aria-labelledby="landing-catalog-title">
    <div className="landing-section-copy">
      <h2 id="landing-catalog-title">{catalog.length} components.</h2>
      <p>Each comes with a live demo, source and an install command.</p>
      <a href="#components" className="landing-text-link">Browse all components <ArrowRight size={17} /></a>
    </div>
    <ul className="landing-component-index">
      {catalog.map(item => <li key={item.name}>
        <span data-index-rule aria-hidden="true" />
        <a href={`#components/${item.name}`}>{item.title}</a>
      </li>)}
    </ul>
  </section>
}
