import { Overlay } from './alert.js'
import { shine } from './base.js'
import { clamp, nearest, project, rubber } from './spring.js'
import { limits } from './tokens.js'

export class GlassSheet extends Overlay {
	mount() {
		this.setup(
			'sheet',
			'<button class="handle" part="handle" aria-label="Change sheet height">' +
				shine +
				'</button><header><h2 id="heading"><slot name="title">Sheet</slot></h2></header><mn-button data-result="done" size="medium" prominent>Done</mn-button><article><slot></slot></article>',
			`
    dialog[open]{align-items:end;padding:6px}
    section.glass{width:min(100%,560px);height:72dvh;padding:0 18px 18px;display:flex;flex-direction:column}
    .handle{display:grid;position:relative;place-items:center;isolation:isolate;touch-action:none;min-height:36px;border-radius:24px;cursor:grab}
    .handle:before{content:'';background:currentColor;opacity:.32;width:60px;height:4px;border-radius:2px}
    section mn-button{position:absolute;right:14px;top:36px}
    article{overflow:auto;overscroll-behavior:contain;padding:22px 4px}
    `
		)
		const handle = this.find('.handle'),
			p = this.progress
		this.on(this.shade, 'click', () => this.close())
		this.on(handle, 'click', () =>
			p.to(p.target === 0 ? limits.sheetStops[1] : 0, 'present-sheet')
		)
		this.on(handle, 'keydown', e => {
			if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
				e.preventDefault()
				p.to(e.key === 'ArrowUp' ? 0 : limits.sheetStops[1], 'settle')
			}
		})
		this.bind(handle, {
			drag: true,
			down: g => {
				g.h = this.panel.offsetHeight
				g.start = p.value
				g.stop = p.target
			},
			move: g => {
				if (!g.drag || this.closing) return
				const y = g.start + g.dy / g.h
				p.snap(y < 0 ? rubber(y, 1) : clamp(y))
			},
			up: (g, c) => {
				if (!g.drag || this.closing) return
				const v = c ? 0 : g.vy / g.h
				const stop = c
					? g.stop
					: nearest(limits.sheetStops, project(p.value, v))
				if (stop === 1) this.close('cancel', v)
				else p.release(v, stop)
			}
		})
	}
}
customElements.define('mn-sheet', GlassSheet)
