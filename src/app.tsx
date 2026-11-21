import * as React from "react"
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronRight, Command, Copy,
  Github, Layers3, Menu, Search, SlidersHorizontal, X,
} from "lucide-react"
import catalog from "./catalog.json"
import { MenuDemo, SwitchDemo, TabsDemo } from "@/examples/glass-demos"
import { Appearance, useAppearance } from "./appearance"
import { ScrollArea } from "@/components/ui/scroll-area"
import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from "@/components/ui/navigation-menu"
import { useGlassSurface } from "@/lib/use-glass-surface"

const repository = "https://github.com/chi2l3s/meniscus-ui"
const ShapeGrid = React.lazy(() => import("@/examples/react-bits/ShapeGrid"))
const Landing = React.lazy(() => import("./landing"))
const componentHref = (name: string) => "#components/" + name
const loaders = import.meta.glob<{ default: React.ComponentType }>("./examples/upstream/*-example.tsx")
const source = import.meta.glob<string>("./examples/upstream/*-example.tsx", { query: "?raw", import: "default" })
const manual = import.meta.glob<{ default: React.ComponentType }>("./examples/manual/*-example.tsx")
const manualSource = import.meta.glob<string>("./examples/manual/*-example.tsx", { query: "?raw", import: "default" })
const demoOverrides: Record<string,React.ComponentType> = { switch: SwitchDemo, tabs: TabsDemo, "dropdown-menu": MenuDemo }
const refractivePreviews = new Set([
  "alert-dialog","combobox","command","context-menu","date-picker","dialog","drawer","hover-card",
  "menubar","navigation-menu","popover","select","sheet","sidebar","toast","card","data-table",
])
const exampleNames = new Map(catalog.map(({name}) => {
  const key = "./examples/upstream/" + name + "-example.tsx"
  const manualKey = "./examples/manual/" + name + "-example.tsx"
  const loader = loaders[key] ?? manual[manualKey]
  return [name, { Component: demoOverrides[name] ?? (loader ? React.lazy(loader) : undefined), code: source[key] ?? manualSource[manualKey] }]
}))
const setup = () => JSON.stringify({registries:{"@meniscus": location.origin + "/r/{name}.json"}},null,2)
const install = (name: string) => "npx shadcn@latest add @meniscus/" + name

function Logo() {
  return <img className="brand-icon" src={import.meta.env.BASE_URL + "meniscus-icon.png"} width="37" height="27" alt=""/>
}

function Code({ value, title = "Terminal" }: { value: string; title?: string }) {
  const [status,setStatus] = React.useState("")
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setStatus("Copied")
    } catch { setStatus("Select the code to copy it") }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus(""),1600)
  }
  return <div className="code-block">
    <div className="code-top"><span>{title}</span><button onClick={copy} aria-label="Copy code">
      {status === "Copied" ? <Check size={15}/> : <Copy size={15}/>}<span aria-live="polite">{status || "Copy"}</span>
    </button></div>
    <ScrollArea className="code-scroll" orientation="both" viewportClassName="code-scroll-viewport">
      <pre><code>{value}</code></pre>
    </ScrollArea>
  </div>
}

function ExampleSource({ load, snippet }: { load?: () => Promise<string>; snippet: string }) {
  const [code,setCode] = React.useState(load ? "" : snippet)
  React.useEffect(() => {
    let live = true
    load?.().then(value=>{ if (live) setCode(value) },()=>{ if (live) setCode("// The example source could not be loaded.") })
    return () => { live = false }
  },[load])
  return code ? <Code value={code} title={load ? "Catalog demo source" : "Example"}/> : <p role="status">Loading source…</p>
}

class PreviewBoundary extends React.Component<React.PropsWithChildren, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed
      ? <p role="alert">This preview could not load. Reload to try again.</p>
      : this.props.children
  }
}

