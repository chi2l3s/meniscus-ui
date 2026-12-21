import { optics } from './optics.js'
import { clamp, Spring } from './spring.js'
import { limits } from './tokens.js'
import { touch } from './touch.js'

const css = `
:host{display:inline-block;font:500 17px/22px -apple-system,"SF Pro",system-ui,sans-serif;color:var(--glass-ink,#101828);vertical-align:middle}
:host([hidden]),[hidden]{display:none!important}
*{box-sizing:border-box}
button,[role=slider],.handle{touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;cursor:pointer}
button{color:inherit;font:inherit;border:none;background:none;padding:0}
button slot,button ::slotted(*){pointer-events:none}
button:disabled{opacity:.45;cursor:default}
:focus-visible{outline:2px solid #165cbf;outline-offset:3px}
.glass{position:relative;isolation:isolate;border-radius:999px;background:rgb(var(--glass-rgb,255 255 255)/var(--glass-clarity,.72));-webkit-backdrop-filter:blur(var(--blur,6px)) saturate(1.35);backdrop-filter:var(--rim,) blur(var(--blur,6px)) saturate(1.35);box-shadow:0 0 0 .5px #1112,inset 0 1px 1px #fff9,inset 0 -1px 1px #fff4,0 8px 15px #10192f13}
.light{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;z-index:-1}
.flare{position:absolute;inset:-50%;background:radial-gradient(closest-side,white,transparent);transform:translate(var(--glow-x,0),var(--glow-y,0));opacity:calc(var(--glow-a,0) * var(--glass-clarity,.72))}
.edge{position:absolute;inset:-55%;background:conic-gradient(transparent,white,transparent 50%);opacity:var(--glow-a,0)}
.light:has(.edge){padding:1px;mask:linear-gradient(white 0 0) content-box,linear-gradient(white 0 0);mask-composite:exclude}
@media(hover:hover){button:hover:not(:disabled){color:var(--glass-hover,#003878)}}
@media(prefers-color-scheme:dark){:host{--glass-ink:#fff;--glass-rgb:18 20 26;--glass-hover:#a9d8ff}}
@media(prefers-reduced-transparency:reduce){.glass{background:rgb(var(--glass-rgb,255 255 255));-webkit-backdrop-filter:none;backdrop-filter:none}}
`
export const shine =
	'<span aria-hidden="true" class="light"><i class="flare"></i></span><span aria-hidden="true" class="light"><i class="edge"></i></span>'
export function layer(el, transform, active, opacity) {
	el.style.transform = transform
	if (opacity != null) el.style.opacity = clamp(opacity)
	el.style.willChange = active ? 'transform, opacity' : ''
}
export class Control extends HTMLElement {
	constructor() {
		super()
		this.attachShadow({ mode: 'open' })
		this.paint = this.paint.bind(this)
	}
	connectedCallback() {
		this.abort = new AbortController()
		this.signal = this.abort.signal
		this.springs = {}
		this.lit = null
		this.mount()
		optics(this)
		this.paint()
	}
	disconnectedCallback() {
		this.abort.abort()
		for (const s of Object.values(this.springs)) s.snap(s.target)
	}
	template(html, style = '') {
		this.shadowRoot.innerHTML = '<style>' + css + style + '</style>' + html
	}
	find(selector) {
		return this.shadowRoot.querySelector(selector)
	}
	on(el, type, fn) {
		el.addEventListener(type, fn, { signal: this.signal })
	}
	spring(name, value = 0) {
		return (this.springs[name] = new Spring(
			value,
			'toggle',
			this.paint,
			this
		))
	}
	emit(type, detail) {
		this.dispatchEvent(
			new CustomEvent(type, { detail, bubbles: true, composed: true })
		)
	}
	paint() {
		this.render()
		if (this.lit) {
			const { x, y, alpha, angle } = this.springs
			const style = this.lit.style
			style.setProperty('--glow-x', x.value + '%')
			style.setProperty('--glow-y', y.value + '%')
			style.setProperty('--glow-a', alpha.value)
			this.edge.style.transform = 'rotate(' + angle.value + 'rad)'
		}
		if (this.hasAttribute('trace')) this.emit('motion-frame', this.springs)
	}
	bind(node, handlers = {}) {
		this.lit = node
		this.edge = node.querySelector('.edge')
		const x = this.spring('x'),
			y = this.spring('y'),
			alpha = this.spring('alpha'),
			angle = this.spring('angle')
		function light(g) {
			x.to(
				50 * ((g.x + g.dx - g.rect.left) / g.rect.width - 0.5),
				'light'
			)
			y.to(
				50 * ((g.y + g.dy - g.rect.top) / g.rect.height - 0.5),
				'light'
			)
			if (g.vx || g.vy) {
				const delta = Math.atan2(g.vy, g.vx) - angle.value
				angle.to(
					angle.value + Math.atan2(Math.sin(delta), Math.cos(delta)),
					'light'
				)
			}
		}
		touch(
			node,
			{
				...handlers,
				down: (g, e) => {
					light(g)
					alpha.to(1, 'press').step(limits.firstStep)
					handlers.down?.(g, e)
					if (!this.springs.scale) this.paint()
				},
				move: (g, e) => {
					light(g)
					handlers.move?.(g, e)
					this.paint()
				},
				up: (g, c, e) => {
					alpha.to(0, 'release')
					handlers.up?.(g, c, e)
					if (!this.springs.scale) this.paint()
				}
			},
			this.signal
		)
	}
	press(node, extra = {}) {
		const size = this.spring('scale', 1)
		const set = down => {
			size.to(down ? limits.press : 1, down ? 'press' : 'release')
			if (down) size.step(limits.firstStep)
			this.springs.alpha.to(+down, down ? 'press' : 'release')
			node.toggleAttribute('data-pressed', down)
			this.paint()
		}
		this.bind(node, {
			...extra,
			down: () => set(true),
			move: (g, e) => {
				if (g.inside !== node.hasAttribute('data-pressed'))
					set(g.inside)
				extra.move?.(g, e)
			},
			up: (g, c, e) => {
				set(false)
				extra.up?.(g, c, e)
			}
		})
		this.on(node, 'keydown', e => {
			if (!e.repeat && [' ', 'Enter'].includes(e.key)) set(true)
		})
		this.on(node, 'keyup', e => {
			if ([' ', 'Enter'].includes(e.key)) set(false)
		})
		this.on(node, 'blur', () => set(false))
		return size
	}
}
