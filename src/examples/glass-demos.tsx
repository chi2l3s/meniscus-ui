import { AlarmClock, AudioLines, BookOpen, Ellipsis, Moon, RotateCcw, SlidersHorizontal, Sun } from "lucide-react"
import { useId, useState } from "react"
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

export function SwitchDemo({ checked, onCheckedChange }: { checked?: boolean; onCheckedChange?: (value: boolean) => void } = {}) {
  const [local,setLocal] = useState(true)
  const on = checked ?? local
  const id = useId()
  const glass = useGlassSurface<HTMLDivElement>(undefined,.8)
  return <div className="specimen-switch" data-meniscus-optical ref={glass}>
    <div className="specimen-symbol"><SlidersHorizontal size={20}/></div>
    <label htmlFor={id}><b>Ambient mode</b><span>{on ? "On" : "Off"}</span></label>
    <Switch id={id} checked={on} onCheckedChange={onCheckedChange ?? setLocal} />
  </div>
}

export function ExposureDemo({ value, moving = false, onValueChange }: { value?: number; moving?: boolean; onValueChange?: (value: number) => void } = {}) {
  const [local,setLocal] = useState(68)
  const exposure = value ?? local
  const select = onValueChange ?? setLocal
  const glass = useGlassSurface<HTMLDivElement>(undefined,.8)
  return <div className="specimen-exposure" data-meniscus-optical ref={glass}>
    <Sun size={18} aria-hidden style={{ opacity: .4+exposure*.006 }}/>
    <div className="specimen-level">
      <div><span>Exposure</span><span className="specimen-reading">{exposure}%</span></div>
      <Slider aria-label="Exposure" value={[exposure]} onValueChange={([next])=>select(next)} data-demo-active={moving || undefined}/>
    </div>
    <Button size="icon-sm" aria-label="Reset exposure" onClick={()=>select(68)}><RotateCcw size={16}/></Button>
  </div>
}

export const dockDestinations = [
  { id: "today", label: "Today", icon: Moon, title: "Tonight" },
  { id: "journal", label: "Journal", icon: BookOpen, title: "Sleep journal" },
  { id: "sounds", label: "Sounds", icon: AudioLines, title: "Wind down" },
  { id: "alarm", label: "Alarm", icon: AlarmClock, title: "Wake up" },
]

export function TabsDemo({ compact = false, value, onValueChange }: { compact?: boolean; value?: string; onValueChange?: (value: string) => void }) {
  return <Tabs defaultValue="today" value={value} onValueChange={onValueChange}
    className={compact ? "specimen-tabs" : "specimen-tabs specimen-navigation"}>
    <TabsList variant="dock" aria-label="Sleep navigation">
      {dockDestinations.map(({ id, label, icon: Icon }) => (
        <TabsTrigger key={id} value={id}><Icon size={18} aria-hidden/>{label}</TabsTrigger>
      ))}
    </TabsList>
    {dockDestinations.map(({ id, title, icon: Icon }) => (
      <TabsContent key={id} className={compact ? "sr-only" : undefined} value={id}>
        <Icon className="specimen-navigation-icon" size={34} aria-hidden/>
        <strong>{title}</strong>
      </TabsContent>
    ))}
  </Tabs>
}

export function MenuDemo({ align = "center", open, onOpenChange, automatic, onInteract, landing = false }: {
  align?: "center" | "end"
  open?: boolean
  onOpenChange?: (open: boolean) => void
  automatic?: () => boolean
  onInteract?: () => void
  landing?: boolean
}) {
  const [layout, setLayout] = useState("comfortable")
  const [spacing, setSpacing] = useState("standard")
  const glass = useGlassSurface<HTMLButtonElement>(undefined,.7)
  const menuClass = landing ? "specimen-popover specimen-landing-popover" : "specimen-popover"
  // The dropdown forwards the Menu autofocus event even though it is absent from its public props.
  const demoFocus = automatic ? {
    onOpenAutoFocus: (event: Event) => { if (automatic()) event.preventDefault() },
    onCloseAutoFocus: (event: Event) => { if (automatic()) event.preventDefault() },
  } : undefined
  return <DropdownMenu modal={false} open={open} onOpenChange={onOpenChange}>
    <DropdownMenuTrigger className="specimen-menu" data-meniscus-optical ref={glass} aria-label="Display" title="Display options"><Ellipsis size={20}/></DropdownMenuTrigger>
    <DropdownMenuContent sideOffset={13} align={align} className={menuClass + " w-56"} aria-label="Display settings" data-lenis-prevent={landing || undefined}
      {...demoFocus}
      onPointerDownCapture={onInteract} onKeyDownCapture={onInteract}>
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
        <DropdownMenuSubContent className={menuClass + " min-w-36"}>
          <DropdownMenuRadioGroup value={spacing} onValueChange={setSpacing}>
            <DropdownMenuRadioItem value="standard">Standard</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="generous">Generous</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </DropdownMenuContent>
  </DropdownMenu>
}
