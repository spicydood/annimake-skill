import { at, ball, both, box, cyl, extrude, flow, lathe, loft, merge, place, rrect, tube } from 'annimake/shapes'

const wing = () => at(extrude(rrect(118, 22, 10), 3.6, 1.4), 0, 0, 0, { rx: -90 })
export default {
  name: 'plane', title: 'Biplane', ground: '#8fd3ff',
  view: { yaw: -48, tilt: 34, roll: 8 },
  parts: [
    { id: 'fuselage', color: '#e2261d', out: [0, 0, 0], geo: () => at(loft([[-52, 5, 9, 2.4], [-30, 13, 18, 2.6], [0, 22, 25, 3], [22, 24, 26, 3], [34, 22, 23, 2.4]]), 0, 0, 0, { rx: 90 }) },
    { id: 'cowl', color: '#d9dce0', at: place(0, 0, 33), out: [0, 0, 24], geo: () => at(lathe([[0, 0], [12, 0], [12.6, 5], [9, 10], [0, 11]]), 0, 0, 0, { rx: 90 }) },
    { id: 'prop', color: '#7a4a28', at: place(0, 0, 47), pivot: [0, 0, 0], out: [0, 0, 44], geo: () => merge([at(lathe([[0, 0], [4, 0], [3, 5], [0, 7]]), 0, 0, -1, { rx: 90 }), both(extrude(flow([[0, -2.4], [12, -4], [25, -2.6], [27, 1], [14, 3.4], [0, 2.4]]), 1.8, 0.5)), at(cyl(2, 8), 0, 0, -4, { rx: 90 })]) },
    { id: 'lower', color: '#fffdf4', at: place(0, -9, 10), out: [0, -28, 0], geo: wing },
    { id: 'upperWing', color: '#fffdf4', at: place(0, 26, 14), out: [0, 40, 0], geo: wing, details: [{ color: '#e2261d', geo: () => merge([40, -40].map((x) => at(cyl(7, 0.5, 40), x, 1.9, 0))) }] },
    { id: 'struts', color: '#7a4a28', out: [0, 14, 0], geo: () => both(merge([tube([42, -8, 4], [42, 25, 8], 1.3), tube([42, -8, 16], [42, 25, 20], 1.3), tube([8, 8, 8], [10, 25, 10], 1.2), tube([8, 8, 18], [10, 25, 20], 1.2)])) },
    { id: 'tail', color: '#ffd21f', at: place(0, 1, -47), out: [0, 10, -28], geo: () => merge([at(extrude(rrect(42, 13, 6), 2.6, 0.9), 0, 0, 0, { rx: -90 }), at(extrude(flow([[-9, 0], [-9, 12], [-3, 19], [5, 14], [9, 0]]), 2.6, 0.9), 0, 0, 0, { ry: 90 })]) },
    { id: 'pilot', color: '#ffc79a', at: place(0, 16, -5), out: [0, 30, -8], geo: () => ball(6.6), details: [{ color: '#7a4a28', geo: () => at(ball(6.9, [1, 0.62, 1], 28), 0, 2.6, -0.6) }, { geo: () => box(11, 3, 2, 0.8).translate(0, 0.4, 6) }] },
    { id: 'gear', color: '#23252b', at: place(0, -21, 18), out: [0, -44, 0], geo: () => merge([at(cyl(1, 30), 0, 0, 0, { rz: 90 }), ...[13, -13].map((x) => at(cyl(6.4, 4), x, 0, 0, { rz: 90 })), tube([10, 0, 0], [6, 12, -2], 1.2), tube([-10, 0, 0], [-6, 12, -2], 1.2)]) },
  ],
  moves: [
    { on: 'idle', part: 'prop', spin: [0, 0, 900] },
    { on: 'idle', part: null, sway: { rot: [2, 0, 5], pos: [0, 2, 0] }, period: 3 },
    { on: 'kick', part: null, kick: { rot: [0, 0, 1900] } },
  ],
}
