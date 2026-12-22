import { around, at, ball, cyl, extrude, flow, lathe, merge, place, polar, ring } from 'annimake/shapes'

const prof = [[0, 0], [12, 0], [17, 12], [19.5, 30], [18.5, 48], [15.5, 62]]
export default {
  name: 'rocket', title: 'Rocket', ground: '#2b1f5c',
  view: { yaw: -26, tilt: 14, roll: -14 },
  parts: [
    { id: 'hull', color: '#fffdf4', out: [0, 0, 0], geo: () => lathe([...prof, [0, 62]]) },
    { id: 'nose', color: '#ff3b1f', at: place(0, 62, 0), out: [0, 34, 0], geo: () => lathe([[0, 0], [15.5, 0], [12, 11], [7, 20], [2, 27], [0, 28.4]]) },
    { id: 'band', color: '#2746ff', at: place(0, 12, 0), out: [0, -10, 0], geo: () => lathe([[0, 0], [17.8, 0], [18.8, 8], [0, 8]]) },
    { id: 'window', color: '#ffd21f', at: place(0, 42, 17.6), out: [0, 0, 26], geo: () => at(ring(6, 9, 4), 0, 0, 0, { rx: 90 }), details: [{ color: '#8fd3ff', geo: () => at(cyl(6.2, 0.6), 0, 0, 2.6, { rx: 90 }) }, { color: '#ffffff', geo: () => at(cyl(1.6, 0.6), -2, 2.4, 3.1, { rx: 90 }) }] },
    ...[60, 180, 300].map((a, i) => ({ id: `fin${i + 1}`, color: '#ff3b1f', at: place(...polar(14, a, 6), { ry: a - 90 }), out: polar(28, a, -8), geo: () => extrude(flow([[0, 16], [10, 8], [19, -8], [19, -22], [10, -14], [0, -6]]), 4, 1.2) })),
    { id: 'nozzle', color: '#3a3d45', at: place(0, -9, 0), out: [0, -24, 0], geo: () => lathe([[0, 0], [12, 0], [8, 9], [0, 9]]) },
    { id: 'flame', color: '#ff8a1f', at: place(0, -9, 0), pivot: [0, 0, 0], out: [0, -44, 0], geo: () => lathe([[0, 0], [9, 0], [10, -8], [6, -20], [0, -32]]) },
    { id: 'core', color: '#ffe14a', at: place(0, -9, 3), pivot: [0, 0, 0], out: [0, -44, 14], geo: () => lathe([[0, 0], [6, 0], [7.4, -6], [4, -14], [0, -21]]) },
  ],
  moves: [
    { on: 'idle', part: ['flame', 'core'], sway: { rot: [0, 0, 5], pos: [0, 1.6, 0] }, period: 0.34 },
    { on: 'idle', part: null, sway: { pos: [0, 2.4, 0] }, period: 2.2 },
    { on: 'kick', part: null, kick: { pos: [0, 420, 0], rot: [0, 700, 0] } },
    { on: 'press', part: ['flame', 'core'], hit: ['hull', 'nose', 'band', 'window', 'fin1', 'fin2', 'fin3', 'nozzle', 'flame'], to: { scale: 1.6 } },
  ],
}
