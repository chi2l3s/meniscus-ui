import { during } from './spring.js'
import { limits } from './tokens.js'

import { Samples } from './spring.js'
export { Samples }

export function touch(node, handlers, signal) {
	let g,
		stop,
		blocked = false
	const on = (type, fn) => node.addEventListener(type, fn, { signal })
	function update(e) {
		const r = g.rect
		g.dx = e.clientX - g.x
		g.dy = e.clientY - g.y
		g.inside =
			e.clientX >= r.left &&
			e.clientX <= r.right &&
			e.clientY >= r.top &&
			e.clientY <= r.bottom
		g.drag ||= Math.hypot(g.dx, g.dy) > limits.slop
		if (g.drag) stop?.()
		for (const point of e.getCoalescedEvents?.() ?? []) g.samples.add(point)
		g.samples.add(e)
		;[g.vx, g.vy] = g.samples.velocity()
	}
	on('pointerdown', e => {
		if (g || !e.isPrimary || e.button !== 0 || node.disabled) return
		blocked = false
		node.setPointerCapture(e.pointerId)
		g = {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			rect: node.getBoundingClientRect(),
			samples: new Samples()
		}
		update(e)
		handlers.down?.(g, e)
		if (handlers.hold) {
			const start = performance.now()
			stop = during(now => {
				if (now - start < limits.hold * 1000) return true
				g.held = true
				handlers.hold(g, e)
				return false
			})
		}
	})
	on('pointermove', e => {
		if (e.pointerId !== g?.id) return
		update(e)
		handlers.move?.(g, e)
	})
	function end(e) {
		if (!g || e.pointerId !== g.id) return
		stop?.()
		const cancelled = e.type !== 'pointerup'
		if (!cancelled) update(e)
		const last = g
		g = null
		blocked =
			cancelled ||
			!last.inside ||
			last.held ||
			!!(last.drag && handlers.drag)
		handlers.up?.(last, cancelled, e)
	}
	for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
		on(name, end)
	signal.addEventListener(
		'abort',
		() => {
			stop?.()
			g = null
		},
		{ once: true }
	)
	node.addEventListener(
		'click',
		e => {
			if (blocked && e.detail) {
				e.stopImmediatePropagation()
				e.preventDefault()
			}
			blocked = false
		},
		{ capture: true, signal }
	)
}
