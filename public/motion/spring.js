// Generated from src/lib/motion-spring.ts
import { limits, parameters } from "./tokens.js";
const active = new Set(), tasks = new Set();
let frame = 0;
function schedule() {
    if (!frame)
        frame = requestAnimationFrame(tick);
}
export function during(fn) {
    tasks.add(fn);
    schedule();
    return () => tasks.delete(fn);
}
function tick(now) {
    frame = 0;
    for (const fn of tasks)
        if (!fn(now))
            tasks.delete(fn);
    const paints = new Set();
    for (const s of active) {
        const dt = Math.max(0, now - s.time) / 1000;
        s.time = Math.max(s.time, now);
        if (!s.step(Math.min(dt, limits.frame)))
            active.delete(s);
        if (s.paint)
            paints.add(s.paint);
    }
    for (const paint of paints)
        paint(now);
    if (active.size || tasks.size)
        schedule();
}
export class Spring {
    value;
    velocity;
    target;
    duration;
    bounce;
    omega;
    damping;
    immediate = false;
    time = 0;
    origin;
    currentToken;
    element;
    paint;
    constructor(value = 0, token = "toggle", paint, element) {
        this.element = element;
        this.paint = paint;
        this.snap(value);
        this.configure(token);
    }
    configure(token) {
        Object.assign(this, parameters(token, this.element));
        // Channels driven manually by useGlassFrames already apply the site speed.
        if (this.paint && this.element) {
            const speed = parseFloat(getComputedStyle(this.element).getPropertyValue("--meniscus-motion"));
            this.immediate = speed === 0 || !!this.element.closest('[data-meniscus-motion="off"]');
            if (Number.isFinite(speed) && speed > 0)
                this.duration *= clamp(speed, 0.25, 2);
        }
        this.omega = (2 * Math.PI) / this.duration;
        this.damping = this.omega * (1 - this.bounce);
    }
    to(target, token = "toggle") {
        if (this.paint && (target !== this.target || !active.has(this))) {
            this.origin = { time: performance.now(), value: this.value };
        }
        this.target = target;
        if (this.currentToken !== token || !active.has(this))
            this.configure(token);
        this.currentToken = token;
        if (this.paint && !active.has(this) && (this.value !== target || this.velocity)) {
            this.time = performance.now();
            active.add(this);
            schedule();
        }
        return this;
    }
    release(velocity, target, token = "settle") {
        this.velocity = velocity;
        return this.to(target, token);
    }
    snap(value) {
        active.delete(this);
        this.value = this.target = value;
        this.velocity = 0;
        return this;
    }
    get moving() {
        return active.has(this);
    }
    step(dt) {
        if (this.immediate) {
            this.snap(this.target);
            return false;
        }
        const x = this.value - this.target, v = this.velocity;
        const a = this.damping, k = this.omega ** 2, delta = k - a * a;
        let c, s;
        if (Math.abs(delta) < 1e-8) {
            c = Math.exp(-a * dt);
            s = dt * c;
        }
        else if (delta > 0) {
            const w = Math.sqrt(delta), decay = Math.exp(-a * dt);
            c = decay * Math.cos(w * dt);
            s = (decay * Math.sin(w * dt)) / w;
        }
        else {
            const w = Math.sqrt(-delta), slow = Math.exp((-a + w) * dt), fast = Math.exp((-a - w) * dt);
            c = (slow + fast) / 2;
            s = (slow - fast) / (2 * w);
        }
        this.value = this.target + x * c + (v + a * x) * s;
        this.velocity = v * c - (a * v + k * x) * s;
        if (Math.abs(this.value - this.target) < limits.position && Math.abs(this.velocity) < limits.velocity) {
            this.snap(this.target);
            return false;
        }
        return true;
    }
}
export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const rubber = (x, d) => (1 - 1 / ((Math.abs(x) * limits.elasticity) / d + 1)) * d * Math.sign(x);
export const project = (x, v) => x + v * limits.projection;
export const nearest = (values, x) => values.reduce((a, b) => (Math.abs(a - x) < Math.abs(b - x) ? a : b));
export class Samples {
    points = Array(limits.capacity);
    index = 0;
    size = 0;
    add(e) {
        this.points[this.index] = [e.clientX, e.clientY, e.timeStamp];
        this.index = (this.index + 1) % limits.capacity;
        this.size = Math.min(this.size + 1, limits.capacity);
    }
    velocity() {
        if (!this.size)
            return [0, 0];
        const at = (i) => this.points[(this.index + limits.capacity - 1 - i) % limits.capacity];
        const end = at(0);
        let first = end;
        for (let i = 1; i < this.size; i++) {
            const point = at(i);
            if (end[2] - point[2] > limits.sampleMs)
                break;
            first = point;
        }
        const dt = (end[2] - first[2]) / 1000;
        return dt ? [(end[0] - first[0]) / dt, (end[1] - first[1]) / dt] : [0, 0];
    }
}
