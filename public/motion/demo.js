import { metrics, simulate } from './measure.js'
import './index.js'
import { limits } from './tokens.js'

const demos = {
	button: [
		'Button',
		'Press and slide outside. Return before lifting to activate.',
		'<mn-button>Continue</mn-button>',
		'press release light',
		'scale'
	],
	switch: [
		'Switch',
		'Tap or drag the thumb. Try releasing midway with different speeds.',
		'<mn-switch label="Notifications"></mn-switch>',
		'toggle thumb',
		'position'
	],
	alert: [
		'Alert',
		'Choose an action or press Escape to cancel.',
		'<mn-alert><span slot="trigger">Show alert</span><span slot="title">Save changes?</span>You can edit this draft later.<span slot="confirm">Save</span></mn-alert>',
		'present-alert dismiss fade shade',
		'position'
	],
	sheet: [
		'Sheet',
		'Drag the handle or use the arrow keys to change height.',
		'<mn-sheet><span slot="trigger">Open sheet</span><span slot="title">Library</span>Pull down to collapse or dismiss.</mn-sheet>',
		'present-sheet settle dismiss',
		'position'
	],
	menu: [
		'Context menu',
		'Hold and slide to an action, or click to open.',
		'<mn-menu>Actions</mn-menu>',
		'present-menu dismiss press release',
		'position'
	],
	slider: [
		'Slider',
		'Drag the thumb or use the arrow keys to adjust volume.',
		'<mn-slider label="Volume" value="35"></mn-slider>',
		'thumb settle',
		'size'
	],
	segments: [
		'Segmented control',
		'Tap an option or slide between intervals.',
		'<mn-segments label="Period"></mn-segments>',
		'toggle press release',
		'position'
	]
}
const $ = s => document.querySelector(s)
const key = Object.hasOwn(demos, location.hash.slice(1))
	? location.hash.slice(1)
	: 'button'
const [title, hint, markup, tokens, main] = demos[key]
window.onhashchange = () => location.reload()
for (const [id, [label]] of Object.entries(demos))
	$('nav').insertAdjacentHTML(
		'beforeend',
		'<a href="#' +
			id +
			'" ' +
			(id === key ? 'aria-current="page"' : '') +
			'>' +
			label +
			'</a>'
	)
$('h1').textContent = title
$('#hint').textContent = hint
$('#stage').innerHTML = markup
const component = $('#stage').firstElementChild
component.setAttribute('trace', '')
$('#clarity').oninput = e =>
	document.body.style.setProperty('--glass-clarity', e.target.value)
$('#clarity').dispatchEvent(new Event('input'))
function action(label, fn) {
	const b = document.createElement('button')
	b.textContent = label
	b.onclick = fn
	$('#controls').append(b)
}
if (key === 'button') {
	let count = 0
	component.addEventListener(
		'click',
		() => ($('#hint').textContent = 'Activated ' + ++count + (count === 1 ? ' time' : ' times'))
	)
	action('Press', () =>
		component.button.dispatchEvent(
			new KeyboardEvent('keydown', { key: ' ' })
		)
	)
	action('Release', () =>
		component.button.dispatchEvent(new KeyboardEvent('keyup', { key: ' ' }))
	)
}
if (key === 'switch')
	for (const v of [false, true])
		action(v ? 'On' : 'Off', () => (component.checked = v))
if (key === 'slider')
	for (const v of [0, 50, 100]) action(v + '%', () => (component.value = v))
if (key === 'segments')
	component.items.forEach((item, i) =>
		action(item.textContent, () => component.commit(i))
	)
if (component.open) {
	action('Open', () => component.open())
	action('Close', () => component.close())
	component.addEventListener(
		key === 'menu' ? 'select' : 'result',
		e => ($('#hint').textContent = 'Last action — ' + e.detail)
	)
}
const token = $('#token')
for (const name of tokens.split(' ')) token.add(new Option(name, name))
let reference = [],
	points = [],
	source = '',
	start,
	last
function normalize(data) {
	const base = data[0][1],
		span = data.at(-1)[1] - base
	if (!span) throw Error('Missing range')
	return data.map(([t, v]) => [t - data[0][0], (v - base) / span])
}

