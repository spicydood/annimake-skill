import { at, ball, both, cone, loft, merge, place, sweep } from 'annimake/shapes'

const GINGER = '#f7912f', DEEP = '#d95f16', CREAM = '#fff1d6', PINK = '#ff8f94'
const HR = [28, 23, 23] // the head's half-width, half-height, half-depth
// a point on an ellipsoid: a degrees round from the front, e degrees up
const on = ([x, y, z], a, e, k = 1) => { const r = Math.PI / 180; return [x * k * Math.sin(a * r) * Math.cos(e * r), y * k * Math.sin(e * r), z * k * Math.cos(a * r) * Math.cos(e * r)] }
const taper = (r) => (t) => r * Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, t))) ** 0.6
const stripe = (R, a0, e0, a1, e1, r) => sweep(Array.from({ length: 7 }, (_, i) => on(R.map((v) => v - r + 0.8), a0 + (a1 - a0) * i / 6, e0 + (e1 - e0) * i / 6)), taper(r), { n: 10 })
// the tail: one curve, cut into ginger and a cream tip
const TAIL = [[4, 7, -26], [40, 0, -44], [62, 14, -26], [46, 40, -20], [26, 62, -22], [54, 92, -20]]
const tailAt = (t) => { let p = TAIL; while (p.length > 1) p = p.slice(1).map((q, i) => q.map((v, k) => p[i][k] + (v - p[i][k]) * t)); return p[0] }
const cut = (a, b, n = 14) => Array.from({ length: n }, (_, i) => tailAt(a + (b - a) * i / (n - 1)))
const tr = (t) => 6.4 - 1.2 * t
const band = (a, b) => sweep(cut(a, b, 5), tr((a + b) / 2) + 0.35)
// every head part is built round the head's centre and turns about the neck, so they tilt as one
const HEAD = { at: place(0, 68, 6), pivot: [0, -18, 0] }
const HEADS = ['head', 'ears', 'eyes', 'muzzle', 'nose'], ALL = [...HEADS, 'body', 'haunchL', 'haunchR', 'bib', 'legs', 'paws', 'tail', 'tip']