function useRoute() {
  const get = () => location.hash.replace(/^#\/?/,"")
  const [route,setRoute] = React.useState(get)
  React.useEffect(() => {
    const update = () => {
      setRoute(get())
      scrollTo(0,0)
    }
    window.addEventListener("hashchange",update)
    return () => window.removeEventListener("hashchange",update)
  },[])
  return route
}

function SearchDialog({ dialog }: { dialog: React.RefObject<HTMLDialogElement | null> }) {
  const [query,setQuery] = React.useState("")
  const [index,setIndex] = React.useState(0)
  const list = catalog.filter(item => (item.title+" "+item.description).toLowerCase().includes(query.trim().toLowerCase()))
  const visible = list.slice(0,12)
  function go(name: string) {
    dialog.current?.close()
    location.hash = componentHref(name)
  }
  return <dialog className="search-dialog" ref={dialog}
    onClick={e=>{ if(e.target===e.currentTarget) dialog.current?.close() }}
    aria-label="Search components"
    onClose={()=>{setQuery("");setIndex(0)}}>
    <div className="search-inner">
      <div className="search-input"><Search size={20}/>
        <input autoFocus aria-label="Search components" placeholder="Search components…" value={query}
          role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="search-results"
          aria-activedescendant={visible[index] ? "result-"+visible[index].name : undefined}
          onChange={e=>{setQuery(e.target.value);setIndex(0)}}
          onKeyDown={e=>{
            if(e.key==="ArrowDown" || e.key==="ArrowUp") {
              e.preventDefault()
              if (visible.length) setIndex((index+(e.key==="ArrowDown"?1:-1)+visible.length)%visible.length)
            }
            if (e.key==="Enter" && visible[index]) go(visible[index].name)
          }}/>
        <button aria-label="Close search" onClick={()=>dialog.current?.close()}><X size={18}/></button>
      </div>
      <ScrollArea viewportAsChild className="search-scroll">
      <div className="search-results" id="search-results" role="listbox" aria-label="Matching components">
        {visible.map((item,i)=><div key={item.name} role="option" aria-selected={i===index}
          id={"result-"+item.name} onMouseEnter={()=>setIndex(i)}
          onClick={()=>go(item.name)}><span>{item.title}</span><ArrowRight size={14}/></div>)}
        {visible.length===0 && <p>No matching components.</p>}
      </div>
      </ScrollArea>
    </div>
  </dialog>
}

function Directory() {
  const [query,setQuery] = React.useState("")
  const visible = catalog.filter(item=>item.title.toLowerCase().includes(query.toLowerCase().trim()))
  return <>
    <div className="page-intro"><h1>Components</h1><p>Explore {catalog.length} live examples from the shadcn component directory.</p></div>
    <label className="directory-filter"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Filter components" aria-label="Filter components"/></label>
    <div className="directory-grid">{visible.map(item=><a key={item.name} href={componentHref(item.name)}>
      <h2>{item.title}<ChevronRight size={16}/></h2><p>{item.description}</p>
    </a>)}</div>
    {!visible.length && <p>No matching components.</p>}
  </>
}

function Installation() {
  return <div className="docs">
    <div className="page-intro"><h1>Installation</h1><p>Copy individual components into a React 19 project with shadcn/ui and Tailwind CSS 4.</p></div>
    <h2>Initialize shadcn</h2><p>Run this in your project if you don’t already have a <code>components.json</code>.</p>
    <Code value="npx shadcn@latest init" />
    <h2>Register the namespace</h2><p>Merge this entry into your <code>components.json</code>. The address uses the origin of this catalog.</p>
    <Code value={setup()} title="components.json"/>
    <h2>Add a component</h2><p>The CLI resolves Meniscus dependencies and inserts the shared glass rules into your configured stylesheet.</p>
    <Code value={install("switch")}/>
    <h2>Material settings</h2><p>Set these custom properties on the document root so portaled menus and dialogs inherit the same palette. Choose system, full, or reduced movement using <code>data-meniscus-motion</code>.</p>
    <Code value={'html {\n  --meniscus-pigment: #0088ff;\n  --meniscus-glass: 1;\n  --meniscus-motion: 1;\n}'} title="CSS"/>
    <p className="docs-links"><a href="https://ui.shadcn.com/docs/registry/namespace">shadcn namespaces <ArrowUpRight size={14}/></a>
      <a href="https://developer.apple.com/design/human-interface-guidelines/materials">Apple HIG materials <ArrowUpRight size={14}/></a></p>
  </div>
}

function PreviewBackdrop() {
  const [paused, setPaused] = React.useState(true)
  React.useEffect(() => {
    const root = document.documentElement
    const media = matchMedia("(prefers-reduced-motion: reduce)")
    function update() {
      const preference = root.dataset.meniscusMotion
      setPaused(preference === "reduce" || media.matches || Number(root.style.getPropertyValue("--meniscus-motion")) === 0)
    }
    const observer = new MutationObserver(update)
    observer.observe(root, { attributes: true, attributeFilter: ["style", "data-meniscus-motion"] })
    media.addEventListener("change", update)
    update()
    return () => { observer.disconnect(); media.removeEventListener("change", update) }
  }, [])
  return <div className="preview-motion-layer" aria-hidden="true" data-paused={paused}>
    <React.Suspense fallback={null}>
      <ShapeGrid shape="diamond" cellSize={32} lineWidth={1} direction="diagonal" speed={.24}
        lineColor="#619adb80" hoverColor="#9cc9ff" fade={.4} radius={0} glow={0} fillOpacity={0}
        clickCascade={false} intro={false} paused={paused} />
    </React.Suspense>
  </div>
}

function ComponentPage({ name }: { name: string }) {
  const item = catalog.find(item=>item.name===name)
  const [view,setView] = React.useState<"preview"|"code">("preview")
  const [backdrop,setBackdrop] = React.useState(false)
  if (!item) return <Directory/>
  const example = exampleNames.get(name)
  const Demo = example?.Component
  const syntax = (
    name === "switch" ? 'import { Switch } from "@/components/ui/switch"\n\n<Switch aria-label="Ambient mode" defaultChecked />' :
    name === "tabs" ? 'import { BookOpen, Moon } from "lucide-react"\nimport { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"\n\n<Tabs defaultValue="today">\n  <TabsList variant="dock" aria-label="Sleep navigation">\n    <TabsTrigger value="today"><Moon aria-hidden />Today</TabsTrigger>\n    <TabsTrigger value="journal"><BookOpen aria-hidden />Journal</TabsTrigger>\n  </TabsList>\n  <TabsContent value="today">Tonight</TabsContent>\n  <TabsContent value="journal">Sleep journal</TabsContent>\n</Tabs>' :
    'import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"\n\n<DropdownMenu>\n  <DropdownMenuTrigger>Display</DropdownMenuTrigger>\n  <DropdownMenuContent>\n    <DropdownMenuItem>Compact</DropdownMenuItem>\n    <DropdownMenuItem>Comfortable</DropdownMenuItem>\n  </DropdownMenuContent>\n</DropdownMenu>'
  )
  const index = catalog.indexOf(item)
  const previous = catalog[index-1]
  const next = catalog[index+1]
  return <>
    <div className="page-intro">
      <div className="crumb"><a href="#components">Components</a><ChevronRight size={14}/><span>{item.title}</span></div>
      <h1>{item.title}</h1><p>{item.description}</p>
      <a className="upstream-link" href={"https://ui.shadcn.com/docs/components/"+name}>Upstream documentation <ArrowUpRight size={13}/></a>
    </div>
    <div className="preview-controls"><button aria-pressed={view==="preview"} onClick={()=>setView("preview")}>Preview</button>
      <button aria-pressed={view==="code"} onClick={()=>setView("code")}>Code</button>
      {view==="preview" && <button className="backdrop-toggle" aria-pressed={backdrop} onClick={()=>setBackdrop(value => !value)}>Animated backdrop</button>}
    </div>
    {view==="preview" ? <div className={"component-stage" + (demoOverrides[name] ? " optical-demo" : refractivePreviews.has(name) ? " refractive-stage" : "")}>
      {backdrop && <PreviewBackdrop />}
      <PreviewBoundary>
        <React.Suspense fallback={<p role="status">Loading example…</p>}>{Demo && <Demo/>}</React.Suspense>
      </PreviewBoundary>
    </div> : <ExampleSource load={name === "tabs" ? undefined : example?.code} snippet={syntax}/>}
    <section className="component-install">
      <h2>Installation</h2><p>Configure <a href="#installation">the registry namespace</a>, then run the CLI.</p>
      <Code value={install(name)}/>
    </section>
    <nav className="component-neighbors" aria-label="Adjacent components">
      {previous && <a href={componentHref(previous.name)}><ArrowLeft size={15}/>{previous.title}</a>}
      {next && <a href={componentHref(next.name)}>{next.title}<ArrowRight size={15}/></a>}
    </nav>
  </>
}

export function App() {
  const route = useRoute()
  const dialog = React.useRef<HTMLDialogElement>(null)
  const documentationNav = React.useRef<HTMLElement>(null)
  const dockSurface = useGlassSurface<HTMLElement>(undefined, 1.2)
  const [navigation,setNavigation] = React.useState(false)
  const [settings,setSettings] = React.useState(false)
  const appearance = useAppearance()
  const current = route.startsWith("components/") ? route.split("/")[1] : ""
  const home = route !== "installation" && route !== "components" && !current
  React.useLayoutEffect(() => {
    const sidebar = documentationNav.current
    const selected = sidebar?.querySelector('.component-index [aria-current="page"]')
    if (!sidebar || !selected || !matchMedia("(min-width: 741px)").matches) return
    const visible = sidebar.getBoundingClientRect()
    const item = selected.getBoundingClientRect()
    if (item.top < visible.top + 16 || item.bottom > visible.bottom - 16) {
      sidebar.scrollTop += item.top - visible.top - (visible.height - item.height) / 2
    }
  }, [current])
  React.useEffect(() => {
    const open = (e:KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase()==="k") {
        e.preventDefault()
        if (!dialog.current?.open) dialog.current?.showModal()
      }
    }
    window.addEventListener("keydown",open)
    return () => window.removeEventListener("keydown",open)
  },[])
  return <>
    <a href="#main" className="skip" onClick={event=>{
      event.preventDefault()
      const main = document.getElementById("main")
      main?.focus()
      main?.scrollIntoView()
    }}>Skip to content</a>
    <header ref={dockSurface} className="topbar" data-landing={home || undefined}>
      <a className="brand" href="#overview"><Logo/>Meniscus <span>UI</span></a>
      <NavigationMenu className="top-nav" aria-label="Primary" viewport={false}>
        <NavigationMenuList>
          <NavigationMenuItem><NavigationMenuLink href="#overview" active={home}>Overview</NavigationMenuLink></NavigationMenuItem>
          <NavigationMenuItem><NavigationMenuLink href="#components" active={route.startsWith("components")}>Components</NavigationMenuLink></NavigationMenuItem>
          <NavigationMenuItem><NavigationMenuLink href="#installation" active={route === "installation"}>Docs</NavigationMenuLink></NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <div className="top-actions">
        <button className="icon-button global-search" onClick={()=>dialog.current?.showModal()} aria-label="Search components"><Search size={18}/></button>
        <a className="icon-button repo-link" href={repository} aria-label="GitHub repository"><Github size={18}/></a>
        <button className="appearance-button" aria-label="Appearance" aria-expanded={settings} aria-controls="appearance" onClick={()=>setSettings(!settings)}><SlidersHorizontal size={17}/><span>Appearance</span></button>
        {!home && <button className="icon-button mobile-menu" aria-label={navigation?"Close navigation":"Open navigation"} aria-expanded={navigation} aria-controls="site-navigation" onClick={()=>setNavigation(!navigation)}>{navigation?<X size={20}/>:<Menu size={20}/>}</button>}
      </div>
      {settings && <Appearance {...appearance} close={()=>setSettings(false)}/>}
    </header>
    <div className={home ? "landing-layout" : "site-layout"}>
      {!home && <aside ref={documentationNav} id="site-navigation" className={"site-sidebar"+(navigation?" visible":"")}>
        <button className="search-launch" onClick={()=>dialog.current?.showModal()}><Search size={16}/><span>Search components</span><kbd>Ctrl K</kbd></button>
        <nav aria-label="Documentation" onClick={event => {
          if (event.target instanceof Element && event.target.closest("a")) setNavigation(false)
        }}>
          <div className="sidebar-heading">Get started</div>
          <a href="#overview" aria-current={!route||route==="overview"?"page":undefined}><BookOpen size={15}/>Overview</a>
          <a href="#installation" aria-current={route==="installation"?"page":undefined}><Command size={15}/>Installation</a>
          <a href="#components"><Layers3 size={15}/>Components</a>
          <details className="component-index" open={Boolean(current)}>
            <summary>Component index <span>{catalog.length}</span></summary>
            {catalog.map(item=><a key={item.name} href={componentHref(item.name)} aria-current={current===item.name?"page":undefined}>{item.title}</a>)}
          </details>
        </nav>
      </aside>}
      <main id="main" className={home ? "landing-main" : "site-main"} tabIndex={-1}>
        {route==="installation"?<Installation/>:route==="components"?<Directory/>:current?<ComponentPage name={current} key={current}/>:(
          <React.Suspense fallback={<p role="status" className="landing-loading">Loading Meniscus UI…</p>}>
            <Landing motion={appearance.settings.motion} reduction={appearance.settings.reduction}/>
          </React.Suspense>
        )}
        {home ? <LandingFooter/> : <footer className="site-footer"><a href="#overview">Meniscus UI</a><span>Built for shadcn/ui</span></footer>}
      </main>
    </div>
    <SearchDialog dialog={dialog}/>
  </>
}

function LandingFooter() {
  return <footer className="landing-footer">
    <div className="landing-footer-main">
      <div className="landing-footer-brand">
        <a className="brand" href="#overview"><Logo/>Meniscus <span>UI</span></a>
        <p>A Liquid Glass component registry for React and shadcn.</p>
      </div>
      <nav aria-label="Getting started">
        <h2>Documentation</h2>
        <a href="#installation">Installation</a>
        <a href="#components">Component catalog</a>
      </nav>
      <nav aria-label="Featured components">
        <h2>Components</h2>
        <a href="#components/tabs">Dock Tabs</a>
        <a href="#components/dropdown-menu">Dropdown Menu</a>
        <a href="#components/toast">Toast</a>
      </nav>
      <nav aria-label="Project links">
        <h2>Project</h2>
        <a href={repository}>Source on GitHub <ArrowUpRight size={13}/></a>
        <a href="https://ui.shadcn.com/">shadcn/ui <ArrowUpRight size={13}/></a>
      </nav>
    </div>
    <div className="landing-footer-end"><span>Meniscus UI</span><a href="#overview" onClick={event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      window.scrollTo(0, 0)
    }}>Back to top ↑</a></div>
  </footer>
}
