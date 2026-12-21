// Static displacement texture in local coordinates. Regenerate only on resize.
function texture(w, h, r, depth) {
	const canvas = document.createElement('canvas')
	const d = Math.min(devicePixelRatio, 3, 512 / Math.max(w, h))
	const width = (canvas.width = Math.ceil(w * d)),
		height = (canvas.height = Math.ceil(h * d))
	const ctx = canvas.getContext('2d')
	const pixels = ctx.createImageData(width, height)
	for (let y = 0; y < height; y++)
		for (let x = 0; x < width; x++) {
			const u = ((x + 0.5) / width - 0.5) * w,
				v = ((y + 0.5) / height - 0.5) * h
			const a = Math.abs(u) - w / 2 + r,
				b = Math.abs(v) - h / 2 + r
			const nx = Math.max(a, 0),
				ny = Math.max(b, 0),
				length = Math.hypot(nx, ny)
			const inset = r - length - Math.min(Math.max(a, b), 0)
			const t = Math.max(0, 1 - Math.max(0, inset) / depth)
			const bend = 0.48 * t * t * (2 - t)
			const i = 4 * (y * width + x)
			pixels.data[i] =
				255 *
				(0.5 - Math.sign(u) * bend * (length ? nx / length : +(a > b)))
			pixels.data[i + 1] =
				255 *
				(0.5 - Math.sign(v) * bend * (length ? ny / length : +(a <= b)))
			pixels.data[i + 3] = 255
		}
	ctx.putImageData(pixels, 0, 0)
	return canvas.toDataURL()
}
let id = 0
export function optics(host) {
	if (
		!/Chrom(e|ium)\//.test(navigator.userAgent) ||
		!CSS.supports('backdrop-filter', 'url(#glass)')
	)
		return
	const root = host.shadowRoot
	for (const node of root.querySelectorAll('.glass')) {
		if (host.hasAttribute('prominent') || host.closest('dialog')) continue
		const name = 'mn-rim-' + ++id
		const svg = document.createElementNS(
			'http://www.w3.org/2000/svg',
			'svg'
		)
		svg.style.cssText =
			'position:absolute;width:0;height:0;pointer-events:none'
		svg.setAttribute('aria-hidden', 'true')
		svg.innerHTML =
			'<filter id="' +
			name +
			'" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage preserveAspectRatio="none" result="rim"/><feDisplacementMap in="SourceGraphic" in2="rim" xChannelSelector="R" yChannelSelector="G"/></filter>'
		root.append(svg)
		const observer = new ResizeObserver(() => {
			const w = node.offsetWidth,
				h = node.offsetHeight
			if (!w || !h) return
			const r = Math.min(
				w / 2,
				h / 2,
				parseFloat(getComputedStyle(node).borderRadius)
			)
			const depth = Math.min(30, w / 2, h / 2)
			const image = svg.querySelector('feImage')
			image.setAttribute('width', w)
			image.setAttribute('height', h)
			image.setAttribute('href', texture(w, h, r, depth))
			svg.querySelector('feDisplacementMap').setAttribute(
				'scale',
				depth * 0.7
			)
			node.style.setProperty('--rim', 'url("#' + name + '")')
		})
		observer.observe(node)
		host.signal.addEventListener('abort', () => observer.disconnect())
	}
}
