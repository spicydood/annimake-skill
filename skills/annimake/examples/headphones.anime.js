import { at, box, circle, cyl, extrude, lathe, merge, mirror, place, polar, ring, sweep, torus } from 'annimake/shapes'

const cup = () => at(lathe([[0, 0], [17, 0], [20, 3], [20, 9], [15, 13], [0, 14]]), 0, 0, 0, { rz: -90 })
const pad = () => at(torus(14.5, 6), 0, 0, 0, { rz: 90 })
const arc = (r, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [r * Math.cos(a), r * Math.sin(a), 0] })
const side = (s) => [
  { id: s > 0 ? 'cupR' : 'cupL', color: '#ff5fa2', at: place(s * 41, -8, 0, { ry: s > 0 ? 0 : 180 }), out: [s * 34, 0, 0], geo: cup, details: [{ color: '#f4f4f1', geo: () => at(cyl(8, 0.8), 14.2, 0, 0, { rz: 90 }) }] },
  { id: s > 0 ? 'padR' : 'padL', color: '#23252b', at: place(s * 37, -8, 0), out: [s * 10, 0, 0], geo: pad },
  { id: s > 0 ? 'armR' : 'armL', color: '#d9dce0', at: place(s * 48, 10, 0), out: [s * 18, 22, 0], geo: () => merge([box(5, 34, 9, 2), at(cyl(5, 9), 0, -17, 0, { rz: 90 })]) },
]
export default {
  name: 'headphones', title: 'Headphones', ground: '#bfe3ff',
  view: { yaw: -34, tilt: 14 },
  parts: [
    { id: 'band', color: '#23252b', at: place(0, 24, 0), out: [0, 46, 0], geo: () => sweep(arc(49, 0, 180), 4.2).scale(1, 1, 1.9) },
    { id: 'cushion', color: '#ff5fa2', at: place(0, 24, 0), out: [0, 22, 0], geo: () => sweep(arc(44, 35, 145), 4.6).scale(1, 1, 1.9) },
    ...side(1), ...side(-1),
  ],
  moves: [
    { on: 'toggle', part: ['cupL', 'padL'], hit: ['cupL', 'padL'], to: { rot: [0, 80, 0] } },
    { on: 'toggle', part: ['cupR', 'padR'], hit: ['cupR', 'padR'], to: { rot: [0, -80, 0] } },
    { on: 'kick', part: ['band', 'cushion'], kick: { pos: [0, 160, 0] } },
    { on: 'idle', part: null, sway: { rot: [0, 0, 3] }, period: 2.4 },
  ],
}
