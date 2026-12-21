import assert from 'node:assert/strict'

const engines = await import(process.env.PLAYWRIGHT_MODULE || 'playwright-core')
const base = process.env.MOTION_URL || 'http://127.0.0.1:4173/motion/index.html'
for (const name of (process.env.BROWSERS || 'chromium firefox webkit').split(
	' '
)) {
	const options =
		name === 'chromium' && process.env.CHROME_CHANNEL
			? { channel: process.env.CHROME_CHANNEL }
			: name === 'firefox' && process.env.FIREFOX_PATH
				? { executablePath: process.env.FIREFOX_PATH }
				: {}
	const browser = await engines[name].launch(options)
	try {
		const page = await browser.newPage({
			hasTouch: true,
			viewport: { width: 390, height: 844 }
		})
		page.setDefaultTimeout(12000)
		const errors = []
		page.on(
			'pageerror',
			e => errors.push(String(e)) && console.error(e.message)
		)
		const host = page.locator('#stage>*')
		const get = fn => host.evaluate(fn)
		const wait = fn => page.waitForFunction(fn)
		const load = async key => {
			await page.goto(base + '?demo=' + key + '#' + key)
			await host.waitFor()
			assert.equal(
				await page.evaluate(
					() => document.documentElement.scrollWidth <= innerWidth
				),
				true
			)
			console.log(name, key)
		}
		const mouse = page.mouse
		const down = async node => {
			const r = await node.boundingBox()
			const x = r.x + r.width / 2,
				y = r.y + r.height / 2
			await mouse.move(x, y)
			await mouse.down()
			return { x, y }
		}
		await load('button')
		const btn = host.locator('button')
		const csv = await page.evaluate(async () => {
			const { simulate } = await import('./measure.js')
			return simulate('press')
				.map(row => row.join(','))
				.join('\n')
		})
		await page.locator('#csv').setInputFiles({
			name: 'synthetic.csv',
			mimeType: 'text/csv',
			buffer: Buffer.from(csv)
		})
		await wait(() =>
			document.querySelector('#result').textContent.includes('within 15%')
		)
		assert.equal(
			(await page.locator('#result').textContent()).match(/within 15%/g)
				.length,
			3
		)
		const pt = await down(btn)
		assert.ok(await get(n => n.scale.value < 1))
		await mouse.move(1, 1)
		await mouse.up()
		assert.ok(
			!(await page.locator('#hint').textContent()).includes('Activated')
		)
		await down(btn)
		await mouse.move(1, 1)
		await mouse.move(pt.x, pt.y)
		await mouse.up()
		assert.match(await page.locator('#hint').textContent(), /Activated 1/)
		await down(btn)
		await get(n =>
			n.button.dispatchEvent(
				new PointerEvent('pointercancel', { pointerId: 1 })
			)
		)
		await mouse.up()
		assert.match(await page.locator('#hint').textContent(), /Activated 1/)
		await page.addStyleTag({
			content:
				'#stage{background:repeating-linear-gradient(90deg,black 0 8px,white 8px 16px)} mn-button{--glass-clarity:.2;--blur:0px}'
		})
		await wait(
			() =>
				!Object.values(
					document.querySelector('mn-button').springs
				).some(s => s.moving)
		)
		const first = await btn.screenshot()
		const filter = await btn.evaluate(
			n => getComputedStyle(n).backdropFilter
		)
		await btn.evaluate(n => n.style.removeProperty('--rim'))
		const changed = !first.equals(await btn.screenshot())
		console.log('backdrop', filter, changed)
		assert.equal(changed, name === 'chromium')
		await btn.tap()
		await wait(() => document.querySelector('#hint').textContent.includes('Activated 2'))
		assert.match(await page.locator('#hint').textContent(), /Activated 2/)
		await load('switch')
		await host.click()
		await wait(() => document.querySelector('mn-switch').pos.value > 0.15)
		assert.ok(
			await get(n => {
				const { value, velocity } = n.pos
				n.checked = false
				return (
					velocity !== 0 &&
					value === n.pos.value &&
					velocity === n.pos.velocity &&
					n.pos.target === 0
				)
			})
		)
		await wait(() => !document.querySelector('mn-switch').pos.moving)
		const sw = await down(host)
		await mouse.move(sw.x + 18, sw.y, { steps: 5 })
		await mouse.up()
		assert.equal(await get(n => n.checked), true)
		await host.locator('button').press('Space')
		assert.equal(await get(n => n.checked), false)
		await load('alert')
		await host.click()
		await mouse.click(10, 10)
		assert.equal(await get(n => n.dialog.open), true)
		await page.keyboard.press('Tab')
		assert.ok(await get(n => n.dialog.contains(n.shadowRoot.activeElement)))
		await page.keyboard.press('Escape')
		await wait(() => !document.querySelector('mn-alert').dialog.open)
		await host.click()
		await host.locator('[data-result=confirm] button').click()
		await wait(() => !document.querySelector('mn-alert').dialog.open)
		assert.match(await page.locator('#hint').textContent(), /confirm/)
		await load('sheet')
		await host.click()
		await wait(() => !document.querySelector('mn-sheet').progress.moving)
		const handle = host.locator('.handle')
		const h = await down(handle)
		await mouse.move(h.x, h.y - 100, { steps: 4 })
		assert.ok(
			await get(
				n =>
					n.progress.value < 0 &&
					n.progress.value > -100 / n.panel.offsetHeight
			)
		)
		await mouse.move(h.x, h.y + 500, { steps: 8 })
		await mouse.up()
		await wait(() => !document.querySelector('mn-sheet').dialog.open)
		await load('menu')
		await down(host)
		await wait(
			() =>
				document.querySelector('mn-menu').visible &&
				!document.querySelector('mn-menu').pos.moving
		)
		const item = await host.locator('[role=menuitem]').nth(1).boundingBox()
		await mouse.move(item.x + 20, item.y + 20, { steps: 5 })
		await mouse.up()
		assert.match(await page.locator('#hint').textContent(), /Share/)
		await load('slider')
		const thumb = await down(host.locator('.knob'))
		await mouse.move(thumb.x + 55, thumb.y, { steps: 6 })
		await mouse.up()
		assert.ok(await get(n => n.value > 50))
		await host.locator('[role=slider]').press('End')
		assert.equal(await get(n => n.value), 100)
		await load('segments')
		const seg = await down(host.locator('button').first())
		await mouse.move(seg.x + 180, seg.y, { steps: 6 })
		await mouse.up()
		assert.equal(await get(n => n.selected), 2)
		await page.keyboard.press('ArrowLeft')
		assert.equal(await get(n => n.selected), 1)
		await page.emulateMedia({ reducedMotion: 'reduce' })
		await load('alert')
		await host.click()
		assert.ok(
			await get(
				n =>
					n.panel.style.transform === 'none' &&
					n.progress.bounce === 0
			)
		)
		assert.deepEqual(errors, [])
		console.log(name, 'passed')
	} catch (e) {
		console.error(name, e.stack)
		process.exitCode = 1
	} finally {
		await browser.close()
	}
}
