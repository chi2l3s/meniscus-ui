import { Spring } from './spring.js'
import { limits } from './tokens.js'

export function metrics(data) {
	const t = data.find(([t, v]) => v >= 0.9)?.[0]
	let sign = -1,
		crossings = 0
	for (const [, v] of data)
		if ((v - 1) * sign < -limits.position) {
			sign = -sign
			crossings++
		}
	const settled = data.findLastIndex(([, v]) => Math.abs(1 - v) > 0.02)
	return [
		t,
		data.reduce((peak, [, v]) => Math.max(peak, 100 * (v - 1)), 0),
		Math.ceil(crossings / 2),
		data[settled + 1]?.[0]
	]
}
export function simulate(token, element) {
	const s = new Spring(0, token, undefined, element).to(1, token)
	const points = [[0, 0]]
	for (let i = 1; i < 2000; i++) {
		const moving = s.step(limits.firstStep)
		points.push([i * 1000 * limits.firstStep, s.value])
		if (!moving) break
	}
	return points
}
