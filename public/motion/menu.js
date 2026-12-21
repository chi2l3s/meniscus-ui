import { Control, layer, shine } from './base.js'
import { clamp } from './spring.js'
import { limits, reduced } from './tokens.js'

export class GlassMenu extends Control {
	mount() {
		this.template(
			'<button class="glass trigger" part="trigger" aria-haspopup="menu" aria-expanded="false">' +
				shine +
				'<slot>Actions</slot></button><div class="glass" popover="manual" role="menu" part="menu"></div>',
			`
    .trigger{min-height:50px;padding:0 20px;touch-action:none;-webkit-touch-callout:none}
    [popover]{position:fixed;inset:auto;margin:0;border:none;color:inherit;width:min(238px,96vw);padding:10px 0;border-radius:34px;--blur:16px;max-height:90dvh;overflow:auto;box-shadow:0 8px 48px #0004,inset 0 1px 1px #fffa}
    [role=menuitem]{display:block;text-align:left;width:100%;padding:0 16px;min-height:40px;font:400 17px/20px system-ui}
    [role=menuitem][data-current]{font-weight:600;text-shadow:0 0 10px #fff7}
    [role=menuitem]:focus-visible{outline-offset:-4px}
    `
		)
		const trigger = this.find('.trigger'),
			menu = this.find('[popover]')
		this.trigger = trigger
		this.menu = menu
		this.pos = this.spring('position', limits.menu)
		this.fade = this.spring('opacity')
		this.items = (this.getAttribute('items') || 'Copy,Share,Save')
			.split(',')
			.map((label, i) => {
				const item = document.createElement('button')
				item.textContent = label.trim()
				item.setAttribute('role', 'menuitem')
				item.setAttribute('part', 'item')
				item.tabIndex = -1
				menu.append(item)
				this.on(item, 'pointermove', () => this.highlight(i))
				this.on(item, 'click', () => this.select(i))
				return item
			})
		this.current = -1
		this.itemScales = this.items.map((item, i) =>
			this.spring('item' + i, 1)
		)
		this.on(menu, 'pointerleave', () => this.highlight(-1))
		this.on(menu, 'pointerdown', e =>
			this.highlight(this.items.indexOf(e.target))
		)
		this.press(trigger, {
			drag: true,
			hold: (g, e) => this.open(e.clientX, e.clientY),
			move: (g, e) => {
				if (g.held) this.hit(e)
			},
			up: (g, c, e) => {
				if (!g.held) return
				if (c) return this.close()
				this.hit(e)
				if (this.current >= 0) this.select(this.current)
				else if (g.drag) this.close()
				else this.items[0].focus()
			}
		})
		this.on(trigger, 'contextmenu', e => {
			e.preventDefault()
			if (!this.visible) this.open(e.clientX, e.clientY, true)
		})
		this.on(trigger, 'click', () =>
			this.visible ? this.close() : this.open()
		)
		this.on(document, 'pointerdown', e => {
			if (this.visible && !e.composedPath().includes(this))
				this.close(false)
		})
		this.on(this, 'focusout', e => {
			if (
				this.visible &&
				e.relatedTarget &&
				!this.contains(e.relatedTarget)
			)
				this.close(false)
		})
		this.on(this.shadowRoot, 'keydown', e => {
			if (e.key === 'Escape') this.close()
			if (e.key === 'Tab') this.close(false)
			if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
			e.preventDefault()
			if (!this.visible) {
				this.open()
				return
			}
			const n = this.items.length
			const i =
				e.key === 'Home'
					? 0
					: e.key === 'End'
						? n - 1
						: (this.items.indexOf(this.shadowRoot.activeElement) +
								(e.key === 'ArrowDown' ? 1 : -1) +
								n) %
							n
			this.items[i].focus()
			this.highlight(i)
		})
	}
	open(x, y, focus = x == null) {
		const r = this.trigger.getBoundingClientRect(),
			m = this.menu
		x ??= r.left + r.width / 2
		y ??= r.bottom
		if (!m.matches(':popover-open')) {
			this.pos.snap(limits.menu)
			m.showPopover()
			const left = clamp(
				x - m.offsetWidth / 2,
				6,
				innerWidth - m.offsetWidth - 6
			)
			const top = clamp(
				y + m.offsetHeight + 6 > innerHeight ? y - m.offsetHeight : y,
				6,
				innerHeight - m.offsetHeight - 6
			)
			Object.assign(m.style, {
				left: left + 'px',
				top: top + 'px',
				transformOrigin: x - left + 'px ' + (y - top) + 'px'
			})
		}
		this.visible = true
		this.menu.style.pointerEvents = ''
		this.trigger.setAttribute('aria-expanded', 'true')
		this.pos.to(1, 'present-menu')
		this.fade.to(1, 'shade')
		this.paint()
		if (focus) this.items[0].focus()
	}
	hit(e) {
		this.highlight(
			this.items.findIndex(item => {
				const r = item.getBoundingClientRect()
				return (
					e.clientX >= r.left &&
					e.clientX <= r.right &&
					e.clientY > r.top &&
					e.clientY < r.bottom
				)
			})
		)
	}
	highlight(i) {
		if (i === this.current) return
		this.current = i
		this.items.forEach((item, j) =>
			item.toggleAttribute('data-current', j === i)
		)
		this.itemScales.forEach((s, j) =>
			s.to(i === j ? limits.press : 1, i === j ? 'press' : 'release')
		)
	}
	select(i) {
		if (this.visible) {
			this.close()
			this.emit('select', this.items[i].textContent)
		}
	}
	close(focus = true) {
		this.visible = false
		this.highlight(-1)
		this.menu.style.pointerEvents = 'none'
		this.trigger.setAttribute('aria-expanded', 'false')
		if (focus) this.trigger.focus()
		this.pos.to(limits.exit, 'dismiss')
		this.fade.to(0, 'fade')
	}
	render() {
		const { scale } = this.springs
		layer(this.trigger, 'scale(' + scale.value + ')', scale.moving)
		layer(
			this.menu,
			reduced() ? 'none' : 'scale(' + this.pos.value + ')',
			this.pos.moving || this.fade.moving,
			this.fade.value
		)
		this.items.forEach((el, i) =>
			layer(
				el,
				'scale(' + this.itemScales[i].value + ')',
				this.itemScales[i].moving
			)
		)
		if (
			!this.visible &&
			!this.pos.moving &&
			this.menu.matches(':popover-open')
		)
			this.menu.hidePopover()
	}
}
customElements.define('mn-menu', GlassMenu)
