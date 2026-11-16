import { useState } from "react"
import { Bubble } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import {
  MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem,
  MessageScrollerProvider, MessageScrollerViewport,
} from "@/components/ui/message-scroller"

const initial = ["The surface is ready to review.","Check the menu on a narrow screen.","The trigger stays aligned.","Use the contrast setting.","The active tab is visible.","Ready for the next pass."]

export default function MessageScrollerExample() {
  const [messages,setMessages] = useState(initial)
  return <div className="grid w-full max-w-md gap-3">
    <MessageScrollerProvider>
      <MessageScroller className="h-48 rounded-xl border p-3">
        <MessageScrollerViewport>
          <MessageScrollerContent>{messages.map((message,index)=><MessageScrollerItem key={index}>
            <Bubble>{message}</Bubble>
          </MessageScrollerItem>)}</MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton direction="end"/>
      </MessageScroller>
    </MessageScrollerProvider>
    <Button variant="outline" onClick={()=>setMessages(items=>[...items,"Review note "+(items.length-initial.length+1)])}>Add message</Button>
  </div>
}
