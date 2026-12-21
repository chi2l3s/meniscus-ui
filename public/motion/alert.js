import { Control, layer } from './base.js'
import './button.js'
import { limits, reduced } from './tokens.js'

export class Overlay extends Control {
	setup(kind, content, style = '') {
		this.closing = false
		this.kind = kind
		this.template(
			'<mn-button part="trigger"><slot name="trigger">Open</slot></mn-button><dialog aria-labelledby="heading" role="' +
				(kind === 'alert' ? 'alertdialog' : 'dialog') +
				'"><div class="shade"></div><section part="panel" class="glass">' +
				content +
				'</section></dialog>',
			`
    dialog{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:none;color:inherit;background:none;overflow:hidden}
    dialog[open]{display:grid;place-items:center}
    dialog::backdrop{background:transparent}
    .shade{position:absolute;inset:0;background:#0005}
    section.glass{--blur:16px;border-radius:34px;width:min(300px,96%);padding:14px;text-align:center;box-shadow:0 8px 48px #0004,inset 0 1px 1px #fffa,inset 0 -1px 1px #fff4}
    h2,p{font:400 17px/22px -apple-system,system-ui,sans-serif;letter-spacing:-.43px;margin:0}
    h2{font-weight:600}
    header{padding:8px;display:grid;gap:10px}
    footer{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
    footer mn-button{--button-height:48px}
    mn-button::part(button){backdrop-filter:none;-webkit-backdrop-filter:none}
    ` + style
		)
		this.dialog = this.find('dialog')
		this.panel = this.find('section')
		this.shade = this.find('.shade')
		this.progress = this.spring(
			'position',
			kind === 'sheet' ? 1 : limits.alert
		)
		this.fade = this.spring('opacity')
		this.dim = this.spring('shade')
		this.on(this.find('mn-button'), 'click', () => this.open())
		this.on(this.dialog, 'cancel', e => {
			e.preventDefault()
			this.close()
		})
		this.on(this.dialog, 'keydown', e => {
			if (e.key !== 'Tab') return
			const actions = [
				...this.dialog.querySelectorAll('mn-button,button')
			]
			const index = actions.indexOf(this.shadowRoot.activeElement)
			e.preventDefault()
			const next =
				actions[
					(index + (e.shiftKey ? -1 : 1) + actions.length) %
						actions.length
				]
			;(next.button || next).focus()
		})
		for (const action of this.dialog.querySelectorAll('[data-result]'))
			this.on(action, 'click', () => this.close(action.dataset.result))
	}
	open() {
		if (!this.dialog.open) {
			this.progress.snap(this.kind === 'sheet' ? 1 : limits.alert)
			this.dialog.showModal()
			this.find('dialog mn-button').button.focus()
		}
		this.closing = false
		this.progress.to(this.kind === 'sheet' ? 0 : 1, 'present-' + this.kind)
		this.fade.to(1, 'shade')
		this.dim.to(1, 'fade')
		this.paint()
	}
	close(result = 'cancel', velocity) {
		if (!this.dialog.open || this.closing) return
		this.closing = true
		const target = this.kind === 'sheet' ? 1 : limits.exit
		if (velocity == null) this.progress.to(target, 'dismiss')
		else this.progress.release(velocity, target)
		this.dim.to(0, 'fade')
		this.fade.to(0, 'fade')
		this.emit('result', result)
		this.paint()
	}
	render() {
		const p = this.progress,
			f = this.fade
		const sheet = this.kind === 'sheet'
		const transform = sheet
			? 'translateY(' + 100 * p.value + '%)'
			: 'scale(' + p.value + ')'
		layer(
			this.panel,
			reduced() ? 'none' : transform,
			p.moving || f.moving,
			sheet && !reduced() ? 1 : f.value
		)
		layer(
			this.shade,
			'',
			this.dim.moving || p.moving,
			this.dim.value * (sheet && !reduced() ? 1 - p.value : 1)
		)
		if (this.closing && !p.moving && !f.moving && this.dialog.open)
			this.dialog.close()
	}
}
export class GlassAlert extends Overlay {
	mount() {
		this.setup(
			'alert',
			'<header><h2 id="heading"><slot name="title">Confirm</slot></h2><p id="description"><slot></slot></p></header><footer><mn-button data-result="cancel"><slot name="cancel">Cancel</slot></mn-button><mn-button data-result="confirm" prominent><slot name="confirm">OK</slot></mn-button></footer>'
		)
		this.dialog.setAttribute('aria-describedby', 'description')
	}
}
customElements.define('mn-alert', GlassAlert)