function graph() {
	const canvas = $('canvas'),
		w = canvas.clientWidth,
		h = 184,
		d = devicePixelRatio
	if (
		canvas.width !== Math.floor(w * d) ||
		canvas.height !== Math.floor(h * d)
	) {
		canvas.width = w * d
		canvas.height = h * d
	}
	const ctx = canvas.getContext('2d')
	ctx.setTransform(d, 0, 0, d, 0, 0)
	ctx.clearRect(0, 0, w, h)
	const maxT = Math.max(
		300,
		points.at(-1)?.[0] || 0,
		reference.at(-1)?.[0] || 0
	)
	const X = t => 30 + ((w - 90) * t) / maxT,
		Y = v => 154 - 112 * v
	ctx.font = '12px system-ui'
	ctx.fillStyle = '#526177'
	for (const n of [0, 0.5, 1]) {
		ctx.fillText(n, 0, Y(n) + 4)
		ctx.fillRect(30, Y(n), w - 40, 0.5)
	}
	ctx.fillText('0 ms', 30, 179)
	ctx.fillText(Math.round(maxT) + ' ms', w - 59, 179)
	for (const line of [reference, points]) {
		ctx.beginPath()
		ctx.setLineDash(line === reference ? [5, 4] : [])
		ctx.strokeStyle = line === reference ? '#ae5313' : '#0066ed'
		ctx.lineWidth = 2
		for (const [t, v] of line) ctx.lineTo(X(t), Y(v))
		ctx.stroke()
	}
	const [t, o, c, settle] = metrics(points)
	$('output').textContent =
		'90% in ' +
		(t == null ? '—' : Math.round(t) + ' ms') +
		'     Overshoot ' +
		o.toFixed(2) +
		'%     Oscillations ' +
		c +
		'     Settled within 2% in ' +
		(settle == null ? '—' : Math.round(settle) + ' ms')
	$('#source').textContent = source
	if (reference.length) {
		const m = metrics(reference)
		$('#result').textContent = ['90%', 'Overshoot', 'Oscillations']
			.map((label, i) => {
				const v = [t, o, c][i],
					diff = Math.abs(v - m[i])
				return (
					label +
					' ' +
					(m[i]?.toFixed(2) ?? '—') +
					' ' +
					(diff <= Math.abs(m[i]) * limits.tolerance
						? 'within 15%'
						: 'outside 15%')
				)
			})
			.join('   ')
	}
}
function replay() {
	points = simulate(token.value, component)
	start = null
	source =
		'Modelled unit step for ' +
		token.value +
		' at 240 Hz. Touch the component for a live trace.'
	graph()
}
token.onchange = $('#run').onclick = replay
$('#csv').onchange = async e => {
	try {
		const rows = (await e.target.files[0].text())
			.trim()
			.split(/\r?\n/)
			.map(x => x.split(',').map(Number))
			.filter(x => x.length === 2 && x.every(Number.isFinite))
		if (
			rows.length > 50000 ||
			rows.length < 3 ||
			rows.some(([t], i) => i && t <= rows[i - 1][0])
		)
			throw Error()
		reference = normalize(rows)
		graph()
	} catch {
		reference = []
		graph()
		$('#result').textContent =
			'Use two numeric columns with increasing timestamps.'
	}
}
component.addEventListener('motion-frame', e => {
	if (e.target !== component) return
	const property =
		key === 'slider' && e.detail.position.moving && !e.detail.size.moving
			? 'position'
			: main
	const s = e.detail[property],
		now = performance.now()
	if (!s) return
	if (!s.moving && start && last !== s.target) start = null
	if (s.target !== last || !start || start.now !== s.origin?.time) {
		if (!s.moving || s.target === s.value) return
		last = s.target
		start = { now: s.origin.time, v: s.origin.value }
		points = [[0, 0]]
		if (last === start.v) {
			start = null
			return
		}
	}
	if (points.length < 1200)
		points.push([now - start.now, (s.value - start.v) / (last - start.v)])
	source =
		'Live ' +
		property +
		' normalized from the start of the latest movement.'
	graph()
	if (!s.moving) start = null
})
window.addEventListener('resize', graph)
replay()
