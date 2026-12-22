import { at, box, cyl, lathe, loft, merge, place, around } from 'annimake/shapes'

const cap = () => loft([[0, 17, 17, 7], [2, 17, 17, 7], [9, 13, 13, 6], [10, 11.5, 11.5, 5]], { steps: 3, n: 40 })
const tints = ['#ff3b1f', '#f4f4f1', '#f4f4f1', '#f4f4f1', '#f4f4f1', '#2746ff', '#f4f4f1', '#ffd21f']
const seats = [[-29, -19], [-9.6, -19], [9.6, -19], [-29, 0.4], [-9.6, 0.4], [9.6, 0.4], [-29, 19.8], [-9.6, 19.8]]
export default {
  name: 'macropad', title: 'Macropad', ground: '#19c37d',
  view: { yaw: -30, tilt: 38 },
  parts: [
    { id: 'case', color: '#2a2d36', at: place(0, 0, 0), out: [0, -26, 0], geo: () => box(92, 14, 70, 6) },
    { id: 'plate', color: '#d9dce0', at: place(0, 7.6, 0), out: [0, 0, 0], geo: () => box(82, 2, 60, 1),
      extra: () => merge(seats.map(([x, z]) => at(box(14, 0.4, 14, 1), x, 1.2, z))) },
    ...seats.map(([x, z], i) => ({ id: `k${i + 1}`, color: tints[i], at: place(x, 11, z), out: [0, 26 + (i % 3) * 7, 0], geo: cap })),
    { id: 'knob', color: '#ff8a1f', at: place(29.5, 8, -17), out: [0, 44, 0], geo: () => merge([lathe([[0, 0], [10, 0], [10, 13], [8.6, 14.6], [0, 14.6]]), around(box(1.4, 11, 1.4, 0.4), 28, 10, 6.5)]), details: [{ color: '#ffffff', geo: () => at(box(1.8, 0.5, 6, 0.3), 0, 14.8, 4.4) }] },
    { id: 'bar', color: '#f4f4f1', at: place(20, 11, 19.8), out: [0, 26, 0], geo: () => loft([[0, 37, 17, 9], [2, 37, 17, 9], [9, 32, 13, 9], [10, 30, 11.5, 8]], { steps: 3, n: 56 }) },
  ],
  moves: [
    ...[...seats.map((_, i) => `k${i + 1}`), 'bar'].map((part) => ({ on: 'press', part, to: { pos: [0, -5, 0] }, spring: { stiffness: 700, damping: 28 } })),
    { on: 'drag', part: 'knob', rot: [0, 1.4, 0] },
  ],
}
