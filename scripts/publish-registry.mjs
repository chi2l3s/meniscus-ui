import { readFile, writeFile } from "node:fs/promises"
import assert from "node:assert/strict"
import ts from "typescript"

const read = async path => JSON.parse(await readFile(path, "utf8"))
const catalog = await read("src/catalog.json")
const registry = await read("dist/r/registry.json")
const origin = new URL(process.env.VITE_REGISTRY_ORIGIN || "https://meniscus-ui.vercel.app").origin
const url = name => origin + "/r/" + name + ".json"
const ids = new Set(registry.items.map(item => item.name))

// A direct URL install has no @meniscus alias in the consuming project.
function resolveLinks(item) {
  if (!item.registryDependencies) return
  item.registryDependencies = item.registryDependencies.map(link => {
    const name = link.replace(/^@meniscus\//, "")
    assert(ids.has(name), "Unknown dependency " + link)
    return url(name)
  })
}

registry.homepage = origin
const entries = await Promise.all(registry.items.map(async item => {
  resolveLinks(item)
  const path = "dist/r/" + item.name + ".json"
  const payload = await read(path)
  resolveLinks(payload)
  await writeFile(path, JSON.stringify(payload, null, 2) + "\n")
  const files = payload.files?.map(file => {
    const source = ts.createSourceFile(file.path, file.content, ts.ScriptTarget.Latest)
    const names = new Set()
    for (const statement of source.statements) {
      if (ts.isExportDeclaration(statement) && statement.exportClause && ts.isNamedExports(statement.exportClause)) {
        for (const element of statement.exportClause.elements) names.add(element.name.text)
      } else if (statement.modifiers?.some(mod => mod.kind === ts.SyntaxKind.ExportKeyword)) {
        if (statement.name) names.add(statement.name.text)
        if (ts.isVariableStatement(statement)) {
          for (const declaration of statement.declarationList.declarations) names.add(declaration.name.getText(source))
        }
      }
    }
    return { path: file.path, exports: [...names] }
  })
  return [item.name, files]
}))
const files = new Map(entries)
const components = catalog.map(item => ({
  ...item, registry: url(item.name), demo: origin + "/#components/" + item.name,
  install: "npx shadcn@latest add " + url(item.name), files: files.get(item.name),
}))
const guide = `# Meniscus UI

React 19, TypeScript, Tailwind CSS 4 and shadcn. Run commands in the target application.

- [Installation](${origin}/#installation)
- [Component index with exports and install commands](${origin}/components.json)
- [Complete shadcn registry](${origin}/r/registry.json)
- [Agent instructions](${origin}/AGENTS.md)

Read components.json in the target app to find its aliases and CSS entry. If absent, initialize shadcn with npx shadcn@latest init first. Check for local edits before replacing a component. Install only the requested components using their direct URLs. Dependencies and shared glass styles resolve automatically.

## Components

${components.map(item => "- [" + item.title + "](" + item.registry + "): " + item.description).join("\n")}
`
const manifest = JSON.stringify(registry, null, 2) + "\n"
await Promise.all([
  writeFile("dist/r/registry.json", manifest),
  writeFile("dist/registry.json", manifest),
  writeFile("dist/components.json", JSON.stringify(components, null, 2) + "\n"),
  writeFile("dist/llms.txt", guide),
])
