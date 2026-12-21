import type { ComponentProps } from "react"
import { cn } from "cn"

export function TypographyH1({ className, ...props }: ComponentProps<"h1">) {
  return <h1 className={cn("[font-family:var(--meniscus-font)] scroll-m-20 text-[2.125rem] leading-[2.5625rem] font-bold tracking-normal",className)} {...props}/>
}
export function TypographyH2({ className, ...props }: ComponentProps<"h2">) {
  return <h2 className={cn("[font-family:var(--meniscus-font)] scroll-m-20 text-[1.75rem] leading-[2.125rem] font-bold tracking-normal",className)} {...props}/>
}
export function TypographyH3({ className, ...props }: ComponentProps<"h3">) {
  return <h3 className={cn("[font-family:var(--meniscus-font)] scroll-m-20 text-[1.375rem] leading-7 font-semibold tracking-normal",className)} {...props}/>
}
export function TypographyH4({ className, ...props }: ComponentProps<"h4">) {
  return <h4 className={cn("[font-family:var(--meniscus-font)] scroll-m-20 text-xl leading-[1.5625rem] font-semibold tracking-normal",className)} {...props}/>
}
export function TypographyP({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("[font-family:var(--meniscus-font)] text-[1.0625rem] leading-[1.375rem] tracking-[-.43px] [&:not(:first-child)]:mt-3",className)} {...props}/>
}
export function TypographyBlockquote({ className, ...props }: ComponentProps<"blockquote">) {
  return <blockquote className={cn("[font-family:var(--meniscus-font)] mt-4 border-l-2 pl-5 italic",className)} {...props}/>
}
export function TypographyList({ className, ...props }: ComponentProps<"ul">) {
  return <ul className={cn("[font-family:var(--meniscus-font)] my-4 ml-5 list-disc [&>li]:mt-1",className)} {...props}/>
}
export function TypographyInlineCode({ className, ...props }: ComponentProps<"code">) {
  return <code className={cn("rounded bg-muted px-[.3rem] py-[.2rem] font-mono text-sm font-semibold",className)} {...props}/>
}
export function TypographyLead({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("[font-family:var(--meniscus-font)] text-xl leading-[1.5625rem] text-muted-foreground",className)} {...props}/>
}
export function TypographyLarge({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("[font-family:var(--meniscus-font)] text-[1.0625rem] leading-[1.375rem] font-semibold",className)} {...props}/>
}
export function TypographySmall({ className, ...props }: ComponentProps<"small">) {
  return <small className={cn("[font-family:var(--meniscus-font)] text-[.8125rem] leading-[1.125rem] font-medium",className)} {...props}/>
}
export function TypographyMuted({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("[font-family:var(--meniscus-font)] text-[.9375rem] leading-5 text-muted-foreground",className)} {...props}/>
}
