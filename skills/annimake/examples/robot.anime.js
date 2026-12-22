import { at, ball, both, box, capsule, cog, cyl, extrude, merge, place, rrect, star, tube } from 'annimake/shapes'

export default {
  name: 'robot', title: 'Tin robot', ground: '#ff5fa2',
  view: { yaw: -24, tilt: 10 },
  parts: [
    { id: 'body', color: '#37b6c9', out: [0, 0, 0], geo: () => box(46, 44, 32, 5) },
    { id: 'panel', color: '#fffdf4', at: place(0, 2, 16.6), out: [0, 0, 30], geo: () => extrude(rrect(32, 26, 3), 2.4, 0.5), details: [{ color: '#ff3b1f', geo: () => at(cyl(4, 0.6), -8, 5, 1.4, { rx: 90 }) }, { color: '#ffd21f', geo: () => at(cyl(4, 0.6), 3, 5, 1.4, { rx: 90 }) }, { geo: () => merge([-3, -7].map((y) => at(box(22, 1.6, 0.6, 0.2), 0, y, 1.4))) }] },
    { id: 'head', color: '#d9dce0', at: place(0, 38, 0), out: [0, 34, 0], geo: () => merge([box(36, 26, 28, 5), at(cyl(8, 8), 0, -15, 0)]) },
    { id: 'eyes', color: '#ffd21f', at: place(0, 41, 14.4), out: [0, 34, 24], geo: () => both(at(cyl(5.6, 3), 8.5, 0, 0, { rx: 90 })), extra: () => merge([8.5, -8.5].map((x) => at(cyl(2.4, 0.6), x, 0, 1.8, { rx: 90 }))) },
    { id: 'mouth', color: '#23252b', at: place(0, 31, 14.2), out: [0, 30, 20], geo: () => box(18, 4, 1.6, 0.8), details: [{ color: '#fffdf4', geo: () => merge([-6, -2, 2, 6].map((x) => at(box(1, 4, 0.5, 0.1), x, 0, 1))) }] },
    { id: 'antenna', color: '#ff3b1f', at: place(0, 51, 0), pivot: [0, 0, 0], out: [0, 58, 0], geo: () => merge([tube([0, 0, 0], [0, 12, 0], 1.3), at(ball(4), 0, 14, 0)]) },
    ...[['armL', -1], ['armR', 1]].map(([id, s]) => ({ id, color: '#ff8a1f', at: place(s * 24, 14, 0), pivot: [0, 0, 0], out: [s * 28, 0, 0], geo: () => merge([at(cyl(6, 6), s * 2, 0, 0, { rz: 90 }), at(capsule(4.6, 30), s * 6.4, -11, 0), at(extrude([[-7, 0], [-7, -9], [-3.4, -11], [-3.4, -4], [3.4, -4], [3.4, -11], [7, -9], [7, 0]], 7, 1), s * 6.4, -24, 0, { ry: 90 })]) })),
    ...[['legL', -1], ['legR', 1]].map(([id, s]) => ({ id, color: '#d9dce0', at: place(s * 11, -21, 0), pivot: [0, 0, 0], out: [s * 8, -30, 0], geo: () => merge([at(box(11, 20, 12, 2.4), 0, -10, 0), at(box(16, 8, 23, 3), 0, -21, 3)]) })),
    { id: 'windup', color: '#ffd21f', at: place(0, 2, -16), pivot: [0, 0, 0], out: [0, 0, -34], geo: () => merge([at(cyl(2, 10), 0, 0, -4, { rx: 90 }), both(at(extrude(rrect(14, 11, 5), 3, 0.8), 8, 0, -10))]) },
  ],
  moves: [
    { on: 'idle', part: 'windup', spin: [0, 0, 90] },
    { on: 'idle', part: 'antenna', sway: { rot: [0, 0, 9] }, period: 1.3 },
    { on: 'toggle', part: 'armR', to: { rot: [-150, 0, 0] }, hit: ['armR', 'body', 'head', 'panel', 'eyes'], spring: { stiffness: 120, damping: 8 } },
    { on: 'kick', part: 'head', kick: { rot: [0, 420, 0] }, hit: ['head', 'eyes', 'mouth', 'antenna'] },
    { on: 'kick', part: ['eyes', 'mouth'], kick: { pos: [0, 0, 60] }, hit: ['head', 'eyes', 'mouth'] },
    { on: 'drag', part: 'armL', rot: [0.8, 0, 0], limit: [-170, 60] },
    { on: 'kick', part: null, hit: ['legL', 'legR'], kick: { pos: [0, 260, 0] } },
  ],
}
