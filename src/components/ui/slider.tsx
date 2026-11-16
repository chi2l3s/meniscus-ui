"use client"

import * as React from "react"
import { cn } from "cn"
import { Slider as SliderPrimitive } from "radix-ui"
import { useGlassSurface } from "@/lib/use-glass-surface"

function SliderThumb({ label, labelledBy }: { label?: string; labelledBy?: string }) {
  const surface = useGlassSurface<HTMLSpanElement>(undefined, .85)
  return <SliderPrimitive.Thumb
    ref={surface}
    data-slot="slider-thumb"
    aria-label={label}
    aria-labelledby={labelledBy}
    className="relative block shrink-0 select-none after:absolute after:-inset-2 disabled:pointer-events-none disabled:opacity-50"
  />
}

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root>) {
  const _values = React.useMemo(
    () =>
      Array.isArray(value)
        ? value
        : Array.isArray(defaultValue)
          ? defaultValue
          : [min, max],
    [value, defaultValue, min, max]
  )

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative grow overflow-hidden rounded-full bg-muted data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute bg-primary select-none data-horizontal:h-full data-vertical:w-full"
        />
      </SliderPrimitive.Track>
      {Array.from({ length: _values.length }, (_, index) => (
        <SliderThumb key={index}
          label={_values.length === 1 ? props["aria-label"] : undefined}
          labelledBy={_values.length === 1 ? props["aria-labelledby"] : undefined}
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider }
