import type { ComponentProps } from "react"
import { cn } from "cn"

export default function Image({ src, fill, className, ...props }: ComponentProps<"img"> & { fill?: boolean }) {
  return <img src={src} className={cn(fill && "absolute inset-0 size-full",className)} {...props} />
}
