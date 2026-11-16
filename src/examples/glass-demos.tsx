import { Columns2, Ellipsis, LayoutGrid, List, RotateCcw, SlidersHorizontal, Sun } from "lucide-react"
import { useState } from "react"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useGlassSurface } from "@/lib/use-glass-surface"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuSub, DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu"

export function SwitchDemo() {
  const [on,setOn] = useState(true)
  const glass = useGlassSurface<HTMLDivElement>(undefined,.8)
  return <div className="specimen-switch" data-meniscus-optical ref={glass}>
    <div className="specimen-symbol"><SlidersHorizontal size={20}/></div>
    <label htmlFor="optics-switch"><b>Ambient mode</b><span>{on ? "On" : "Off"}</span></label>
    <Switch id="optics-switch" checked={on} onCheckedChange={setOn} />
  </div>
}

export function ExposureDemo() {
  const [exposure,setExposure] = useState([68])
  const glass = useGlassSurface<HTMLDivElement>(undefined,.8)
  return <div className="specimen-exposure" data-meniscus-optical ref={glass}>
    <Sun size={18} aria-hidden style={{ opacity: .4+exposure[0]*.006 }}/>
    <div className="specimen-level">
      <div><span>Exposure</span><output>{exposure[0]}%</output></div>
      <Slider aria-label="Exposure" value={exposure} onValueChange={setExposure}/>
    </div>
    <Button size="icon-sm" aria-label="Reset exposure" onClick={()=>setExposure([68])}><RotateCcw size={16}/></Button>
  </div>
}

export function TabsDemo({ compact = false }: { compact?: boolean }) {
  return <Tabs defaultValue="grid" className="specimen-tabs">
    <TabsList aria-label="Layout">
      <TabsTrigger value="grid"><LayoutGrid size={14}/> Grid</TabsTrigger>
      <TabsTrigger value="list"><List size={15}/> List</TabsTrigger>
      <TabsTrigger value="split"><Columns2 size={14}/> Split</TabsTrigger>
    </TabsList>
    <TabsContent className={compact ? "sr-only" : undefined} value="grid">Grid layout selected.</TabsContent>
    <TabsContent className={compact ? "sr-only" : undefined} value="list">List layout selected.</TabsContent>
    <TabsContent className={compact ? "sr-only" : undefined} value="split">Split layout selected.</TabsContent>
  </Tabs>
}

export function MenuDemo({ align = "center" }: { align?: "center" | "end" }) {
  const [layout, setLayout] = useState("comfortable")
  const [spacing, setSpacing] = useState("standard")
  const glass = useGlassSurface<HTMLButtonElement>(undefined,.7)
  return <DropdownMenu modal={false}>
    <DropdownMenuTrigger className="specimen-menu" data-meniscus-optical ref={glass} aria-label="Display" title="Display options"><Ellipsis size={20}/></DropdownMenuTrigger>
    <DropdownMenuContent sideOffset={13} align={align} className="specimen-popover w-56" aria-label="Display settings">
      <DropdownMenuLabel>Density</DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuRadioGroup value={layout} onValueChange={setLayout}>
        <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="spacious">Spacious</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator />
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>Spacing</DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="specimen-popover min-w-36" sideOffset={6}>
          <DropdownMenuRadioGroup value={spacing} onValueChange={setSpacing}>
            <DropdownMenuRadioItem value="standard">Standard</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="generous">Generous</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </DropdownMenuContent>
  </DropdownMenu>
}
