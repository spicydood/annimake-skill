import { around, at, ball, cyl, extrude, lathe, merge, place } from 'annimake/shapes'

const spool = () => merge([cyl(7, 2.4, 32), at(cyl(7, 2.4, 32), 0, 15, 0), at(cyl(3, 15, 24), 0, 7.5, 0)])
const thread = () => at(lathe([[2.6, 0], [5.6, 0], [6, 2], [5.6, 4], [6, 6], [5.6, 8], [6, 10], [5.4, 12], [2.6, 12], [2.6, 0]], 36), 0, 1.4, 0)
const S = [[-17, 13, -13, -12], [-1, 14, -20, 6], [15, 13, -12, 12]]
// buttons: a turned disc with a rim, and four ink dots for the holes
const disc = (r) => lathe([[0, 0], [r, 0], [r, 2], [r - 1, 2.6], [r - 2, 1.8], [0, 1.8]], 32)
const dots = (r) => merge([[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => at(cyl(r * 0.15, 0.4, 12), a * r * 0.24, 2, b * r * 0.24)))
const A = [[7.4, 6, 12, 22, 12, 4], [6, 22, 12, 12, 8, -10], [5.6, 26, 13, -2, 4, -22]], B = [[6, 18, 14.6, 23, 24, -8], [5.4, 33, 13, 7, 6, -24]]
const lay = (list, g) => merge(list.map(([r, x, y, z, rx, rz]) => at(g(r), x, y, z, { rx, rz })))
// a flat ribbon: a path seen from the side, given a thickness, then a width
const PATH = [[24, 14], [31, 21], [38, 27.6], [45, 29], [49.4, 25], [50.6, 15], [51.6, 6], [55, 2], [61, 1.2], [70, 1.2], [80, 1.2]]
const side = (t) => PATH.map(([z, y], i) => { const [a, b] = [PATH[Math.max(0, i - 1)], PATH[Math.min(PATH.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(z - ((b[1] - a[1]) / l) * t), y + ((b[0] - a[0]) / l) * t] })
export default {
  name: 'cookietin', title: 'Cookie tin', ground: '#ffd21f',
  view: { yaw: -20, tilt: 38 },
  parts: [
    { id: 'tin', color: '#2350c8', out: [0, -26, 0], geo: () => lathe([[0, 0], [43, 0], [45, 2], [45, 23], [46.4, 24.6], [45, 26], [42.6, 25], [42.6, 9], [0, 9]]),
      details: [{ color: '#ffe7b0', geo: () => lathe([[45, 7.6], [45.5, 7.8], [45.5, 17.8], [45, 18], [45, 7.6]]) }, { color: '#e2261d', geo: () => around(at(ball(2.5, [1, 1, 0.3], 18), 0, 0, 0), 20, 45.6, 12.8) }] },
    // the lid stands behind with its outside showing: the biscuits are only ever a picture
    { id: 'lid', color: '#2350c8', at: place(10, 46, -66, { rx: 74, ry: -8 }), out: [10, 40, -34], geo: () => lathe([[0, 9], [44, 9], [46.6, 6.6], [46.6, 0], [44.4, 0], [44.4, 5], [0, 5]]),
      details: [{ color: '#ffe7b0', geo: () => at(cyl(38, 0.6, 60), 0, 9.4, 0) }, { color: '#e2261d', geo: () => at(lathe([[39.4, 0], [41, 0], [41, 0.7], [39.4, 0.7], [39.4, 0]]), 0, 9.1, 0) }, { color: '#d98f3f', geo: () => merge([[-15, -9, 11], [14, -13, 11.4], [1, 14, 12.4]].map(([x, z, r]) => at(cyl(r, 0.8, 34), x, 9.9, z))) }, { color: '#8a4a1c', geo: () => merge([[-15, -9, 4.6], [14, -13, 4.8], [1, 14, 5.4]].map(([x, z, r]) => at(lathe([[r, 0], [r + 1.8, 0], [r + 1.8, 0.8], [r, 0.8], [r, 0]], 30), x, 10.2, z))) }] },
    { id: 'spools', color: '#e9c68f', out: [-10, 40, 0], geo: () => merge(S.map(([x, y, z, r]) => at(spool(), x, y, z, { rz: r }))) },
    ...['#e2261d', '#19b36b', '#ff7ab2'].map((color, i) => ({ id: 'thread' + 'ABC'[i], color, at: place(S[i][0], S[i][1], S[i][2], { rz: S[i][3] }), out: [-10, 40, 0], geo: thread })),
    { id: 'cushion', color: '#ff4b2b', at: place(-20, 17, 13), out: [-34, 34, 20], geo: () => lathe([[0, -8], [9, -7], [14.6, 0], [13, 7], [5, 9.6], [0, 8]]), details: [{ color: '#1c7a3e', geo: () => at(extrude([0, 1, 2, 3, 4].flatMap((k) => { const a = (k * 72 * Math.PI) / 180, b = ((k * 72 + 36) * Math.PI) / 180; return [[8 * Math.cos(a), 8 * Math.sin(a)], [2.6 * Math.cos(b), 2.6 * Math.sin(b)]] }), 1.2, 0.2), 0, 9.6, 0, { rx: -90 }) }] },
    { id: 'pins', color: '#f4f4f1', at: place(-20, 17, 13), out: [-34, 60, 20], line: 0.6, geo: () => merge([[-6, 4, -20], [5, 6, 16], [8, 0, 30], [-1, 8, 4]].flatMap(([x, z, t]) => [at(cyl(0.6, 12, 8), x, 11, z, { rz: -t }), at(ball(2, [1, 1, 1], 16), x + Math.sin((t * Math.PI) / 180) * 6.6, 17.2, z)])) },
    { id: 'buttons', color: '#8fd3ff', out: [30, 26, 24], geo: () => lay(A, disc), extra: () => lay(A, dots) },
    { id: 'buttons2', color: '#ff9ac2', out: [40, 14, 30], geo: () => lay(B, disc), extra: () => lay(B, dots) },
    { id: 'tape', color: '#ffb01f', at: place(-4, 0, 0), out: [0, 8, 52], line: 0.7, geo: () => at(extrude([...side(0.8), ...side(-0.8).reverse()], 9, 0.2), 0, 0, 0, { ry: 90 }), extra: () => merge([...[60, 64, 68, 72, 76].map((z, i) => at(cyl(0.45, i % 2 ? 3 : 4.6, 8), i % 2 ? 2.8 : 2, 2.1, z, { rz: 90 })), ...[9, 13, 17, 21].map((y, i) => at(cyl(0.45, i % 2 ? 3 : 4.6, 8), i % 2 ? 2.8 : 2, y, 52 - (y - 6) * 0.1, { rz: 90 }))]) },
  ],
  moves: [
    { on: 'kick', part: ['spools', 'threadA', 'threadB', 'threadC', 'cushion', 'pins', 'buttons', 'buttons2'], hit: ['spools', 'threadA', 'threadB', 'threadC', 'cushion', 'pins', 'buttons', 'buttons2', 'tin'], kick: { pos: [0, 420, 0] } },
    { on: 'kick', part: 'lid', kick: { rot: [-260, 0, 0] } },
    { on: 'kick', part: 'tape', kick: { pos: [0, 120, 160] } },
  ],
}
