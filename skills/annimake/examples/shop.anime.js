import { at, ball, box, capsule, cyl, extrude, merge, place, rrect, tube } from 'annimake/shapes'

const slats = Array.from({ length: 8 }, (_, i) => -31.5 + i * 9)
export default {
  name: 'shop', title: 'Corner shop', ground: '#c9b8ff',
  view: { yaw: -36, tilt: 22 },
  parts: [
    { id: 'ground', color: '#8d929c', at: place(4, -2, 6), out: [0, -24, 0], geo: () => box(96, 5, 78, 2) },
    { id: 'walls', color: '#fff1dc', at: place(0, 24, 0), out: [0, 0, 0], geo: () => box(74, 48, 50, 1.2), details: [{ color: '#23252b', geo: () => at(box(1, 14, 18, 0.4), 37.1, 4, -8) }, { color: '#8fd3ff', geo: () => at(box(1, 11, 15, 0.4), 37.4, 4, -8) }] },
    { id: 'door', color: '#2f8f6a', at: place(21, 15.6, 25), pivot: [10, 0, 0], out: [0, 0, 26], geo: () => box(20, 31, 2.4, 0.6), details: [{ color: '#8fd3ff', geo: () => at(box(13, 15, 0.5, 0.2), 0, 5, 1.3) }, { color: '#ffd21f', geo: () => at(ball(1.4), -7, -5, 1.6) }] },
    { id: 'window', color: '#2f8f6a', at: place(-12, 18.6, 25), out: [0, 0, 20], geo: () => extrude(rrect(38, 25, 1.4), 2.6, 0.5), details: [{ color: '#ffe9a8', geo: () => at(box(33, 20, 0.5, 0.2), 0, 0, 1.4) }, { color: '#2f8f6a', geo: () => at(box(1.8, 20, 0.6, 0.2), 0, 0, 1.6) }] },
    { id: 'white', color: '#fffdf4', at: place(0, 38, 32, { rx: 26 }), pivot: [0, 0, -9], out: [0, 14, 40], geo: () => merge(slats.filter((_, i) => i % 2).map((x) => box(9, 2, 20, 0.8).translate(x, 0, 0))) },
    { id: 'red', color: '#ff3b1f', at: place(0, 38, 32, { rx: 26 }), pivot: [0, 0, -9], out: [0, 14, 40], geo: () => merge(slats.filter((_, i) => !(i % 2)).map((x) => box(9, 2, 20, 0.8).translate(x, 0, 0))) },
    { id: 'roof', color: '#2746ff', at: place(0, 50, 0), out: [0, 32, 0], geo: () => merge([box(82, 5, 58, 1.6), at(box(70, 4, 46, 1.4), 0, 4, 0)]) },
    { id: 'sign', color: '#ffd21f', at: place(-6, 63, 16), out: [0, 56, 10], geo: () => merge([extrude(rrect(44, 15, 4), 5, 1), tube([-14, -12, 0], [-14, -5, 0], 1.2), tube([14, -12, 0], [14, -5, 0], 1.2)]), extra: () => merge([-12, -4, 4, 12].map((x) => at(box(4.6, 5.6, 0.5, 0.4), x, 0, 2.6))) },
    { id: 'vent', color: '#d9dce0', at: place(26, 60, -12), out: [16, 46, -10], geo: () => merge([box(15, 12, 13, 1.4)]), extra: () => at(cyl(4.4, 0.6, 28), 0, 0, 6.7, { rx: 90 }) },
    { id: 'lantern', color: '#ff3b1f', at: place(39, 30, 34), pivot: [0, 10, 0], floats: true, out: [22, 4, 22], geo: () => merge([ball(6.4, [1, 1.15, 1]), at(cyl(3, 2), 0, 7.4, 0), at(cyl(3, 2), 0, -7.4, 0), tube([0, 8, 0], [0, 13, 0], 0.6)]), extra: () => merge([-3, 0, 3].map((y) => at(cyl(6.6 - Math.abs(y) * 0.2, 0.5, 40), 0, y, 0))) },
    { id: 'machine', color: '#ff5fa2', at: place(44, 13, 4), out: [36, 0, 0], geo: () => box(13, 26, 15, 1.6), details: [{ color: '#fffdf4', geo: () => at(box(0.6, 12, 11, 0.2), 6.6, 4.6, 0) }, { color: '#2746ff', geo: () => merge([-3.4, 0, 3.4].map((z) => at(box(0.6, 4, 2, 0.2), 7, 6, z))) }] },
  ],
  moves: [
    { on: 'idle', part: 'lantern', sway: { rot: [0, 0, 9] }, period: 2.2 },
    { on: 'toggle', part: 'door', to: { rot: [0, 74, 0] }, spring: { stiffness: 120, damping: 9 } },
    { on: 'toggle', part: ['white', 'red'], to: { rot: [44, 0, 0] } },
    { on: 'kick', part: 'sign', kick: { rot: [0, 700, 0] } },
    { on: 'kick', part: 'machine', kick: { rot: [90, 0, 90] } },
    { on: 'kick', part: null, hit: ['walls', 'roof', 'ground', 'window'], kick: { pos: [0, 170, 0] } },
  ],
}
