import { ArrowUpRight } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Field } from "./field"

const plates = [
  { name: "Over lines", surface: "lines" },
  { name: "Over type", surface: "type" },
  { name: "Over color", surface: "color" },
]

export function LandingCard() {
  return <section className="landing-section landing-card" aria-labelledby="landing-card-title">
    <div className="landing-section-copy landing-card-copy">
      <h2 id="landing-card-title">Content stays sharp. The background bends.</h2>
      <p>The alarm and its controls sit above the material. The surface bends the pattern underneath.</p>
      <ol className="landing-card-labels">
        {plates.map(({ name }) => <li key={name}>{name}</li>)}
      </ol>
      <a className="landing-text-link" href="#components/card">See Card <ArrowUpRight size={17} /></a>
    </div>
    <div className="landing-card-track">
      {plates.map(({ name, surface }) => <div key={name} className="landing-card-plate" data-plate={surface}>
        <Field />
        {surface === "type" && <span className="landing-card-type" aria-hidden="true">07:30<br />07:30<br />07:30</span>}
        <span className="landing-card-plate-name" aria-hidden="true">{name}</span>
      </div>)}
      <div className="landing-card-overlay">
        <Card className="landing-alarm-card" data-landing-glass>
          <CardHeader><CardTitle>Morning alarm</CardTitle><CardDescription>Weekdays</CardDescription></CardHeader>
          <CardContent><span className="landing-alarm-time">07:30</span><Switch aria-label="Morning alarm" defaultChecked /></CardContent>
        </Card>
      </div>
    </div>
  </section>
}
