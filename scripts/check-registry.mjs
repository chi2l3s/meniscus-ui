import assert from "node:assert/strict"
import { readFile, access } from "node:fs/promises"

const read = async path => JSON.parse(await readFile(path,"utf8"))
const catalog = await read("src/catalog.json")
const registry = await read("registry.json")
const motion = await read("public/r/glass-motion.json")
for (const part of ["motion-spring","motion-tokens","glass-contact","glass-panel","glass-motion"]) {
  const file=motion.files.find(f=>f.path.endsWith("/"+part+".ts"))
  assert(file?.content, "Missing motion module "+part)
}
const ids = new Set(registry.items.map(i=>i.name))
assert.equal(ids.size,registry.items.length,"Registry names are unique")
for (const { name } of catalog) {
  const item = await read("public/r/"+name+".json")
  assert.equal(item.name,name)
  if (["button","switch","tabs","sheet","select","dialog","alert-dialog","dropdown-menu","context-menu","slider","toast"].includes(name)) {
    assert(item.registryDependencies.includes("@meniscus/glass-motion"), name+" must install motion")
  }
  assert.equal(item.type,"registry:ui")
  assert(item.files?.length && item.files.every(f=>f.content?.length),name+" exports source")
  if (!["switch","tabs","dropdown-menu"].includes(name)) {
    const paths = ["upstream","manual"].map(dir=>"src/examples/"+dir+"/"+name+"-example.tsx")
    await Promise.any(paths.map(path=>access(path)))
  }
}
for (const item of registry.items) {
  const payload = await read("public/r/"+item.name+".json")
  for (const dep of payload.registryDependencies ?? []) {
    assert(dep.startsWith("@meniscus/") && ids.has(dep.slice(10)),item.name+" resolves "+dep)
  }
}
console.log(`Verified ${catalog.length} documented components, ${ids.size} registry items, and every dependency link.`)
