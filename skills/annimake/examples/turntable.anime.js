import { at, box, cyl, lathe, merge, place, ring, sweep } from 'annimake/shapes'

export default {
  name: 'turntable', title: 'Record player', ground: '#ff9a3d',
  view: { yaw: -30, tilt: 36 },
  parts: [
    { id: 'plinth', color: '#8a4b2a', out: [0, 0, 0], geo: () => box(118, 16, 88, 4) },
    { id: 'deck', color: '#f4f4f1', at: place(0, 9, 0), out: [0, 16, 0], geo: () => box(112, 3, 82, 2) },
    { id: 'feet', color: '#23252b', at: place(0, -10, 0), out: [0, -22, 0], geo: () => merge([[-46, -32], [46, -32], [-46, 32], [46, 32]].map(([x, z]) => at(cyl(6, 6), x, 0, z))) },
    { id: 'platter', color: '#c9ccd2', at: place(-16, 11, 0), out: [0, 30, 0], geo: () => lathe([[0, 0], [36, 0], [36, 4], [0, 4]], 72) },
    { id: 'record', color: '#1c1d22', at: place(-16, 15.4, 0), out: [0, 50, 0], land: [90, 0, 0], geo: () => lathe([[0, 0], [34, 0], [34, 1.6], [0, 1.6]], 72),
      details: [...[31, 27, 23, 19].map((r) => ({ color: '#4a4c55', geo: () => at(ring(r - 0.4, r, 0.3, 72), 0, 1.6, 0) })), { color: '#ff3b1f', geo: () => at(cyl(11.5, 0.5, 40), 0, 1.7, 0) }, { color: '#ffd21f', geo: () => at(box(14, 0.4, 3, 0.2), 0, 2.1, -4) }] },
    { id: 'pin', color: '#c9ccd2', at: place(-16, 18, 0), out: [0, 62, 0], geo: () => cyl(1.4, 5) },
    { id: 'arm', color: '#c9ccd2', at: place(42, 17, -26), pivot: [0, 0, 0], out: [0, 44, 0], geo: () => merge([cyl(7, 9), at(cyl(4.4, 6), 0, 6, 0), sweep([[0, 7, -12], [0, 7, 10], [-3, 7, 34], [-14, 5, 48]], 1.7), at(cyl(5, 8), 0, 7, -12, { rx: 90 }), at(box(7, 4, 11, 1), -16, 4, 51, { ry: -48 })]) },
    { id: 'knob', color: '#ff3b1f', at: place(46, 13, 28), out: [0, 28, 0], geo: () => cyl(6, 6), details: [{ color: '#ffffff', geo: () => at(box(1.4, 0.4, 5, 0.2), 0, 3.2, 2.6) }] },
  ],
  moves: [
    { on: 'idle', part: ['record'], spin: [0, -110, 0] },
    { on: 'toggle', part: 'arm', to: { rot: [0, 24, 0] }, spring: { stiffness: 60, damping: 12 } },
    { on: 'kick', part: 'record', hit: ['record', 'platter'], kick: { rot: [0, 2600, 0] } },
    { on: 'drag', part: 'knob', rot: [0, 1, 0], limit: [-140, 140] },
  ],
}
