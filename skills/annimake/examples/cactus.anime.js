import { around, at, ball, capsule, cone, lathe, merge, place, polar, sweep, tube } from 'annimake/shapes'

const ribs = (r, h, n = 10) => merge([at(capsule(r * 0.93, h), 0, h / 2, 0), around(at(capsule(r * 0.24, h * 0.86), 0, h / 2, 0), n, r * 0.86)])
const spines = (r, y0, y1) => merge(Array.from({ length: 30 }, (_, i) => { const a = i * 36 + 18, y = y0 + ((y1 - y0) * (i % 3)) / 2 + (Math.floor(i / 10) * 5); return at(cone(0.7, 5, 6), ...polar(r + 1.6, a, y), { ry: a, rx: 90 }) }))
export default {
  name: 'cactus', title: 'Cactus', ground: '#ffb38a',
  view: { yaw: -20, tilt: 16 },
  parts: [
    { id: 'pot', color: '#e2502d', out: [0, -26, 0], geo: () => lathe([[0, 0], [19, 0], [25, 26], [28, 26], [28, 34], [23, 34], [22, 30], [0, 30]]), details: [{ color: '#fffdf4', geo: () => lathe([[22.9, 13], [24.2, 18.5], [24, 18.5], [22.6, 13], [22.9, 13]]) }] },
    { id: 'soil', color: '#5b3a2a', at: place(0, 29, 0), out: [0, -8, 0], geo: () => lathe([[0, 0], [22, 0], [21, 2.4], [0, 4]]) },
    { id: 'trunk', color: '#2fae66', at: place(0, 31, 0), pivot: [0, 0, 0], out: [0, 14, 0], geo: () => ribs(14, 66) },
    { id: 'spines', color: '#fffdf4', at: place(0, 31, 0), pivot: [0, 0, 0], out: [0, 14, 0], crease: false, geo: () => spines(13, 14, 42) },
    { id: 'armL', color: '#2fae66', at: place(-12, 56, 0), pivot: [0, 0, 0], out: [-26, 10, 0], geo: () => merge([sweep([[0, 0, 0], [-10, 0, 0], [-16, 5, 0], [-17, 16, 0], [-17, 25, 0]], 5.6), at(ball(5.6), -17, 25, 0)]) },
    { id: 'armR', color: '#2fae66', at: place(12, 66, 0), pivot: [0, 0, 0], out: [26, 14, 0], geo: () => merge([sweep([[0, 0, 0], [9, 0, 0], [14, 4, 0], [15, 13, 0], [15, 18, 0]], 5), at(ball(5), 15, 18, 0)]) },
    { id: 'flower', color: '#ff5fa2', at: place(0, 97, 0), pivot: [0, -66, 0], out: [0, 40, 0], geo: () => merge([...Array.from({ length: 7 }, (_, i) => at(ball(4.6, [0.8, 0.5, 1.5], 20), ...polar(5.6, i * 51.4, 1), { ry: i * 51.4, rx: -28 }))]) },
    { id: 'stamen', color: '#ffd21f', at: place(0, 99, 0), pivot: [0, -68, 0], out: [0, 54, 0], geo: () => ball(3.6) },
  ],
  moves: [
    { on: 'idle', part: ['armL'], sway: { rot: [0, 0, 5] }, period: 2.4 },
    { on: 'idle', part: ['armR'], sway: { rot: [0, 0, -5] }, period: 2.4, phase: 0.2 },
    { on: 'kick', part: ['trunk', 'spines', 'flower', 'stamen'], kick: { rot: [0, 0, 150] } },
    { on: 'kick', part: ['armL', 'armR'], hit: ['trunk', 'armL', 'armR', 'flower'], kick: { rot: [0, 0, 460] } },
    { on: 'kick', part: null, hit: ['pot', 'soil'], kick: { pos: [0, 170, 0] } },
  ],
}
