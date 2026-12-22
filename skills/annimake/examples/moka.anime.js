import { at, ball, box, cone, cyl, extrude, flow, lathe, merge, place, sweep } from 'annimake/shapes'

const oct = (profile) => lathe(profile, 8)
export default {
  name: 'moka', title: 'Moka pot', ground: '#ff9ac2',
  view: { yaw: -38, tilt: 16 },
  parts: [
    { id: 'boiler', color: '#cfd3da', out: [0, -34, 0], geo: () => oct([[0, 0], [30, 0], [31, 3], [25, 34], [0, 34]]) },
    { id: 'valve', color: '#ffb01f', at: place(-24, 16, 14, { ry: -58, rx: 90 }), out: [-30, -34, 18], geo: () => merge([cyl(3.4, 9, 6), at(cyl(2, 6), 0, 5, 0)]) },
    { id: 'collar', color: '#8d929c', at: place(0, 34, 0), out: [0, -6, 0], geo: () => lathe([[0, 0], [25, 0], [25, 6], [0, 6]], 48) },
    { id: 'pot', color: '#cfd3da', at: place(0, 40, 0), out: [0, 22, 0], geo: () => merge([oct([[0, 0], [23, 0], [30, 42], [28, 42], [21.5, 3], [0, 3]]), at(extrude([[0, 0], [15, 13], [0, 13]], 14, 1), 25, 28, 0)]) },
    { id: 'lid', color: '#cfd3da', at: place(0, 82, 0), pivot: [-30, 0, 0], out: [0, 52, 0], geo: () => oct([[0, 0], [31, 0], [31, 2.6], [8, 13], [0, 13]]) },
    { id: 'knob', color: '#1f2026', at: place(0, 95, 0), pivot: [-30, -13, 0], out: [0, 66, 0], geo: () => lathe([[0, 0], [3, 0], [3, 3], [6, 6], [6, 11], [0, 13]], 24) },
    { id: 'handle', color: '#1f2026', at: place(-28, 62, 0), out: [-34, 22, 0], geo: () => merge([box(9, 9, 10, 2).translate(-1, 13, 0), extrude(flow([[-4, 18], [-28, 17], [-31, 8], [-27, -26], [-20, -27], [-22, 2], [-18, 9], [-4, 9]]), 9, 2)]) },
  ],
  moves: [
    { on: 'toggle', part: ['lid', 'knob'], to: { rot: [0, 0, 74] }, spring: { stiffness: 140, damping: 11 } },
    { on: 'kick', part: null, hit: ['boiler', 'pot', 'handle', 'collar', 'valve'], kick: { rot: [0, 0, -160] } },
  ],
}
