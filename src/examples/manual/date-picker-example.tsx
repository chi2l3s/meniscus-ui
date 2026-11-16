import { DatePicker, DateRangePicker } from "@/components/ui/date-picker"
import { useState } from "react"

export default function DatePickerExample() {
  const [date,setDate] = useState<Date>()
  return <div className="grid gap-2">
    <label htmlFor="review-date" className="text-sm font-medium">Review date</label>
    <DatePicker id="review-date" date={date} onDateChange={setDate} presets={[{label:"Today",date:new Date()}]}/>
    <label htmlFor="review-range" className="mt-2 text-sm font-medium">Review window</label>
    <DateRangePicker id="review-range"/>
  </div>
}
