import { ArrowRight, ArrowUpRight, Terminal } from "lucide-react"
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader } from "@/components/ui/code-block"
import { installCommand } from "./install-command"

const command = installCommand("tabs")

export function InstallCommand({ compact = false }: { compact?: boolean }) {
  return <CodeBlock className="landing-command" data-compact={compact || undefined}>
    <CodeBlockHeader>
      <Terminal aria-hidden size={16} />
      <CodeBlockContent aria-label="Install Dock Tabs">{command}</CodeBlockContent>
      <CodeBlockActions><CodeBlockCopyButton value={command} showLabel /></CodeBlockActions>
    </CodeBlockHeader>
  </CodeBlock>
}

export function LandingInstall() {
  return <section className="landing-section landing-install-section" aria-labelledby="landing-install-title">
    <div className="landing-section-copy">
      <h2 id="landing-install-title">Copy it into your project.</h2>
      <p>The shadcn CLI adds the source to your own repository so you can read, edit and ship it.</p>
      <div className="intro-actions">
        <a href="#installation" className="catalog-primary">Read installation <ArrowUpRight size={17} /></a>
        <a href="#components" className="landing-text-link">Browse components <ArrowRight size={17} /></a>
      </div>
    </div>
    <div className="landing-install-preview">
      <img data-install-mark src={import.meta.env.BASE_URL + "meniscus-mark.webp"} width="880" height="536" alt="" loading="lazy" />
      <InstallCommand />
    </div>
  </section>
}
