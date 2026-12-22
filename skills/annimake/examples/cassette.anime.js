import { around, at, box, circle, cog, cyl, extrude, merge, place, rrect } from 'annimake/shapes'

const hubs = [-21, 21], shellHoles = hubs.map((x) => circle(7, 32, x, 4))
const reel = (x, r) => ({ geo: () => merge([at(cyl(r, 4, 56), 0, 0, 0, { rx: 90 }), at(extrude(cog(6, 7.4, 6), 7, 0.4, [circle(4.2, 24)]), 0, 0, 0)]), at: place(x, 4, 0) })
export default {
  name: 'cassette', title: 'Cassette', ground: '#ffd21f',
  view: { yaw: -26, tilt: 14, roll: -6 },
  parts: [
    { id: 'back', color: '#f4f4f1', at: place(0, 0, -5), out: [0, 0, -38], geo: () => extrude(rrect(104, 66, 5), 5, 1) },
    { id: 'left', color: '#5b3a2a', ...reel(-21, 17), out: [0, 0, 0] },
    { id: 'right', color: '#5b3a2a', ...reel(21, 11), out: [0, 0, 0] },
    { id: 'front', color: '#f4f4f1', at: place(0, 0, 5), out: [0, 0, 38], land: [0, 0, 0], geo: () => extrude(rrect(104, 66, 5), 5, 1, [rrect(24, 12, 3, 0, 4), ...shellHoles]) },
    { id: 'label', color: '#2746ff', at: place(0, 5, 8.2), out: [0, 0, 66], land: [0, 0, 0], geo: () => extrude(rrect(90, 42, 3), 1.4, 0.3, [rrect(64, 17, 8, 0, -1)]),
      details: [{ color: '#ffffff', geo: () => at(box(78, 6, 0.5, 0.2), 0, 14, 0.7) }, { color: '#ff4b2b', geo: () => at(box(82, 2.4, 0.5, 0.2), 0, -14, 0.7) }, { color: '#ffd21f', geo: () => at(box(82, 2.4, 0.5, 0.2), 0, -17.4, 0.7) }] },
    { id: 'foot', color: '#d5d5cf', at: place(0, -26, 0), out: [0, -24, 0], geo: () => extrude([[-34, -7], [34, -7], [30, 7], [-30, 7]], 18, 1), details: [{ geo: () => merge([-22, -8, 8, 22].map((x) => at(cyl(2.2, 0.6), x, -1, 9.2, { rx: 90 }))) }] },
    { id: 'screws', color: '#9a9aa0', at: place(0, 0, 8), out: [0, 0, 90], geo: () => merge([[-47, 28], [47, 28], [-47, -28], [47, -28]].map(([x, y]) => at(cyl(2.4, 2), x, y, 0, { rx: 90 }))) },
  ],
  moves: [
    { on: 'idle', part: ['left', 'right'], spin: [0, 0, -70] },
    { on: 'kick', part: ['left', 'right'], hit: ['front', 'label', 'left', 'right', 'back'], kick: { rot: [0, 0, 1500] } },
  ],
}
