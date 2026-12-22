import { around, at, box, cyl, extrude, flow, lathe, merge, place, torus, tube } from 'annimake/shapes'

const cage = (z, bulge) => merge([at(torus(34, 1.3), 0, 0, 0, { rx: 90 }), at(torus(20, 0.8), 0, 0, bulge * 0.8, { rx: 90 }), at(cyl(7, 2.4), 0, 0, bulge, { rx: 90 }), ...Array.from({ length: 18 }, (_, i) => { const a = (i * Math.PI) / 9, c = Math.cos(a), s = Math.sin(a); return [tube([34 * c, 34 * s, 0], [20 * c, 20 * s, bulge * 0.8], 0.6, 6), tube([20 * c, 20 * s, bulge * 0.8], [6 * c, 6 * s, bulge], 0.6, 6)] }).flat()])
export default {
  name: 'fan', title: 'Desk fan', ground: '#8fd3ff',
  view: { yaw: -30, tilt: 10 },
  parts: [
    { id: 'base', color: '#f4f4f1', at: place(0, -58, -8), out: [0, -26, 0], geo: () => lathe([[0, 0], [26, 0], [27, 3], [22, 7], [6, 9], [5, 24], [0, 24]]) },
    { id: 'buttons', color: '#ff3b1f', at: place(0, -51.6, 11), out: [0, -20, 22], geo: () => merge([-9, 0, 9].map((x) => at(box(6, 3, 5, 1), x, 0, 0, { rx: 24 }))) },
    { id: 'motor', color: '#f4f4f1', at: place(0, 0, -14), out: [0, 0, -40], geo: () => merge([at(lathe([[0, 0], [9, 0], [12, 4], [12, 18], [0, 18]]), 0, 0, -8, { rx: 90 }), at(cyl(4.6, 36), 0, -18, -3)]) },
    { id: 'back', color: '#d9dce0', at: place(0, 0, -1), out: [0, 0, -14], crease: false, geo: () => cage(0, -7) },
    { id: 'blades', color: '#ff8a1f', at: place(0, 0, 2), pivot: [0, 0, 0], out: [0, 0, 18], geo: () => merge([at(cyl(6, 7), 0, 0, 0, { rx: 90 }), ...[0, 120, 240].map((a) => at(at(extrude(flow([[2, 0], [9, 13], [13, 26], [4, 31], [-8, 27], [-9, 12]]), 1.8, 0.6), 0, 0, 0, { ry: 18 }), 0, 0, 0, { rz: a }))]) },
    { id: 'front', color: '#d9dce0', at: place(0, 0, 5), out: [0, 0, 52], crease: false, geo: () => cage(0, 7) },
  ],
  moves: [
    { on: 'idle', part: 'blades', spin: [0, 0, -260] },
    { on: 'kick', part: 'blades', kick: { rot: [0, 0, -4200] }, hit: ['front', 'back', 'blades', 'motor', 'buttons'] },
    { on: 'press', part: 'buttons', hit: ['buttons', 'front', 'blades'], to: { pos: [0, -1.4, 0] } },
    { on: 'kick', part: null, hit: ['base'], kick: { rot: [0, 200, 0] } },
  ],
}
