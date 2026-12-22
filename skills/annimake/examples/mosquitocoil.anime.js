import { at, ball, box, cyl, lathe, merge, place, polar, sweep } from 'annimake/shapes'

// one arm of the coil, middle to lit end. It is pressed flat, so the round bar is squashed to half its height
const T = 3.4, N = 96, coil = Array.from({ length: N }, (_, i) => { const k = i / (N - 1); return polar(5 + k * 39, k * 360 * T, 0) }), tip = coil[N - 1]
const flat = (pts, r, o) => sweep(pts, r, { n: 10, ...o }).scale(1, 0.5, 1)
const wisp = (pts, r) => sweep(pts, (t) => 0.25 + r * Math.sin(Math.PI * Math.min(0.98, t + 0.02)), { seg: 60, n: 10 })
export default {
  name: 'mosquitocoil', title: 'Mosquito coil', ground: '#7b5cff',
  view: { yaw: -20, tilt: 40 },
  parts: [
    { id: 'dish', color: '#fff6e6', out: [0, -30, 0], geo: () => lathe([[0, 0], [40, 0], [50, 5], [53, 9], [51.6, 10], [40, 4], [0, 3]]), details: [{ color: '#e2261d', geo: () => lathe([[49, 7.4], [52, 9.4], [52, 10.1], [48.6, 8.2], [49, 7.4]]) }] },
    { id: 'stand', color: '#cfd3da', at: place(0, 3, 0), out: [0, -6, 0], geo: () => merge([at(box(22, 1.4, 4, 0.5), 0, 0.7, 0), at(box(3.4, 14, 1.4, 0.5), 0, 7, 0)]) },
    { id: 'coil', color: '#2f8f4e', at: place(0, 18, 0, { rx: 4 }), pivot: [0, 0, 0], out: [0, 26, 0], crease: false, geo: () => merge([flat(coil, 2.9, { seg: 300 }), at(cyl(6.6, 2.9, 28), 0, 0, 0)]) },
    { id: 'burnt', color: '#4a4d57', rides: 'coil', at: place(0, 18, 0, { rx: 4 }), out: [0, 26, 0], line: 0.8, geo: () => flat(coil.slice(-3), 3.05) },
    { id: 'ember', color: '#ff6a1f', glow: true, rides: 'coil', at: place(0, 18, 0, { rx: 4 }), out: [0, 26, 0], geo: () => at(ball(3.2, [1, 0.6, 1], 24), ...tip) },
    { id: 'ash', color: '#b9bcc4', at: place(tip[0] * 0.86, 4.4, tip[2] * 0.86), out: [10, -16, 26], line: 0.5, geo: () => merge([[0, 0, 1.5], [3.4, 1.6, 1.1], [-2.6, 2.4, 1.2], [1, 3.8, 0.8]].map(([x, z, r]) => at(ball(r, [1.4, 0.6, 1], 12), x, 0, z))) },
    { id: 'smoke', color: '#ffffff', floats: true, at: place(tip[0], 21, tip[2]), pivot: [0, 0, 0], out: [0, 44, 0], line: 0.35, crease: false, geo: () => merge([wisp([[0, 0, 0], [2, 9, 0], [-3, 19, 0], [4, 31, 0], [-4, 43, 0], [3, 56, 0], [9, 62, 0]], 1.1), wisp([[1, 12, 0], [6, 20, 0], [2, 30, 0], [9, 41, 0], [6, 50, 0]], 0.7)]) },
  ],
  moves: [
    { on: 'kick', part: 'coil', hit: ['coil', 'ember', 'burnt', 'stand'], kick: { rot: [0, 900, 0] }, spring: { stiffness: 60, damping: 6 } },
    { on: 'kick', part: 'dish', kick: { rot: [0, 400, 0] } },
    { on: 'idle', part: 'smoke', sway: { rot: [0, 0, 4], pos: [1, 0, 0] }, period: 3.2 },
  ],
}
