import { at, both, box, extrude, flow, loft, merge, place, rrect, sweep } from 'annimake/shapes'

const leg = (x, z) => at(loft([[0, 7, 7, 5, x * 0.12, z * 0.1], [44, 9.5, 9.5, 5]]), x, 0, z)
export default {
  name: 'chair', title: 'Plastic chair', ground: '#8fd3ff',
  view: { yaw: -34, tilt: 18 },
  parts: [
    { id: 'legs', color: '#d51f18', out: [0, -34, 0], geo: () => merge([leg(-21, 18), leg(21, 18), leg(-19, -18), leg(19, -18)]) },
    { id: 'seat', color: '#ee3027', at: place(0, 44, 0), geo: () => loft([[0, 50, 46, 5], [3, 54, 50, 5], [6, 53, 49, 5], [7, 46, 42, 5]]), extra: () => merge([-12, -6, 0, 6, 12].map((x) => at(box(2, 0.8, 20, 0.3), x, 7.2, 1))) },
    { id: 'back', color: '#ee3027', at: place(0, 50, -23, { rx: -10 }), pivot: [0, 0, 0], out: [0, 26, -30], geo: () => extrude(flow([[-23, 0], [23, 0], [25, 22], [22, 44], [0, 50], [-22, 44], [-25, 22]]), 5, 1.6, [-14, -7, 0, 7, 14].map((x) => rrect(3.4, 25 - Math.abs(x) * 0.3, 1.6, x, 23))) },
    { id: 'arms', color: '#d51f18', at: place(0, 50, 0), out: [0, 14, 30], geo: () => both(sweep([[25.5, 24, -27], [28, 25, -10], [28.5, 24, 10], [27.5, 17, 20], [25.6, 0, 20]], 3.1)) },
  ],
  moves: [
    { on: 'press', part: ['seat', 'back', 'arms'], hit: ['seat'], to: { pos: [0, -3, 0] } },
    { on: 'kick', part: 'back', kick: { rot: [-320, 0, 0] } },
    { on: 'kick', part: null, hit: ['legs', 'arms', 'back'], kick: { rot: [0, 0, 220] } },
  ],
}
