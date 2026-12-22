import { at, ball, box, cyl, extrude, flow, lathe, loft, merge, place } from 'annimake/shapes'

const D = Math.PI / 180
const SEAT = place(14, 20, 30, { ry: -10 })
const crimp = (a0, a1) => merge(Array.from({ length: Math.round((a1 - a0) / 8) + 1 }, (_, i) => { const a = a0 + i * 8, r = a * D; return at(ball(4.3, [1.25, 0.72, 0.95], 18), 31 * Math.cos(r), 28.6 * Math.sin(r), 0, { rz: a - 38 }) }))
export default {
  name: 'currypuff', title: 'Curry puff', ground: '#5fd08a',
  view: { yaw: -34, tilt: 22 },
  parts: [
    { id: 'plate', color: '#8fd3ff', out: [0, -26, 0], geo: () => lathe([[0, 0], [28, 0], [52, 4], [56, 7], [55, 8.6], [50, 6.4], [28, 3], [0, 3]]), details: [{ color: '#ffffff', geo: () => lathe([[45, 5.2], [48.6, 6], [48.6, 6.7], [45, 5.9], [45, 5.2]]) }] },
    { id: 'whole', color: '#eba544', at: place(-9, 6, -14, { ry: 10 }), out: [-26, 16, -20], geo: () => loft([[0, 60, 15, 2.6], [5, 60, 21, 2.5], [14, 54, 25, 2.3], [22, 40, 21, 2.2], [27, 22, 12, 2.1], [28.6, 8, 5, 2]]) },
    { id: 'wholecrimp', color: '#d98427', at: place(-9, 6, -14, { ry: 10 }), out: [-26, 16, -20], geo: () => crimp(4, 176) },
    // the bitten one lies end on: a cut face with the filling showing, the pastry tapering away behind it
    { id: 'half', color: '#eba544', at: SEAT, out: [26, 10, 26], geo: () => at(loft([[0, 34, 27, 2.5], [9, 33, 26, 2.4], [19, 27, 21, 2.3], [27, 17, 13, 2.2], [32, 6, 5, 2]]), 0, 0, 0, { rx: -90 }) },
    { id: 'halfcrimp', color: '#d98427', at: SEAT, out: [26, 10, 26], geo: () => merge([[18.6, -1.5], [18.4, -8], [16.6, -14.6], [14, -21], [10, -27], [5, -32]].map(([x, z], k) => at(ball(4.1, [1.05, 0.8, 1.15], 18), x, -4.6, z, { ry: 14 + k * 9 }))) },
    { id: 'filling', color: '#ffd75e', at: SEAT, out: [30, 14, 54], geo: () => merge([at(cyl(1, 2.4, 40).scale(13.4, 1, 10.2), 0, 0.2, 0.6, { rx: 90 }), ...[[-7, -2, 12], [-1, 3.4, 40], [6, -3.4, 24], [4, 3.6, 70], [-6, 4, 58], [0, -5, 8]].map(([x, y, r]) => at(box(6, 6, 5, 1.3), x, y, 1.4, { rz: r }))]) },
    { id: 'leaves', color: '#2f9e4f', at: SEAT, out: [34, 28, 62], line: 0.6, geo: () => merge([[-4, 1, 30], [8, 2.4, -50], [1.6, -3, 80], [-9, -3, 10]].map(([x, y, r]) => at(extrude(flow([[0, -3.4], [1.5, 0], [0, 3.4], [-1.5, 0]], 24), 1.4, 0.3), x, y, 4.4, { rz: r }))) },
    { id: 'chilli', color: '#e2261d', at: SEAT, out: [40, 12, 66], line: 0.6, geo: () => merge([[4.6, 6.4, 20], [-3.8, -6, -30], [8.4, -5.4, 60]].map(([x, y, r]) => at(box(4.8, 1.6, 1.6, 0.4), x, y, 4, { rz: r }))) },
  ],
  moves: [
    { on: 'kick', part: ['whole', 'wholecrimp'], kick: { pos: [0, 300, 0], rot: [0, 0, 160] } },
    { on: 'kick', part: ['half', 'halfcrimp', 'filling', 'leaves', 'chilli'], kick: { pos: [0, 260, 0] } },
    { on: 'kick', part: null, hit: ['plate'], kick: { rot: [0, 300, 0] } },
  ],
}
