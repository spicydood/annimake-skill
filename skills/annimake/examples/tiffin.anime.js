import { at, around, ball, box, circle, cyl, extrude, lathe, merge, place, polar, star, sweep, tube } from 'annimake/shapes'

const tier = () => lathe([[0, 0], [23, 0], [25.6, 2.4], [26.4, 17], [27.6, 18.4], [26.6, 20], [24.4, 19], [23.6, 4], [0, 4]])
const rose = (deg, y) => at(extrude(star(6, 2.6, 5.4), 1, 0.2), ...polar(26.1, deg, y), { ry: deg })
const heart = (deg, y) => at(cyl(2, 0.9, 18), ...polar(26.9, deg, y), { ry: deg, rx: 90 })
const petals = [10, 100, 190, 280]
const T = [['tierA', 0, '#19b8a8', -30], ['tierB', 19, '#fff6e6', -8], ['tierC', 38, '#19b8a8', 16]]
export default {
  name: 'tiffin', title: 'Tiffin carrier', ground: '#ffb4c8',
  view: { yaw: -30, tilt: 16 },
  parts: [
    ...T.map(([id, y, color, o]) => ({ id, color, at: place(0, y, 0), out: [0, o, 0], geo: tier, details: [{ color: color === '#fff6e6' ? '#e2261d' : '#fff6e6', geo: () => merge(petals.map((d) => rose(d, 10.4))) }, { color: '#ffd21f', geo: () => merge(petals.map((d) => heart(d, 10.4))) }] })),
    { id: 'lid', color: '#fff6e6', at: place(0, 57, 0), out: [0, 40, 0], geo: () => lathe([[0, 0], [27, 0], [27.6, 2.4], [24, 6], [12, 9.4], [0, 10]]), details: [{ color: '#19b8a8', geo: () => lathe([[27.2, 0.6], [28, 0.8], [28, 2.4], [27.2, 2.6], [27.2, 0.6]]) }] },
    { id: 'knob', color: '#e2261d', at: place(0, 66, 0), out: [0, 54, 0], geo: () => lathe([[0, 0], [2.6, 0], [2.6, 2], [5.4, 4.6], [4.4, 8], [0, 9]], 28) },
    { id: 'frame', color: '#cfd3da', at: place(0, 0, 0), out: [0, 10, 52], geo: () => merge([box(5, 66, 2.4, 0.8).translate(-30, 32, 0), box(5, 66, 2.4, 0.8).translate(30, 32, 0), at(box(65, 2.4, 6, 0.8), 0, -1, 0)]) },
    { id: 'handle', color: '#8d929c', at: place(0, 64, 0), pivot: [0, 0, 0], out: [0, 74, 0], geo: () => merge([sweep([[-30, 0, 0], [-30, 12, 0], [-22, 22, 0], [0, 25, 0], [22, 22, 0], [30, 12, 0], [30, 0, 0]], 1.9), at(cyl(3.4, 20, 20), 0, 25, 0, { rz: 90 })]) },
  ],
  moves: [
    { on: 'toggle', part: ['lid', 'knob'], hit: ['lid', 'knob', 'tierC'], to: { pos: [0, 20, 0], rot: [0, 0, -16] } },
    { on: 'toggle', part: 'handle', to: { rot: [72, 0, 0] } },
    { on: 'kick', part: null, hit: ['tierA', 'tierB', 'frame'], kick: { rot: [0, 0, 200] } },
  ],
}