export default {
  name: 'cat', title: 'Sitting cat', look: 'pop', ground: '#25b5a6',
  view: { yaw: -26, tilt: 12 },
  parts: [
    { id: 'body', color: GINGER, out: [0, 0, 0],
      geo: () => loft([[0, 48, 50, 2.3, 0, -6], [6, 55, 57, 2.2, 0, -6], [20, 52, 50, 2.1, 0, -6], [36, 41, 39, 2, 0, -3], [50, 32, 31, 2, 0, 0], [60, 24, 24, 2, 0, 1]]),
      details: [{ color: DEEP, geo: () => merge([[47, 33.4, 32.2, -0.8], [37, 40.2, 38.2, -2.8], [27, 47.2, 44.8, -4.6]].flatMap(([y, w, d, z]) => [1, -1].map((s) => at(sweep(Array.from({ length: 9 }, (_, i) => { const a = 74 + i * 9.5, [x, , q] = on([w / 2 - 1.3, 1, d / 2 - 1.3], a, 0); return [x * s, (i - 4) * 0.5, q] }), taper(2.1), { n: 10 }), 0, y, z)))) }] },
    ...[['haunchL', -1], ['haunchR', 1]].map(([id, s]) => ({ id, color: GINGER, out: [s * 50, -24, s * -22], at: place(s * 20, 15, 1), geo: () => ball(1, [12, 16, 20]),
      details: [{ color: DEEP, geo: () => merge([30, 8, -14].map((e) => stripe([12, 16, 20], s * 100, e, s * 150, e + 8, 1.9))) }] })),
    { id: 'bib', color: CREAM, at: place(0, 35, 11), out: [-34, 4, 50], geo: () => ball(1, [13, 22, 9.5]) },
    { id: 'legs', color: GINGER, out: [0, -40, 30], geo: () => both(sweep([[6, 47, 2], [9, 36, 9], [10, 24, 15], [9.5, 12, 20], [9.5, 5, 21]], [5, 6.8])) },
    { id: 'paws', color: CREAM, out: [0, -62, 40], geo: () => both(merge([at(ball(1, [8, 5.4, 9.5]), 9.5, 5, 25), at(ball(1, [8, 5, 10]), 25, 4.8, 20)])),
      extra: () => both(merge([[9.5, 5, 25, 9.5], [25, 4.8, 20, 10]].flatMap(([x, y, z, d]) => [-2.7, 2.7].map((o) => sweep([[x + o, y + 2.6, z + d * 0.8], [x + o, y + 0.4, z + d * 0.95], [x + o, y - 2, z + d * 0.87]], 0.5, { n: 6 }))))) },
    { id: 'tail', color: GINGER, pivot: TAIL[0], out: [50, 0, -20], geo: () => sweep(cut(0, 0.86, 20), [6.4, 5.4]),
      details: [{ color: DEEP, geo: () => merge([band(0.42, 0.47), band(0.55, 0.6), band(0.68, 0.73)]) }] },
    { id: 'tip', color: CREAM, pivot: TAIL[0], out: [60, 26, -20], geo: () => merge([sweep(cut(0.84, 1), 5.7), at(ball(5.7), ...tailAt(1))]) },
    { id: 'head', color: GINGER, ...HEAD, out: [0, 40, 0], geo: () => ball(1, HR),
      details: [{ color: DEEP, geo: () => merge([stripe(HR, 0, 32, 0, 72, 2.3), stripe(HR, 14, 36, 24, 66, 1.9), stripe(HR, -14, 36, -24, 66, 1.9), ...[1, -1].flatMap((s) => [stripe(HR, s * 62, 4, s * 96, 12, 1.8), stripe(HR, s * 60, -12, s * 94, -10, 1.8)])]) }] },
    { id: 'ears', color: DEEP, ...HEAD, out: [0, 66, 0], geo: () => both(at(cone(11.5, 25).scale(1, 1, 0.55), 17.5, 23, 0, { rz: -20, ry: 8 })),
      details: [{ color: PINK, geo: () => both(at(cone(7.2, 17).scale(1, 1, 0.5), 17.4, 21.6, 3.6, { rz: -20, ry: 8, rx: -4 })) }] },
    { id: 'eyes', color: '#c9ec5a', ...HEAD, out: [-34, 44, 40], geo: () => both(at(ball(1, [6.2, 7, 3]), 11.5, 1.5, 19.6, { ry: 24 })),
      details: [{ geo: () => both(at(ball(1, [3.2, 5.6, 1.6]), 12, 1.5, 21.6, { ry: 24 })) }, { color: '#ffffff', geo: () => merge([-1, 1].map((s) => at(ball(1, [1.4, 1.7, 0.6]), s * 12.2 + 1.2, 4, 23.2, { ry: s * 24 }))) }] },
    { id: 'muzzle', color: CREAM, ...HEAD, out: [-34, 34, 60], geo: () => merge([both(at(ball(1, [7.4, 5.8, 6]), 5.2, -9, 19)), at(ball(1, [5, 4, 5]), 0, -14, 17)]),
      extra: () => both(merge([[-7, 3], [-9.5, -1], [-12, -5]].map(([y, e]) => sweep([[9, y, 22.5], [22, y + e * 0.7, 23], [37, y + e * 1.3 - 1, 18]], [0.7, 0.3], { n: 6 })))) },
    { id: 'nose', color: PINK, ...HEAD, out: [-34, 58, 78], geo: () => at(ball(1, [3.6, 2.5, 2.4]), 0, -4.6, 24.4) },
  ],
  moves: [
    { on: 'toggle', part: HEADS, hit: ALL, to: { rot: [4, 0, 20] }, spring: { stiffness: 170, damping: 13 } },
    { on: 'idle', part: ['tail', 'tip'], sway: { rot: [0, 9, 5] }, period: 2.8 },
  ],
}
