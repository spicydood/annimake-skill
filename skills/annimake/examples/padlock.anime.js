import { at, box, circle, cyl, extrude, merge, place, rrect, sweep, tube } from 'annimake/shapes'

export default {
  name: 'padlock', title: 'Padlock', ground: '#23252b',
  view: { yaw: -30, tilt: 16 },
  parts: [
    { id: 'shackle', color: '#d9dce0', at: place(0, 24, 0), pivot: [-19, 0, 0], out: [0, 42, 0], geo: () => sweep([[-19, -14, 0], [-19, 6, 0], [-18, 18, 0], [-11, 28, 0], [0, 32, 0], [11, 28, 0], [18, 18, 0], [19, 6, 0], [19, -4, 0]], 5) },
    { id: 'body', color: '#ffc21f', out: [0, 0, 0], geo: () => extrude(rrect(64, 54, 9), 26, 3) },
    { id: 'bands', color: '#ff8a1f', out: [0, 0, 0], geo: () => merge([-18, 18].map((y) => box(66, 5, 28, 2).translate(0, y, 0))) },
    { id: 'plate', color: '#f4f4f1', at: place(0, -1, 13.6), out: [0, 0, 24], geo: () => at(cyl(12, 3, 48), 0, 0, 0, { rx: 90 }), extra: () => merge([at(cyl(3.6, 0.6), 0, 2.6, 1.6, { rx: 90 }), extrude([[-1.6, 2], [1.6, 2], [2.8, -7], [-2.8, -7]], 0.6, 0.1).translate(0, 0, 1.6)]) },
    { id: 'key', color: '#2746ff', at: place(0, -3, 30), pivot: [0, 0, 0], out: [0, 0, 52], geo: () => merge([tube([0, 0, -22], [0, 0, 10], 2), at(box(1.8, 7, 4, 0.4), 0, -3.4, -14), at(box(1.8, 5.6, 4, 0.4), 0, -3, -8), at(extrude(circle(12, 40), 4, 1, [circle(4.4, 28)]), 0, 0, 18, { ry: 90 })]) },
  ],
  moves: [
    { on: 'toggle', part: 'key', hit: ['key', 'body', 'plate', 'bands', 'shackle'], to: { pos: [0, 0, -6], rot: [0, 0, 90] } },
    { on: 'toggle', part: 'shackle', hit: ['key', 'body', 'plate', 'bands', 'shackle'], to: { pos: [0, 13, 0], rot: [0, -34, 0] }, delay: 260, spring: { stiffness: 320, damping: 12 } },
  ],
}
