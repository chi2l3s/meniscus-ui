import { Control, layer, shine } from './base.js'

export class GlassButton extends Control {
	static observedAttributes = ['disabled']
	attributeChangedCallback() {
		if (this.button) this.button.disabled = this.hasAttribute('disabled')
	}
	mount() {
		this.template(
			'<button part="button" class="glass" type="button">' +
				shine +
				'<slot></slot></button>',
			`
    button{min-height:var(--button-height,50px);padding:0 20px;line-height:18px;width:100%}
    :host([prominent]) button{background:#005fc5;color:white}
    :host([size=medium]) button{min-height:34px;padding:0 12px;font-size:15px}
    :host([size=small]) button{min-height:28px;padding:0 10px;font-size:15px}`
		)
		this.button = this.find('button')
		this.scale = this.press(this.button)
		this.attributeChangedCallback()
	}
	render() {
		layer(
			this.button,
			'scale(' + this.springs.scale.value + ')',
			this.springs.scale.moving
		)
	}
}
customElements.define('mn-button', GlassButton)
