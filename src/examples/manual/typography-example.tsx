import { TypographyH2, TypographyP, TypographyInlineCode, TypographyBlockquote, TypographyLead } from "@/components/ui/typography"

export default function TypographyExample() {
  return <article className="max-w-xl">
    <TypographyH2>Reading the surface</TypographyH2>
    <TypographyLead className="mt-3">Materials change how light and content meet.</TypographyLead>
    <TypographyP>Use <TypographyInlineCode>var(--meniscus-glass)</TypographyInlineCode> to adjust the strength of a material.</TypographyP>
    <TypographyBlockquote>Keep text legible at every degree of translucency.</TypographyBlockquote>
  </article>
}
