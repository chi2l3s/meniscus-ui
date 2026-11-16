import { Check, ChevronDown, FileSearch } from "lucide-react"
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine, TraceTitle } from "@/components/ui/trace"

export default function TraceExample() {
  return <div className="w-full max-w-sm rounded-xl border bg-card p-4">
    <Trace>
      <TraceLine><TraceIcon><Check/></TraceIcon><TraceTitle>Loaded material presets</TraceTitle><TraceDescription>3 items</TraceDescription></TraceLine>
      <TraceCollapsible>
        <TraceCollapsibleTrigger><TraceLine><TraceIcon><FileSearch/></TraceIcon><TraceTitle>Checked viewport sizes</TraceTitle><TraceIcon><ChevronDown/></TraceIcon></TraceLine></TraceCollapsibleTrigger>
        <TraceCollapsibleContent><p className="pl-6 pt-2 text-sm text-muted-foreground">Controls fit at 390 px and 1440 px.</p></TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  </div>
}
