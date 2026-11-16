"use client"

import * as React from "react"
import { format, type Locale } from "date-fns"
import { CalendarIcon } from "lucide-react"
import type { DateRange } from "react-day-picker"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

type TriggerProps = {
  placeholder?: string
  disabled?: boolean
  locale?: Locale
  className?: string
  id?: string
}
type Props = TriggerProps & {
  date?: Date
  defaultDate?: Date
  onDateChange?: (date: Date | undefined) => void
  presets?: { label: string; date: Date }[]
}

function DatePicker({ date, defaultDate, onDateChange, presets, placeholder="Pick a date", disabled, locale, className, id }: Props) {
  const [local,setLocal] = React.useState(defaultDate)
  const [open,setOpen] = React.useState(false)
  const active = onDateChange === undefined ? date ?? local : date
  function select(value: Date | undefined) {
    setLocal(value)
    onDateChange?.(value)
    if (value) setOpen(false)
  }
  return <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger asChild>
      <Button id={id} disabled={disabled} variant="outline" className={className}><CalendarIcon/>{active ? format(active,"PPP",{locale}) : placeholder}</Button>
    </PopoverTrigger>
    <PopoverContent align="start" className="w-auto p-0">
      {presets?.length ? <div className="flex flex-wrap gap-1 border-b p-2">
        {presets.map(preset=><Button key={preset.label} size="sm" variant="ghost" onClick={()=>select(preset.date)}>{preset.label}</Button>)}
      </div> : null}
      <Calendar mode="single" autoFocus selected={active} locale={locale} defaultMonth={active} onSelect={select}/>
    </PopoverContent>
  </Popover>
}

function DateRangePicker({ range, defaultRange, onRangeChange, placeholder="Pick a range", disabled, locale, className, id }: TriggerProps & {
  range?: DateRange
  defaultRange?: DateRange
  onRangeChange?: (range: DateRange | undefined) => void
}) {
  const [local,setLocal] = React.useState(defaultRange)
  const active = onRangeChange === undefined ? range ?? local : range
  const caption = active?.from ? format(active.from,"PP",{locale}) : placeholder
  const end = active?.to ? " – "+format(active.to,"PP",{locale}) : ""
  return <Popover>
    <PopoverTrigger asChild>
      <Button id={id} disabled={disabled} variant="outline" className={className}><CalendarIcon/>{caption}{end}</Button>
    </PopoverTrigger>
    <PopoverContent align="start" className="w-auto p-0">
      <Calendar mode="range" autoFocus selected={active} locale={locale} defaultMonth={active?.from}
        onSelect={value=>{setLocal(value);onRangeChange?.(value)}}/>
    </PopoverContent>
  </Popover>
}

export { DatePicker, DateRangePicker }
