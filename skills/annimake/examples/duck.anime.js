import { at, ball, both, cyl, extrude, flow, loft, merge, place, torus } from 'annimake/shapes'

export default {
  name: 'duck', title: 'Rubber duck', ground: '#37b6ff',
  view: { yaw: 38, tilt: 14 },
  parts: [
    { id: 'body', color: '#ffd21f', out: [0, 0, 0], geo: () => loft([[0, 30, 40, 2.2, 0, 0], [6, 46, 62, 2.2, 0, 0], [18, 52, 74, 2.1, 0, -2], [30, 44, 66, 2, 0, -5], [38, 26, 40, 2, 0, -6], [43, 8, 14, 2, 0, -8]]) },
    { id: 'tail', color: '#ffd21f', at: place(0, 30, -34, { rx: -40 }), out: [0, 10, -28], geo: () => loft([[-8, 24, 18], [4, 18, 12], [13, 8, 6], [17, 2, 2]]) },
    { id: 'head', color: '#ffd21f', at: place(0, 57, 14), pivot: [0, -16, 0], out: [0, 32, 6], geo: () => ball(21, [1, 0.97, 1]) },
    { id: 'bill', color: '#ff7a1f', at: place(0, 53, 34), pivot: [0, 0, -4], out: [0, 32, 34], geo: () => merge([at(extrude(flow([[-10, -5], [-9, 6], [0, 10.5], [9, 6], [10, -5]]), 4.4, 1.8), 0, 1.6, 0, { rx: 78 }), at(extrude(flow([[-8, -5], [-7, 4], [0, 7.5], [7, 4], [8, -5]]), 3.6, 1.5), 0, -2.6, -1, { rx: 98 })]) },
    { id: 'eyes', color: '#ffffff', at: place(0, 62, 14), pivot: [0, -21, 0], out: [0, 32, 26], geo: () => both(at(ball(4.4, [1, 1, 0.6]), 11.5, 0, 16.4, { ry: 34 })), details: [{ geo: () => both(at(ball(2.5, [1, 1, 0.6], 20), 12.4, 0, 18.4, { ry: 34 })) }] },
    ...[['wingL', -1], ['wingR', 1]].map(([id, s]) => ({ id, color: '#ffb81f', at: place(s * 25, 24, 0), pivot: [0, 4, 14], out: [s * 26, 0, 0], geo: () => at(extrude(flow([[-20, 6], [-22, 14], [-6, 11], [10, 10], [15, 0], [6, -10], [-8, -7]]), 6, 2.6), 0, 0, 0, { ry: -90 }) })),
    { id: 'ring', color: '#ffffff', at: place(0, 6, 0), out: [0, -24, 0], geo: () => torus(35, 5).scale(0.86, 1, 1.12) },
    { id: 'stripes', color: '#ff3b1f', at: place(0, 6, 0), out: [0, -24, 0], geo: () => merge([20, 110, 200, 290].map((a) => at(torus(35, 5.7, 34), 0, 0, 0, { ry: a }))).scale(0.86, 1, 1.12) },
  ],
  moves: [
    { on: 'idle', part: null, sway: { rot: [0, 0, 5], pos: [0, 1.5, 0] }, period: 2.2 },
    { on: 'press', part: null, to: { scale: 0.86 } },
    { on: 'kick', part: 'bill', hit: ['head', 'bill', 'eyes', 'body', 'wingL', 'wingR'], kick: { rot: [260, 0, 0] } },
    { on: 'kick', part: 'wingL', hit: ['wingL', 'body', 'wingR'], kick: { rot: [0, 0, -620] } },
    { on: 'kick', part: 'wingR', hit: ['wingR', 'body', 'wingL'], kick: { rot: [0, 0, 620] } },
  ],
}
