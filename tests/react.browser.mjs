import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"

const catalog = JSON.parse(await readFile("src/catalog.json", "utf8"))
const engines = await import(process.env.PLAYWRIGHT_MODULE || "playwright-core")
const base = process.env.SITE_URL || "http://127.0.0.1:4173/"
for (const name of (process.env.BROWSERS || "chromium").split(" ")) {
  const browser = await engines[name].launch(
    name === "chromium" && process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {}
  )
  const page = await browser.newPage({ viewport: { width: 1250, height: 950 }, hasTouch: true })
  page.setDefaultTimeout(6500)
  const errors = []
  page.on("pageerror", e => errors.push(e.message))
  let current = ""
  try {
    await page.goto(base + "#components/button")
    const stage = page.locator(".component-stage")
    const slot = key => stage.locator('[data-slot="' + key + '"]').first()
    const load = async key => {
      current = key
      await page.evaluate(key => (location.hash = "components/" + key), key)
      await page.waitForFunction(
        title => {
          const root = document.querySelector(".component-stage")
          return (
            document.querySelector("main h1")?.textContent === title &&
            root?.children.length &&
            !root.innerText.includes("Loading example")
          )
        },
        catalog.find(i => i.name === key).title
      )
      assert.doesNotMatch(await stage.innerText(), /preview could not load/i, key)
      assert.deepEqual(errors, [], key)
    }
    const drag = async (target, x, y) => {
      await target.scrollIntoViewIfNeeded()
      const r = await target.boundingBox()
      await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2)
      await page.mouse.down()
      await page.mouse.move(r.x + r.width / 2 + x, r.y + r.height / 2 + y, { steps: 10 })
      await page.mouse.up()
    }
    if (name === "chromium" && !process.env.SKIP_CATALOG) {
      for (const { name: key } of catalog) await load(key)
      console.log(catalog.length, "previews mounted")
    }
    await load("button")
    const btn = slot("button")
    await btn.hover()
    await page.mouse.down()
    await page.waitForFunction(
      () =>
        parseFloat(getComputedStyle(document.querySelector(".component-stage [data-slot=button]")).scale) <
        0.99
    )
    await page.mouse.move(0, 0)
    await page.mouse.up()
    await page.locator("[data-meniscus-contact]").first().waitFor({ state: "detached" })
    await load("checkbox")
    const check = slot("checkbox")
    await check.click()
    await page.waitForFunction(() => +document.querySelector("[data-mark=check]").style.opacity > 0.95)
    await load("switch")
    const toggle = slot("switch")
    const checked = await toggle.getAttribute("aria-checked")
    await drag(toggle, checked === "true" ? -19 : 19, 0)
    assert.notEqual(await toggle.getAttribute("aria-checked"), checked)
    await load("slider")
    const thumb = slot("slider-thumb")
    const value = await thumb.getAttribute("aria-valuenow")
    await drag(thumb, 44, 0)
    assert.notEqual(await thumb.getAttribute("aria-valuenow"), value)
    await load("tabs")
    const journal = stage.getByRole("tab", { name: "Journal" })
    await journal.click()
    assert.equal(await journal.getAttribute("aria-selected"), "true")
    await load("accordion")
    await slot("accordion-trigger").click()
    await slot("accordion-trigger").click()
    await page
      .locator("[data-mn-panel=fold][data-state=closed]:not([hidden])")
      .first()
      .waitFor({ state: "hidden" })
    for (const key of [
      "alert-dialog",
      "dialog",
      "sheet",
      "popover",
      "context-menu",
      "select",
      "dropdown-menu",
      "combobox"
    ]) {
      await load(key)
      const trigger =
        key === "sheet"
          ? stage.getByRole("button", { name: "bottom", exact: true })
          : key === "combobox"
            ? slot("input-group-button")
            : slot(key + "-trigger")
      await trigger.click({ button: key === "context-menu" ? "right" : "left", delay: key === "dropdown-menu" ? 180 : 0 })
      const panel = page.locator('[data-slot="' + key + '-content"]:visible').first()
      await panel.waitFor()
      if (key === "dropdown-menu") assert.equal(await panel.getAttribute("data-state"), "open")
      else assert.ok(await panel.getAttribute("data-mn-panel"))
      if (key === "sheet") {
        await page.waitForFunction(
          () => document.querySelector("[data-mn-panel=sheet]")?.style.willChange === ""
        )
        await drag(
          panel.locator("[data-mn-handle]"),
          0,
          Math.round((await panel.boundingBox()).height * 0.88)
        )
      } else await page.keyboard.press("Escape")
      await panel.waitFor({ state: "hidden" })
      await page.waitForFunction(() => document.body.style.pointerEvents !== "none")
    }
    await load("toast")
    const island = page.locator("[data-slot=toast-island]").first()
    for (const size of ["Small", "Large", "Medium"]) {
      await stage.getByRole("button", { name: size, exact: true }).click()
      await island.locator("[data-island-size=" + size.toLowerCase() + "]").waitFor()
    }
    await page.waitForFunction(
      () => document.querySelector("[data-slot=toast-island]").style.willChange === ""
    )
    assert.ok((await island.boundingBox()).width > 48)
    assert.deepEqual(errors, [])
    console.log(name, "React interactions passed")
  } catch (error) {
    console.error(name, current, error.message, errors)
    process.exitCode = 1
  } finally {
    await browser.close()
  }
}
