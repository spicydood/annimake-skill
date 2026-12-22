import { around, at, ball, box, circle, cyl, dome, extrude, flow, lathe, loft, merge, place, polar } from 'annimake/shapes'

const spot = (r, a, y, s, tilt) => at(ball(s, [1, 0.34, 1], 28), ...polar(r, a, y), { ry: a, rx: tilt })
export default {
  name: 'mushroom', title: 'Toadstool', ground: '#5fd08a',
  view: { yaw: -18, tilt: 14 },
  parts: [
    { id: 'grass', color: '#1f7a48', out: [0, -20, 0], geo: () => merge([lathe([[0, 0], [38, 0], [36, 5], [20, 8], [0, 9]]), ...[20, 75, 150, 215, 290].map((a, i) => at(extrude(flow([[-3, 0], [3, 0], [2, 9], [4 - i, 18], [-1, 9]]), 2, 0.5), ...polar(26 + (i % 2) * 4, a, 4), { ry: a }))]) },
    { id: 'stem', color: '#fff6e6', at: place(0, 6, 0), out: [0, 0, 0], geo: () => loft([[0, 30, 30], [8, 27, 27], [24, 19, 19], [40, 20, 20], [48, 25, 25]]), extra: () => merge([[-1, -5], [1, 5]].map(([, x]) => at(ball(1.9, [1, 1.5, 0.4], 20), x, 20, 10.2)).concat(at(extrude(flow([[-3, 1], [0, -1.6], [3, 1], [0, -0.4]]), 0.8, 0.2), 0, 14.6, 10.8))) },
    { id: 'skirt', color: '#ffe3c2', at: place(0, 38, 0), out: [0, 12, 0], geo: () => lathe([[8, 8], [10, 8], [18, 0], [17, -2], [8, 5], [8, 8]]) },
    { id: 'gills', color: '#ffd0a8', at: place(0, 52, 0), out: [0, 30, 0], geo: () => lathe([[0, -2], [10, -2], [36, 0], [36, 3], [0, 3]]), extra: () => around(at(box(0.7, 0.8, 22, 0.2), 0, 0, 0, { rx: -4 }), 36, 23, -0.9) },
    { id: 'cap', color: '#e2261d', at: place(0, 53, 0), out: [0, 54, 0], geo: () => lathe([[0, 0], [38, 0], [41, 4], [39, 14], [31, 26], [18, 34], [0, 37]]) },
    { id: 'spots', color: '#fffdf4', at: place(0, 53, 0), out: [0, 54, 0], geo: () => merge([spot(0, 0, 37, 8, 0), spot(26, 20, 30, 6.6, 42), spot(25, 92, 30.6, 5.4, 40), spot(26, 165, 30, 7, 42), spot(25, 245, 30.6, 6, 40), spot(26, 310, 30, 5, 42), spot(38, 55, 14, 5, 68), spot(38.6, 345, 13, 5.6, 70), spot(38, 130, 14, 4.6, 68), spot(38, 210, 14, 5.4, 68), spot(38, 280, 14, 4.4, 68)]) },
  ],
  moves: [
    { on: 'press', part: ['cap', 'spots', 'gills'], hit: ['cap', 'spots', 'gills', 'stem', 'skirt'], to: { pos: [0, -9, 0] }, spring: { stiffness: 340, damping: 10 } },
    { on: 'kick', part: ['cap', 'spots', 'gills'], hit: ['cap', 'spots'], kick: { rot: [0, 0, 120] }, delay: 120 },
    { on: 'kick', part: 'grass', hit: ['grass'], kick: { rot: [0, 300, 0] } },
  ],
}
