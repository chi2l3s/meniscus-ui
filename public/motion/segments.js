import { Control, layer, shine } from './base.js'
import { clamp } from './spring.js'
import { limits, reduced } from './tokens.js'

export class GlassSegments extends Control {
	static observedAttributes = ['selected']
	get selected() {
		return clamp(
			Math.round(Number(this.getAttribute('selected')) || 0),
			0,
			this.items.length - 1
		)
	}
	set selected(index) {
		this.setAttribute('selected', index)
	}
	attributeChangedCallback() {
		if (!this.items) return
		this.items.forEach((item, i) => {
			item.tabIndex = i === this.selected ? 0 : -1
			item.setAttribute('aria-checked', this.selected === i)
		})
		this.pos.to(this.selected)
	}
	mount() {
		this.template(
			'<div role="radiogroup" part="group" class="glass"><span class="pill" part="thumb">' +
				shine +
				'</span></div>',
			`
    :host{width:300px}
    .glass{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;padding:2px;gap:4px;height:32px;touch-action:none;user-select:none;-webkit-user-select:none}
    button{font:500 13.333px/18px system-ui;touch-action:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border-radius:99px}
    .pill{position:absolute;left:2px;top:2px;height:28px;border-radius:99px;background:rgb(var(--glass-rgb,255 255 255)/var(--glass-clarity,.82));box-shadow:0 2px 6px #0002,inset 0 1px 1px #fff9;z-index:-1}
    `
		)
		const group = this.find('.glass')
		group.setAttribute('aria-label', this.getAttribute('label') || 'View')
		this.items = (this.getAttribute('items') || 'Day,Week,Month')
			.split(',')
			.map((label, i) => {
				const item = document.createElement('button')
				item.textContent = label.trim()
				item.setAttribute('role', 'radio')
				item.setAttribute('part', 'option')
				group.append(item)
				this.on(item, 'click', e => {
					if (!e.detail) this.commit(i)
				})
				this.on(item, 'keydown', e => {
					const n = this.items.length
					const next = {
						Home: 0,
						End: n - 1,
						ArrowLeft: (i + n - 1) % n,
						ArrowRight: (i + 1) % n,
						ArrowUp: (i + n - 1) % n,
						ArrowDown: (i + 1) % n
					}
					if (Object.hasOwn(next, e.key)) {
						e.preventDefault()
						this.commit(next[e.key])
					}
				})
				return item
			})
		const n = this.items.length
		this.find('.pill').style.width = 'calc(' + 100 / n + '% - 4px)'
		this.pos = this.spring('position', this.selected)
		this.size = this.spring('size', 1)
		this.attributeChangedCallback()
		const index = g =>
			clamp(
				Math.floor((n * (g.x + g.dx - g.rect.left)) / g.rect.width),
				0,
				n - 1
			)
		this.bind(group, {
			drag: true,
			down: g => {
				this.size.to(limits.press, 'press').step(limits.firstStep)
				this.pos.to(index(g))
			},
			move: g => this.pos.to(g.inside ? index(g) : this.selected),
			up: (g, c) => {
				this.size.to(1, 'release')
				if (c || !g.inside) this.pos.to(this.selected)
				else this.commit(index(g))
			}
		})
	}
	commit(i) {
		const changed = i !== this.selected
		this.selected = i
		this.items[i].focus({ preventScroll: true })
		if (changed) this.emit('change', i)
	}
	render() {
		const p = this.pos
		const stretch = reduced()
			? 0
			: limits.stretch * clamp(Math.abs(p.velocity) / p.omega)
		layer(
			this.find('.pill'),
			'translateX(calc(' +
				100 * p.value +
				'% + ' +
				4 * p.value +
				'px)) scale(' +
				(this.size.value + stretch) +
				',' +
				this.size.value +
				')',
			p.moving || this.size.moving
		)
	}
}
customElements.define('mn-segments', GlassSegments)
