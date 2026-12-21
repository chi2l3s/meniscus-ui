import { readFile, writeFile } from "node:fs/promises"
import { basename, dirname, resolve } from "node:path"
import postcss from "postcss"
import ts from "typescript"

// Ship the same oscillator and velocity sampler to the standalone motion lab.
for (const name of ["spring", "tokens"]) {
  const source = await readFile("src/lib/motion-" + name + ".ts", "utf8")
  const js = ts.transpileModule(source, { compilerOptions: {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext
  }}).outputText.replaceAll("@/lib/motion-tokens", "./tokens.js")
  await writeFile("public/motion/" + name + ".js", "// Generated from src/lib/motion-" + name + ".ts\n" + js)
}

const readJson = async path => JSON.parse(await readFile(path,"utf8"))
const upstream = await readJson("scripts/upstream.json")
const lock = await readJson("package-lock.json")
const catalog = await readJson("src/catalog.json")
const file = (name,type) => ({ path: "src/" + name, type: "registry:" + type })
const lib = name => file("lib/" + name + ".ts","lib")
const ui = name => file("components/ui/" + name + ".tsx","ui")
const extras = [
  { name: "glass", type: "registry:style" },
  { name: "icon", type: "registry:lib", files: [file("lib/icon.tsx","lib")] },
  { name: "glass-motion", type: "registry:lib", files: [lib("glass-motion"),lib("motion-tokens"),lib("motion-spring"),lib("glass-contact"),lib("glass-panel")] },
  { name: "glass-refraction", type: "registry:lib", files: [lib("glass-refraction"),lib("use-glass-surface")] },
  ...["data-table","date-picker","typography"].map(name=>({name,type:"registry:ui",files:[ui(name)]})),
]
const addedFiles = {
  switch: [lib("switch-optics")],
  "dropdown-menu": [lib("use-menu-contour"),lib("menu-contour")],
}
const manifest = new Map([...upstream,...extras].map(item=>{
  const { name, type, files = [] } = item
  return [name,{ name, type, files: [...files,...(addedFiles[name] ?? [])] }]
}))
const owner = new Map(Array.from(manifest.values()).flatMap(item=>item.files.map(f=>[
  resolve(f.path).replace(/\.[^.]+$/,""),item.name,
])))
const descriptions = new Map(catalog.map(item=>[item.name,item]))
// The shadcn CSS importer expects full selectors inside top-level at-rules.
// Expand nested selectors before serialization so the CLI preserves states.
function asRegistryCss(parent, css = {}, selector = "") {
  for (const node of parent.nodes) {
    if (node.type === "comment") continue
    if (node.type === "decl") {
      const declarations = selector ? (css[selector] ??= {}) : css
      declarations[node.prop] = node.value + (node.important ? " !important" : "")
      continue
    }
    if (node.type === "rule") {
      const resolved = selector ? node.selector.replaceAll("&", selector) : node.selector
      asRegistryCss(node, css, resolved)
    } else if (node.type === "atrule") {
      const key = `@${node.name}${node.params ? " "+node.params : ""}`
      asRegistryCss(node, css[key] ??= {}, selector)
    }
  }
  return css
}

const react = new Set(["react","react-dom","react/jsx-runtime"])
const items = []
for (const item of manifest.values()) {
  const { name, type, files } = item
  const packages = new Set()
  const links = new Set(type==="registry:ui"?["@meniscus/glass"]:[])
  for (const {path} of files) {
    const imports = ts.preProcessFile(await readFile(path,"utf8"),true,true).importedFiles
    for (const {fileName:id} of imports) {
      if (react.has(id)) continue
      if (id.startsWith("@/") || id.startsWith(".")) {
        const local = resolve(id.startsWith("@/")?"src":dirname(path),id.startsWith("@/")?id.slice(2):id)
        const dependency = owner.get(local)
        if (!dependency) throw new Error(`${name}: missing local dependency ${id}`)
        if (dependency !== name) links.add("@meniscus/"+dependency)
      } else {
        const parts = id.split("/")
        const pkg = parts.slice(0,id.startsWith("@")?2:1).join("/")
        const version = lock.packages["node_modules/"+pkg]?.version
        if (!version) throw new Error(`${name}: missing npm dependency ${id}`)
        packages.add(pkg+"@"+version)
      }
    }
  }
  if (name === "chart") packages.add("react-is@" + lock.packages["node_modules/react-is"].version)
  const glass = name==="glass" ? {
    devDependencies: ["tw-animate-css","shadcn@4.23.0"],
    css: asRegistryCss(postcss.parse((await Promise.all(
      ["src/glass.css", "src/components.css"].map(path => readFile(path,"utf8"))
    )).join("\n"))),
  } : {}
  if (name==="glass") {
    // Preserve package imports at the top of the consumer's Tailwind CSS entry.
    glass.css = {'@import "tw-animate-css"': {}, '@import "shadcn/tailwind.css"': {}, ...glass.css}
  }
  const description = descriptions.get(name)
  items.push({
    name,type, ...(description?{ title:description.title, description:description.description }:{}),
    ...(files.length?{files}:{}), ...(packages.size?{dependencies:[...packages].sort()}:{}),
    ...(links.size?{registryDependencies:[...links].sort()}:{}), ...glass,
  })
}
const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "meniscus",
  homepage: "https://github.com/chi2l3s/meniscus-ui",
  items: items.sort((a,b)=>a.name.localeCompare(b.name)),
}
await writeFile("registry.json",JSON.stringify(registry,null,2)+"\n")
