import { at, box, cyl, extrude, flow, loft, merge, place, rrect } from 'annimake/shapes'

const slice = () => extrude(flow([[-19, -20], [19, -20], [20, -2], [21, 9], [15, 19], [0, 17], [-15, 19], [-21, 9], [-20, -2]]), 8, 1.6)
const crumb = () => extrude(flow([[-16, -17], [16, -17], [17, -2], [17, 8], [12, 15], [0, 13], [-12, 15], [-17, 8], [-17, -2]]), 9, 1)
export default {
  name: 'toaster', title: 'Toaster', ground: '#ffe14a',
  view: { yaw: -34, tilt: 26 },
  parts: [
    { id: 'body', color: '#37b6c9', out: [0, 0, 0], geo: () => at(extrude(rrect(92, 58, 16), 54, 5), 0, 0, 0), extra: () => merge([-11, 11].map((z) => at(box(58, 0.6, 12, 0.3), 0, 29.2, z))) },
    { id: 'base', color: '#23252b', at: place(0, -31, 0), out: [0, -26, 0], geo: () => box(84, 7, 50, 3) },
    ...[['a', -11], ['b', 11]].flatMap(([k, z]) => [
      { id: `crust${k}`, color: '#a85a24', at: place(0, 32, z), out: [0, 48, 0], geo: slice },
      { id: `crumb${k}`, color: '#ffd591', at: place(0, 32.5, z), out: [0, 48, 0], geo: crumb },
    ]),
    { id: 'lever', color: '#ff3b1f', at: place(50, 12, 0), out: [28, 0, 0], geo: () => box(12, 7, 18, 3) },
    { id: 'track', color: '#23252b', at: place(46.4, 2, 0), out: [12, 0, 0], geo: () => box(1.6, 36, 5, 0.6) },
    { id: 'dial', color: '#f4f4f1', at: place(28, -14, 27), out: [0, 0, 26], geo: () => at(cyl(8, 6), 0, 1, 0, { rx: 90 }), details: [{ geo: () => at(box(1.8, 6, 0.6, 0.3), 0, 4, 4) }] },
    { id: 'badge', color: '#f4f4f1', at: place(-16, -14, 27), out: [0, 0, 20], geo: () => extrude(rrect(30, 5, 2.4), 2, 0.4) },
  ],
  moves: [
    { on: 'press', part: ['crusta', 'crumba', 'crustb', 'crumbb'], hit: ['lever', 'body', 'crusta', 'crumba', 'crustb', 'crumbb'], to: { pos: [0, -26, 0] }, spring: { stiffness: 420, damping: 13 } },
    { on: 'press', part: 'lever', hit: ['lever', 'body', 'crusta', 'crumba', 'crustb', 'crumbb'], to: { pos: [0, -20, 0] } },
    { on: 'drag', part: 'dial', rot: [0, 0, -1], limit: [-140, 140] },
  ],
}
