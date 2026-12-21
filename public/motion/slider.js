import { Control, layer, shine } from './base.js'
import { clamp } from './spring.js'
import { bounded, expand, knobCSS, moveKnob } from './switch.js'

export class GlassSlider extends Control {
	static observedAttributes = ['value', 'label']
	get value() {
		return clamp(Number(this.getAttribute('value')) || 0, 0, 100)
	}
	set value(v) {
		this.setAttribute('value', clamp(v, 0, 100))
	}
	attributeChangedCallback() {
		if (!this.track) return
		this.track.setAttribute(
			'aria-label',
			this.getAttribute('label') || 'Value'
		)
		this.track.setAttribute('aria-valuenow', this.value)
		if (!this.dragging) this.pos.to(this.value / 100, 'thumb')
	}
	mount() {
		this.template(
			'<div class="track" tabindex="0" role="slider" part="track" aria-valuemin="0" aria-valuemax="100"><span class="rail"><i class="fill"></i></span><span class="glass knob" part="thumb">' +
				shine +
				'</span></div>',
			knobCSS +
				`
    :host{width:300px}
    .track{width:100%;height:44px;background:none}
    .rail{position:absolute;inset:19px 0;background:#3c3c434d;border-radius:99px}
    .fill{background:#007aff;transform-origin:left}
    .knob{top:10px;left:0}
    `
		)
		this.track = this.find('.track')
		this.pos = this.spring('position', this.value / 100)
		this.size = this.spring('size')
		this.attributeChangedCallback()
		this.width = () =>
			Math.max(1, this.track.clientWidth - this.find('.knob').offsetWidth)
		this.travel = this.width()
		const observer = new ResizeObserver(() => {
			this.travel = this.width()
			this.paint()
		})
		observer.observe(this.track)
		this.signal.addEventListener('abort', () => observer.disconnect())
		const move = g => {
			this.pos.snap(bounded(g.start + g.dx, this.travel) / this.travel)
			this.value = Math.round(clamp(this.pos.value) * 100)
			this.emit('input', this.value)
		}
		this.bind(this.track, {
			drag: true,
			down: g => {
				this.dragging = true
				g.before = this.value
				const x = g.x - g.rect.left - this.find('.knob').offsetWidth / 2
				g.start =
					Math.abs(x - this.pos.value * this.travel) <=
					this.find('.knob').offsetWidth / 2
						? this.pos.value * this.travel
						: clamp(x, 0, this.travel)
				expand(this.size, true)
				move(g)
			},
			move,
			up: (g, c) => {
				expand(this.size, false)
				if (c) {
					this.value = g.before
					this.emit('input', this.value)
				} else move(g)
				this.dragging = false
				this.pos.release(c ? 0 : g.vx / this.travel, this.value / 100)
				if (!c && this.value !== g.before)
					this.emit('change', this.value)
			}
		})
		this.on(this.track, 'keydown', e => {
			const v = this.value
			const next = {
				Home: 0,
				End: 100,
				ArrowRight: v + 1,
				ArrowUp: v + 1,
				ArrowDown: v - 1,
				ArrowLeft: v - 1,
				PageUp: v + 10,
				PageDown: v - 10
			}
			if (!Object.hasOwn(next, e.key)) return
			e.preventDefault()
			this.value = next[e.key]
			this.emit('input', this.value)
			this.emit('change', this.value)
		})
	}
	render() {
		layer(
			this.find('.fill'),
			'scaleX(' + clamp(this.pos.value) + ')',
			this.pos.moving
		)
		moveKnob(
			this.find('.knob'),
			bounded(this.pos.value, 1) * this.travel,
			this.size,
			this.pos.moving
		)
	}
}
customElements.define('mn-slider', GlassSlider)
