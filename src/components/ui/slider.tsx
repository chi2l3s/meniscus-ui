"use client"

import { sliderContact } from "@/lib/glass-contact"

import { useGlassSurface } from "@/lib/use-glass-surface"
import * as React from "react"
import { cn } from "cn"
import { Slider as SliderPrimitive } from "radix-ui"

function SliderThumb({ label, labelledBy, pigment }: {
  label?: string
  labelledBy?: string
  pigment: "leading" | "trailing" | "solid"
}) {
  const surface = useGlassSurface<HTMLSpanElement>()
  return <SliderPrimitive.Thumb ref={surface}
    data-slot="slider-thumb"
    data-pigment={pigment}
    aria-label={label}
    aria-labelledby={labelledBy}
    className="relative block shrink-0 select-none after:absolute after:-inset-2 disabled:pointer-events-none disabled:opacity-50"
  ><span className="meniscus-slider-optics" aria-hidden /></SliderPrimitive.Thumb>
}

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  inverted = false,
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
      {...sliderContact} data-slot="slider"
      data-inverted={inverted}
      inverted={inverted}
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
          pigment={index === _values.length - 1 ? "leading" : index === 0 ? "trailing" : "solid"}
          label={_values.length === 1 ? props["aria-label"] : undefined}
          labelledBy={_values.length === 1 ? props["aria-labelledby"] : undefined}
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider }
