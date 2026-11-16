"use client"

import { useState } from "react"
import { ArrowRight, Heart, Pause, Play, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Example, ExampleWrapper } from "@/examples/layout"

export default function ButtonExample() {
  const [action, setAction] = useState("")
  const [playing, setPlaying] = useState(false)
  const [favorite, setFavorite] = useState(false)
  return <ExampleWrapper>
    <Example title="Actions" containerClassName="col-span-full">
      <div className="flex flex-wrap items-center gap-2.5">
        <Button onClick={() => setAction("Continued")}>Continue <ArrowRight /></Button>
        <Button variant="secondary" onClick={() => setAction("Saved for later")}>Later</Button>
        <Button variant="outline" onClick={() => setAction("Opened details")}>Details</Button>
        <Button variant="ghost" onClick={() => setAction("Opened preview")}>Preview</Button>
        <Button variant="destructive" onClick={() => setAction("Deleted the example item")}>Delete</Button>
        <Button variant="link" onClick={() => setAction("Opened help")}>Learn more</Button>
      </div>
      <output className="mt-3 block min-h-5 text-sm text-muted-foreground" aria-live="polite">{action}</output>
    </Example>
    <Example title="Sizes">
      <div className="flex flex-wrap items-center gap-2.5">
        <Button size="xs" onClick={() => setAction("Extra small")}>XS</Button>
        <Button size="sm" onClick={() => setAction("Small")}>Small</Button>
        <Button onClick={() => setAction("Default")}>Default</Button>
        <Button size="lg" onClick={() => setAction("Large")}>Large</Button>
      </div>
    </Example>
    <Example title="Icon controls">
      <div className="flex flex-wrap items-center gap-2.5">
        <Button size="icon-lg" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)}>
          {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        </Button>
        <Button size="icon" variant="outline" aria-label="Favorite" aria-pressed={favorite} onClick={() => setFavorite(!favorite)}>
          <Heart fill={favorite ? "currentColor" : "none"}/>
        </Button>
        <Button size="icon" variant="secondary" aria-label="Share" onClick={() => setAction("Shared the example item")}>
          <Share2 />
        </Button>
      </div>
    </Example>
    <Example title="Unavailable actions" containerClassName="col-span-full">
      <div className="flex flex-wrap items-center gap-2.5">
        <Button disabled>Continue</Button>
        <Button variant="outline" disabled>Details</Button>
      </div>
    </Example>
  </ExampleWrapper>
}
