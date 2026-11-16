import { useState } from "react"
import { DirectionProvider, useDirection } from "@/components/ui/direction"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"

function ExampleTabs() {
  const direction = useDirection()
  return <div dir={direction}>
    <Tabs defaultValue="overview" dir={direction}>
      <TabsList aria-label="Direction example">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="detail">Detail</TabsTrigger>
      </TabsList>
    </Tabs>
  </div>
}

export default function DirectionExample() {
  const [dir,setDir] = useState<"ltr"|"rtl">("ltr")
  return <div className="grid gap-4">
    <Button variant="outline" onClick={()=>setDir(dir==="ltr"?"rtl":"ltr")}>{dir==="ltr"?"Switch to right-to-left":"Switch to left-to-right"}</Button>
    <DirectionProvider dir={dir}><ExampleTabs/></DirectionProvider>
  </div>
}
