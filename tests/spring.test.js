import assert from 'node:assert/strict'
import test from 'node:test'

import { metrics, simulate } from '../public/motion/measure.js'
import { rubber, Spring } from '../public/motion/spring.js'
import { Samples } from '../public/motion/touch.js'

for (const bounce of [-0.4, 0, 0.4])
	test('oscillator ' + bounce, () => {
		const token = { duration: 0.4, bounce }
		const a = new Spring().release(2, 1, token),
			b = new Spring().release(2, 1, token)
		let x = 0,
			v = 2
		for (let i = 0; i < 24; i++) {
			a.step(1 / 60)
			b.step(1 / 120)
			b.step(1 / 120)
			for (let n = 0; n < 2000; n++) {
				v += ((1 - x) * a.omega ** 2 - 2 * a.damping * v) / 120000
				x += v / 120000
			}
			assert.ok(Math.abs(a.value - x) < 0.0002)
			assert.ok(Math.abs(a.value - b.value) < 1e-10)
			assert.ok(Math.abs(a.velocity - b.velocity) < 1e-9)
		}
		for (let i = 0; i < 240; i++) a.step(1 / 60)
		assert.equal(a.value, 1)
		assert.equal(a.velocity, 0)
		assert.equal(a.step(0.01), false)
	})
test('retarget preserves state', () => {
	const s = new Spring().to(1)
	s.step(0.08)
	const before = [s.value, s.velocity]
	s.to(0, 'dismiss')
	assert.deepEqual([s.value, s.velocity], before)
	assert.ok(rubber(80, 100) > 0 && rubber(80, 100) < 80)
})

test('velocity uses the recent window after buffer wrap and decays at rest', () => {
	const samples = new Samples()
	for (let n = 0; n < 150; n++)
		samples.add({ clientX: n, clientY: -2 * n, timeStamp: n * 5 })
	assert.deepEqual(samples.velocity(), [200, -400])
	samples.add({ clientX: 149, clientY: -298, timeStamp: 900 })
	assert.deepEqual(samples.velocity(), [0, 0])
})
test('unit step response and damping', () => {
	const [time, overshoot, count] = metrics(simulate('release'))
	assert.ok(time > 165 && time < 175)
	assert.ok(Math.abs(overshoot - 9.48) < 0.02)
	assert.equal(count, 1)
	assert.equal(metrics(simulate('dismiss'))[1], 0)
})
