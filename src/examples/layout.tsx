import type { ComponentProps } from "react"
import { cn } from "cn"

export function ExampleWrapper({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("example-grid",className)} {...props} />
}

export function Example({ title, className, containerClassName, children, ...props }: ComponentProps<"section"> & { title?: string; containerClassName?: string }) {
  return <section className={cn("example-cell",containerClassName)} {...props}>
    {title && <h3 className="example-title">{title}</h3>}<div className={cn("example-body",className)}>{children}</div>
  </section>
}
