import { at, ball, both, box, extrude, flow, loft, merge, place, sweep, tube } from 'annimake/shapes'

const spout = (s) => sweep([[0, 0, 0], [0, 10, 0], [s * 5, 19, 0], [s * 13, 20, 0], [s * 17, 13, 0]], [2.2, 3.4])
export default {
  name: 'whale', title: 'Whale', ground: '#ffe9c9',
  view: { yaw: -42, tilt: 20 },
  parts: [
    { id: 'back', color: '#2f5bd8', out: [0, 16, 0], geo: () => at(loft([[-58, 6, 5, 2, 0, -14], [-44, 13, 12, 2, 0, -9], [-22, 34, 30, 2.2, 0, -2], [4, 54, 46, 2.5, 0, 0], [26, 56, 47, 2.6, 0, 0], [42, 44, 38, 2.4, 0, 0], [52, 24, 20, 2.2, 0, 1], [56, 5, 5, 2, 0, 1.4]]), 0, 0, 0, { rx: 90 }) },
    { id: 'belly', color: '#fffdf4', at: place(0, -5, 1), out: [0, -26, 0], geo: () => at(loft([[-34, 8, 8, 2.2, 0, -1], [-18, 30, 26, 2.2, 0, 1], [4, 50, 40, 2.5, 0, 2.4], [26, 53, 41, 2.6, 0, 2.4], [41, 40, 31, 2.4, 0, 1.4], [49, 21, 16, 2.2, 0, -0.6], [51.5, 5, 4, 2, 0, -1.4]]), 0, 0, 0, { rx: 90 }), extra: () => merge([-12, -6, 0, 6, 12].map((x) => sweep([[x, -23.2 + Math.abs(x) * 0.12, 6], [x, -23.6 + Math.abs(x) * 0.12, 22], [x * 0.9, -21 + Math.abs(x) * 0.1, 36]], 0.5, { n: 6 }))) },
    { id: 'fluke', color: '#2f5bd8', at: place(0, 14, -56), pivot: [0, 0, 4], out: [0, 14, -26], geo: () => at(both(extrude(flow([[-2, -8], [5, -8], [15, 2], [30, 9], [33, 17], [20, 20], [7, 15], [0, 9], [-2, 9]]), 5, 2)), 0, 0, 0, { rx: -34 }) },
    ...[['finL', -1], ['finR', 1]].map(([id, s]) => ({ id, color: '#2448b0', at: place(s * 25, -10, 14), pivot: [0, 0, 0], out: [s * 26, -8, 0], geo: () => at(extrude(flow([[0, 6], [s * 12, 2], [s * 23, -10], [s * 18, -15], [s * 6, -10], [0, -6]]), 4.4, 1.8), 0, 0, 0, { rx: -62 }) })),
    { id: 'eyes', color: '#fffdf4', at: place(0, 1, 33), out: [0, 10, 24], geo: () => both(at(ball(3.8, [0.6, 1, 1]), 25.4, 0, 0, { ry: -14 })), details: [{ geo: () => both(at(ball(2.3, [0.6, 1, 1], 20), 27, 0, 0.8, { ry: -14 })) }] },
    { id: 'spout', color: '#8fd3ff', at: place(0, 22, 18), pivot: [0, 0, 0], out: [0, 44, 0], geo: () => merge([spout(1), spout(-1), at(ball(3.4), 17, 12, 0), at(ball(3.4), -17, 12, 0)]) },
  ],
  moves: [
    { on: 'idle', part: 'fluke', sway: { rot: [16, 0, 0] }, period: 2 },
    { on: 'idle', part: 'finL', sway: { rot: [0, 0, 12] }, period: 2 },
    { on: 'idle', part: 'finR', sway: { rot: [0, 0, -12] }, period: 2 },
    { on: 'idle', part: null, sway: { pos: [0, 2.6, 0], rot: [3, 0, 0] }, period: 4 },
    { on: 'kick', part: 'spout', kick: { scale: 16 }, hit: ['back', 'belly', 'spout', 'eyes'] },
    { on: 'kick', part: null, kick: { rot: [-260, 0, 0], pos: [0, 150, 0] } },
  ],
}
