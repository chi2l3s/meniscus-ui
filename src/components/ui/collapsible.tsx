"use client"

import { useGlassSurface } from "@/lib/use-glass-surface"
import { glassContact } from "@/lib/glass-contact"

import { Collapsible as CollapsiblePrimitive } from "radix-ui"

function Collapsible({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Root>) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

function CollapsibleTrigger({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>) {
  return (
    <CollapsiblePrimitive.CollapsibleTrigger
      {...glassContact} data-slot="collapsible-trigger"
      {...props}
    />
  )
}

function CollapsibleContent({
  ref, ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>) {
  const surface=useGlassSurface(ref)
  return (
    <CollapsiblePrimitive.CollapsibleContent
      ref={surface}
      data-slot="collapsible-content"
      {...props}
    />
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
