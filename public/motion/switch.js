import { Control, layer, shine } from './base.js'
import { clamp, project, rubber } from './spring.js'
import { limits } from './tokens.js'

export const knobCSS = `
.track{position:relative;display:block;touch-action:none;background:#3c3c434d;border-radius:99px;width:64px;height:28px;isolation:isolate}
.fill{position:absolute;inset:0;background:#34c759;border-radius:inherit}
.knob{position:absolute;top:2px;left:2px;width:38px;height:24px;border-radius:99px;background:rgb(255 255 255 / var(--glass-clarity,.85));box-shadow:0 6px 13px #0002,0 .5px 4px #0002,inset 0 1px 1px white;pointer-events:none}
`
export function expand(s, down) {
	s.to(+down, 'thumb')
	if (down) s.step(limits.firstStep)
}
export function moveKnob(node, x, size, moving) {
	layer(
		node,
		'translateX(' +
			x +
			'px) scale(' +
			(1 + size.value * (limits.thumbW - 1)) +
			',' +
			(1 + size.value * (limits.thumbH - 1)) +
			')',
		moving || size.moving
	)
}
export function bounded(x, max) {
	return clamp(x, 0, max) + rubber(x - clamp(x, 0, max), max)
}

export class GlassSwitch extends Control {
	static observedAttributes = ['checked', 'disabled', 'label']
	get checked() {
		return this.hasAttribute('checked')
	}
	set checked(v) {
		this.toggleAttribute('checked', !!v)
	}
	attributeChangedCallback() {
		if (!this.track) return
		this.track.disabled = this.hasAttribute('disabled')
		this.track.setAttribute(
			'aria-label',
			this.getAttribute('label') || 'Switch'
		)
		this.track.setAttribute('aria-checked', this.checked)
		this.pos.to(+this.checked)
	}
	mount() {
		this.template(
			'<button type="button" class="track" part="track" role="switch"><span class="fill"></span><span class="knob glass" part="thumb">' +
				shine +
				'</span></button>',
			knobCSS
		)
		this.track = this.find('.track')
		this.pos = this.spring('position', +this.checked)
		this.size = this.spring('size')
		this.attributeChangedCallback()
		this.bind(this.track, {
			drag: true,
			down: g => {
				g.start = this.pos.value
				expand(this.size, true)
			},
			move: g => {
				if (g.drag)
					this.pos.snap(
						bounded(g.start * limits.travel + g.dx, limits.travel) /
							limits.travel
					)
			},
			up: (g, c) => {
				expand(this.size, false)
				if (c || this.track.disabled) this.pos.to(+this.checked)
				else if (g.drag) {
					const v = g.vx / limits.travel
					this.commit(project(this.pos.value, v) >= 0.5)
					this.pos.release(v, +this.checked, 'toggle')
				}
			}
		})
		this.on(this.track, 'click', () => this.commit(!this.checked))
	}
	commit(value) {
		if (value === this.checked) return
		this.checked = value
		this.emit('change', value)
	}
	render() {
		layer(this.find('.fill'), '', this.pos.moving, this.pos.value)
		moveKnob(
			this.find('.knob'),
			bounded(this.pos.value, 1) * limits.travel,
			this.size,
			this.pos.moving
		)
	}
}
customElements.define('mn-switch', GlassSwitch)
