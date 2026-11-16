import { useState } from "react"
import { Bubble } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Message, MessageContent, MessageGroup, MessageHeader } from "@/components/ui/message"

export default function MessageExample() {
  const [sending,setSending] = useState(false)
  return <div className="grid w-full max-w-md gap-4">
    <MessageGroup>
      <Message><MessageContent><MessageHeader>Mira</MessageHeader><Bubble>Which finish should we ship?</Bubble></MessageContent></Message>
      {sending && <Message align="end"><MessageContent><MessageHeader>You</MessageHeader><Bubble>Let’s try the frosted finish.</Bubble></MessageContent></Message>}
    </MessageGroup>
    <Button variant="outline" onClick={()=>setSending(!sending)}>{sending?"Remove reply":"Send reply"}</Button>
  </div>
}
