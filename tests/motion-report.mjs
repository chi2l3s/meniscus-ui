import { writeFileSync } from 'node:fs'

import { metrics, simulate } from '../public/motion/measure.js'

const rows = [
	['Button', 'press', 'release'],
	['Switch', 'toggle', 'thumb'],
	['Alert', 'present-alert', 'dismiss'],
	['Sheet', 'present-sheet', 'settle'],
	['Context menu', 'present-menu', 'dismiss'],
	['Slider', 'thumb', 'settle'],
	['Segmented control', 'toggle', 'release']
]
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1140" viewBox="0 0 1000 1140">
<rect width="100%" height="100%" rx="24" fill="#f3f6fb"/>
<style>text{font:15px system-ui,sans-serif;fill:#213047} .title{font-weight:bold;font-size:22px}.name{font-weight:600;font-size:17px}</style>
<text x="32" y="42" class="title">Meniscus spring response</text>
<text x="32" y="72">Model at 240 Hz with zero initial velocity. Normalized target 1. No iPhone recording supplied.</text>
<text x="32" y="108">Control</text><text x="248" y="108">0 ms</text><text x="467" y="108">800 ms</text>
<text x="550" y="108">Spring</text><text x="730" y="108">T90</text><text x="802" y="108">Overshoot</text><text x="906" y="108">Cycles</text>`
for (const [i, [name, ...tokens]] of rows.entries()) {
	svg +=
		'<g transform="translate(0 ' +
		(120 + i * 144) +
		')"><rect x="16" width="968" height="136" rx="18" fill="white"/><text x="32" y="74" class="name">' +
		name +
		'</text><path d="M248 28h264M248 112h264" stroke="#cfdaea"/>'
	tokens.forEach((token, j) => {
		const points = simulate(token)
		const [time, overshoot, count] = metrics(points)
		const color = j ? '#ac5000' : '#0066df'
		const path = points
			.filter(([t]) => t <= 800)
			.map(
				([t, v]) =>
					(248 + t * 0.33).toFixed(1) +
					',' +
					(112 - 84 * v).toFixed(2)
			)
			.join(' ')
		svg +=
			'<polyline stroke="' +
			color +
			'" stroke-width="2" fill="none" points="' +
			path +
			'"/><g transform="translate(0 ' +
			(53 + j * 40) +
			')"><text x="550" style="fill:' +
			color +
			'">' +
			token +
			'</text><text x="730">' +
			Math.round(time) +
			' ms</text><text x="802">' +
			overshoot.toFixed(2) +
			'%</text><text x="920">' +
			count +
			'</text></g>'
		console.log(name, token, Math.round(time), overshoot.toFixed(2), count)
	})
	svg += '</g>'
}
writeFileSync(
	new URL('../public/motion/curves.svg', import.meta.url),
	svg + '</svg>'
)
