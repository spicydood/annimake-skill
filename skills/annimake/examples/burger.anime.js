import { at, ball, cyl, extrude, flow, lathe, merge, place, polar, rrect } from 'annimake/shapes'

const ruffle = (r, a, n) => flow(Array.from({ length: n * 2 }, (_, i) => { const t = (i / (n * 2)) * Math.PI * 2, q = r + (i % 2 ? a : -a); return [q * Math.cos(t), q * Math.sin(t)] }), 160)
const flatOn = (outline, d, b = 0.8) => at(extrude(outline, d, b), 0, 0, 0, { rx: -90 })
const seeds = [[0, 0], [14, 0], [13, 72], [14, 144], [13, 216], [14, 288], [26, 20], [27, 70], [26, 118], [27, 165], [26, 212], [27, 260], [26, 310]]
export default {
  name: 'burger', title: 'Burger', ground: '#2746ff',
  view: { yaw: -30, tilt: 16 },
  parts: [
    { id: 'heel', color: '#e79a45', out: [0, -34, 0], geo: () => lathe([[0, 0], [34, 0], [39, 4], [40, 11], [38, 14], [0, 14]]) },
    { id: 'patty', color: '#6b3420', at: place(0, 14, 0), out: [0, -14, 0], geo: () => at(extrude(ruffle(39.5, 0.9, 22), 12, 3), 0, 6, 0, { rx: -90 }) },
    { id: 'cheese', color: '#ffc21f', at: place(0, 27.4, 0, { ry: 24 }), out: [0, 2, 0], geo: () => merge([flatOn(rrect(64, 64, 3), 2.6), ...[0, 90, 180, 270].map((a) => at(extrude([[-12, 1], [12, 1], [0, -13]], 2.4, 0.5), ...polar(33, a, 0), { ry: a }))]) },
    { id: 'tomato', color: '#ff3b1f', at: place(0, 30.6, 0), out: [0, 20, 0], geo: () => merge([[-14, 6], [14, 8], [0, -14]].map(([x, z], i) => at(cyl(21, 4.4, 48), x, i * 0.4, z))) },
    { id: 'lettuce', color: '#4fd05a', at: place(0, 35.4, 0), out: [0, 38, 0], geo: () => flatOn(ruffle(42, 2.6, 17), 4.4, 1.6) },
    { id: 'crown', color: '#f0a850', at: place(0, 38, 0), out: [0, 64, 0], geo: () => lathe([[0, 0], [37, 0], [40.5, 4], [40, 11], [36, 19], [28, 26], [16, 30.5], [0, 32]]) },
    { id: 'seeds', color: '#fff1cf', at: place(0, 38, 0), out: [0, 64, 0], geo: () => merge(seeds.map(([r, a]) => { const y = r < 1 ? 32.2 : r < 20 ? 30.9 : 26.6; return at(ball(1.9, [1, 0.6, 1.6], 14), ...polar(r, a, y), { ry: a, rx: r * 1.4 }) })) },
  ],
  moves: [
    { on: 'press', part: ['crown', 'seeds'], hit: ['crown', 'seeds', 'lettuce', 'tomato', 'cheese', 'patty', 'heel'], to: { pos: [0, -5, 0] } },
    { on: 'press', part: ['lettuce', 'tomato'], hit: ['crown', 'seeds', 'lettuce', 'tomato', 'cheese', 'patty', 'heel'], to: { pos: [0, -2.4, 0], scale: 1.05 } },
    { on: 'kick', part: ['crown', 'seeds'], hit: ['crown', 'seeds'], kick: { pos: [0, 240, 0] }, delay: 240 },
  ],
}
