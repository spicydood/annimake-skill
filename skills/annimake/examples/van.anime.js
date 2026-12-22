import { at, ball, both, box, cyl, extrude, lathe, merge, place, rrect, tube } from 'annimake/shapes'

// the side outline looks along +X: x here is the van's length
const side = (y0, y1) => rrect(112, y1 - y0, 10, 0, (y0 + y1) / 2)
const wheels = (x) => [-34, 34].map((z) => [x, z])
export default {
  name: 'van', title: 'Camper van', ground: '#ffd21f',
  view: { yaw: -36, tilt: 18 },
  parts: [
    { id: 'lower', color: '#ff6a3d', out: [0, 0, 0], geo: () => extrude([...rrect(112, 28, 8, 0, 14)], 46, 3) },
    { id: 'upper', color: '#fffdf4', at: place(0, 26, 0), out: [0, 28, 0], geo: () => extrude([[-54, 0], [54, 0], [52, 10], [46, 25], [40, 28], [-46, 28], [-52, 25], [-54, 10]], 44, 3),
      details: [{ color: '#8fd3ff', geo: () => merge([...[-40, -18, 4].map((x) => at(box(18, 13, 0.6, 2.5), x, 13, 22)), ...[-40, -18, 4].map((x) => at(box(18, 13, 0.6, 2.5), x, 13, -22)), at(box(20, 13, 0.6, 2.5), 28, 13, 22), at(box(20, 13, 0.6, 2.5), 28, 13, -22), at(box(1.2, 12, 34, 0.5), 49.2, 17.4, 0, { rz: 21.8 })]) }] },
    { id: 'roof', color: '#ff6a3d', at: place(-6, 56, 0), pivot: [-34, 0, 0], out: [0, 52, 0], geo: () => box(70, 5, 34, 2.4) },
    { id: 'rack', color: '#37b6c9', at: place(-8, 60.6, 0), pivot: [-32, -5, 0], out: [0, 78, 0], geo: () => merge([box(48, 5, 13, 2.5), at(box(3, 7, 15, 1), -10, 0, 0), at(box(3, 7, 15, 1), 12, 0, 0)]) },
    ...[['front', 34], ['rear', -34]].map(([k, x]) => ({ id: `${k}Wheels`, color: '#23252b', at: place(x, 2, 0), out: [k === 'front' ? 10 : -10, -26, 0], geo: () => merge([1, -1].map((s) => at(lathe([[0, 0], [10, 0], [12.5, 2], [12.5, 7], [10, 9], [0, 9]], 40), 0, 0, s * 15, { rx: s * 90 }))), details: [{ color: '#f4f4f1', geo: () => merge([1, -1].map((s) => at(cyl(6.4, 0.6, 32), 0, 0, s * 24.2, { rx: 90 }))) }] })),
    { id: 'lamps', color: '#fff3b0', at: place(56, 17, 0), out: [26, 0, 0], geo: () => merge([13, -13].map((z) => at(lathe([[0, 0], [6, 0], [6, 2], [4, 3.4], [0, 4]], 32), 0, 0, z, { rz: -90 }))) },
    { id: 'bumpers', color: '#d9dce0', at: place(0, 4, 0), out: [0, -14, 0], geo: () => both(box(5, 6, 46, 2.4).translate(57, 0, 0)) },
    { id: 'door', color: '#ff8a5c', at: place(-7, 14, 23), out: [0, 0, 26], geo: () => box(38, 20, 2, 0.9), extra: () => at(box(6, 1.4, 0.8, 0.3), 14, 5, 1.2) },
  ],
  moves: [
    { on: 'idle', part: ['lower', 'upper', 'roof', 'rack', 'lamps', 'bumpers', 'door'], sway: { pos: [0, 0.7, 0] }, period: 0.5 },
    { on: 'idle', part: ['frontWheels', 'rearWheels'], spin: [0, 0, -240] },
    { on: 'toggle', part: 'door', to: { pos: [-34, 0, 4] } },
    { on: 'toggle', part: ['roof', 'rack'], to: { rot: [0, 0, 20] }, spring: { stiffness: 140, damping: 10 } },
    { on: 'kick', part: null, hit: ['lower', 'upper', 'lamps', 'frontWheels', 'rearWheels'], kick: { pos: [0, 170, 0], rot: [0, 0, 110] } },
  ],
}
