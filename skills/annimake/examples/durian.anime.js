import { at, ball, capsule, cone, cyl, extrude, flow, loft, merge, place, sweep } from 'annimake/shapes'

const V = [1, 0.94, 0.96], R = 38, G = Math.PI * (3 - Math.sqrt(5))
// thorns laid out like seeds in a sunflower, so they never line up; keep() leaves the opening bare
const thorns = (n, keep) => merge(Array.from({ length: n }, (_, i) => {
  const y = 1 - ((i + 0.5) / n) * 2, r = Math.sqrt(1 - y * y), a = i * G, d = [Math.sin(a) * r, y, Math.cos(a) * r]
  return keep(d) ? at(at(cone(5.6, 11, 5), 0, 4.4, 0), d[0] * R * V[0], d[1] * R * V[1], d[2] * R * V[2], { ry: (a * 180) / Math.PI, rx: (Math.acos(y) * 180) / Math.PI }) : null
}))
const open = ([x, y, z]) => z > 0.42 && Math.abs(x) < 0.62 && Math.abs(y) < 0.74
export default {
  name: 'durian', title: 'Durian', ground: '#2b1f5c',
  view: { yaw: -24, tilt: 14 },
  parts: [
    { id: 'husk', color: '#8fb43a', geo: () => ball(R, V, 44) },
    { id: 'thorns', color: '#a8cc48', out: [0, 0, -46], line: 0.75, geo: () => thorns(190, (d) => !open(d)) },
    { id: 'inside', color: '#fff3d0', out: [0, 0, 30], geo: () => merge([at(loft([[-29, 4, 6], [-20, 27, 20], [-4, 44, 27], [10, 42, 27], [22, 25, 20], [30, 4, 6]]), 0, 0, 24)]) },
    { id: 'rib', color: '#ffe2a0', out: [0, 0, 44], geo: () => sweep([[0, -27, 27], [-1, -14, 37.4], [0, 2, 39.4], [1, 16, 36.6], [0, 28, 27]], [2.2, 2.2]) },
    { id: 'podA', color: '#ffc21a', at: place(-10.4, 0, 35, { rz: 4 }), out: [-26, 14, 62], geo: () => merge([at(ball(8, [1, 1.24, 0.86], 28), 1.6, -11.6, -0.6), at(ball(8.8, [1, 1.16, 0.86], 28), -0.6, 2, 0), at(ball(7, [1, 1.1, 0.86], 26), 1.4, 13.6, -1)]) },
    { id: 'podB', color: '#ffc21a', at: place(10.4, 0, 35, { rz: -4 }), out: [26, -10, 62], geo: () => merge([at(ball(7.4, [1, 1.16, 0.86], 28), -1.6, -13, -0.8), at(ball(8.8, [1, 1.2, 0.86], 28), 0.6, 0.4, 0), at(ball(7.6, [1, 1.16, 0.86], 26), -1.2, 13, -0.8)]) },
    // the piece that came off leans on the ground beside it
    { id: 'door', color: '#8fb43a', at: place(45, -24, 27, { ry: 52, rx: -26 }), out: [44, -6, 34], geo: () => ball(19, [0.86, 1.1, 0.42], 32) },
    { id: 'doorthorns', color: '#a8cc48', at: place(45, -24, 27, { ry: 52, rx: -26 }), out: [44, -6, 34], line: 0.75, geo: () => merge([-14, -7, 0, 7, 14].flatMap((y, i) => [-9, -1.5, 6].map((x) => { const u = x + (i % 2) * 3.4, z = Math.sqrt(Math.max(0, 1 - (u / 16.4) ** 2 - (y / 20.9) ** 2)) * 8; return z > 1 ? at(at(cone(4.2, 8.4, 5), 0, 3.2, 0), u, y, z, { rx: 90 - y * 2.2, ry: u * 2.6 }) : null }))) },
    { id: 'stalk', color: '#7a5a2c', at: place(0, 34, 0), out: [0, 30, 0], geo: () => merge([sweep([[0, 0, 0], [1, 9, 0], [5, 17, 1], [11, 22, 2]], [4.4, 3]), at(cyl(4.6, 3.4, 20), 12, 23, 2.2, { rz: -56 })]) },
  ],
  moves: [
    { on: 'kick', part: ['podA'], kick: { pos: [0, 0, 420], rot: [0, 0, 300] } },
    { on: 'kick', part: ['podB'], kick: { pos: [0, 0, 420], rot: [0, 0, -300] }, delay: 90 },
    { on: 'kick', part: ['door', 'doorthorns'], kick: { pos: [0, 260, 0], rot: [0, 0, 400] } },
    { on: 'kick', part: null, hit: ['husk', 'thorns', 'stalk', 'inside', 'rib'], kick: { rot: [0, 0, 260] } },
  ],
}
