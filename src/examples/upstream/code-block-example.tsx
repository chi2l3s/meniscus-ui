import { useState } from "react"
import { Button } from "@/components/ui/button"
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle } from "@/components/ui/code-block"

const sample = "html {\n  --meniscus-pigment: #6555c7;\n  --meniscus-glass: 1;\n}"
export default function CodeBlockExample() {
  const [lineNumbers,setLineNumbers] = useState(true)
  return <div className="grid w-full max-w-lg gap-3">
    <CodeBlock>
      <CodeBlockHeader><CodeBlockTitle>surface.css</CodeBlockTitle><CodeBlockActions><CodeBlockCopyButton value={sample}/></CodeBlockActions></CodeBlockHeader>
      <CodeBlockContent lineNumbers={lineNumbers}>{sample}</CodeBlockContent>
    </CodeBlock>
    <Button variant="outline" onClick={()=>setLineNumbers(!lineNumbers)}>{lineNumbers?"Hide line numbers":"Show line numbers"}</Button>
  </div>
}
