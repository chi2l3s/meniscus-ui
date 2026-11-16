import type { ComponentProps } from "react"
import { cn } from "cn"

export function TypographyH1({ className, ...props }: ComponentProps<"h1">) {
  return <h1 className={cn("scroll-m-20 text-[2.25rem] leading-[1.1] font-bold tracking-[-.04em]",className)} {...props}/>
}
export function TypographyH2({ className, ...props }: ComponentProps<"h2">) {
  return <h2 className={cn("scroll-m-20 text-[1.875rem] leading-[1.17] font-bold tracking-[-.035em]",className)} {...props}/>
}
export function TypographyH3({ className, ...props }: ComponentProps<"h3">) {
  return <h3 className={cn("scroll-m-20 text-2xl font-semibold tracking-tight",className)} {...props}/>
}
export function TypographyH4({ className, ...props }: ComponentProps<"h4">) {
  return <h4 className={cn("scroll-m-20 text-xl font-semibold tracking-tight",className)} {...props}/>
}
export function TypographyP({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-[1.0625rem] leading-[1.55] [&:not(:first-child)]:mt-3",className)} {...props}/>
}
export function TypographyBlockquote({ className, ...props }: ComponentProps<"blockquote">) {
  return <blockquote className={cn("mt-4 border-l-2 pl-5 italic",className)} {...props}/>
}
export function TypographyList({ className, ...props }: ComponentProps<"ul">) {
  return <ul className={cn("my-4 ml-5 list-disc [&>li]:mt-1",className)} {...props}/>
}
export function TypographyInlineCode({ className, ...props }: ComponentProps<"code">) {
  return <code className={cn("rounded bg-muted px-[.3rem] py-[.2rem] font-mono text-sm font-semibold",className)} {...props}/>
}
export function TypographyLead({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-xl text-muted-foreground",className)} {...props}/>
}
export function TypographyLarge({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("text-lg font-semibold",className)} {...props}/>
}
export function TypographySmall({ className, ...props }: ComponentProps<"small">) {
  return <small className={cn("text-sm font-medium leading-none",className)} {...props}/>
}
export function TypographyMuted({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-sm text-muted-foreground",className)} {...props}/>
}
