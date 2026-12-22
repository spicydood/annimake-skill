import { at, ball, both, box, cyl, extrude, flow, lathe, merge, place, rrect } from 'annimake/shapes'

const shell = [[0, 26], [34, 28], [54, 20], [64, -6], [66, -34], [54, -42], [40, -28], [26, -14], [0, -14], [-26, -14], [-40, -28], [-54, -42], [-66, -34], [-64, -6], [-54, 20], [-34, 28]]
const stick = () => merge([lathe([[0, 0], [4, 0], [4, 7], [8.5, 9], [8.5, 11.5], [7, 12.4], [0, 11]], 40)])
const flat = (g, x, y, z) => at(g, x, y, z)
export default {
  name: 'gamepad', title: 'Gamepad', ground: '#7b5cff',
  view: { yaw: -22, tilt: 48 },
  parts: [
    { id: 'shell', color: '#f4f4f1', out: [0, 0, 0], geo: () => at(extrude(flow(shell), 20, 5), 0, 0, 0, { rx: -90 }) },
    { id: 'grips', color: '#23252b', at: place(0, -3, 0), out: [0, -26, 0], geo: () => at(extrude(flow(shell.map(([x, y]) => [x * 1.03, y * 1.03])), 12, 4), 0, 0, 0, { rx: -90 }) },
    { id: 'pad', color: '#23252b', at: place(-36, 11, -10), out: [0, 34, 0], geo: () => merge([box(22, 5, 7.4, 1.4), box(7.4, 5, 22, 1.4)]) },
    ...[['a', 0, 9, '#19c37d'], ['b', 9, 0, '#ff3b1f'], ['x', -9, 0, '#2746ff'], ['y', 0, -9, '#ffd21f']].map(([id, x, z, color]) => ({ id, color, at: place(37 + x, 11, -10 + z), out: [0, 40, 0], geo: () => merge([cyl(4.6, 5), at(ball(4.6, [1, 0.3, 1]), 0, 2.5, 0)]) })),
    { id: 'stickL', color: '#23252b', at: place(-17, 9, 8), pivot: [0, 0, 0], out: [0, 52, 0], geo: stick },
    { id: 'stickR', color: '#23252b', at: place(17, 9, 8), pivot: [0, 0, 0], out: [0, 52, 0], geo: stick },
    { id: 'middle', color: '#ff3b1f', at: place(0, 10.6, -12), out: [0, 26, 0], geo: () => merge([at(extrude(rrect(22, 10, 3), 2.6, 0.6), 0, 0, 0, { rx: -90 })]) },
    { id: 'bumpers', color: '#4a4d57', at: place(0, 2, -25), out: [0, 0, -30], geo: () => both(at(box(32, 9, 9, 3.5), 40, 0, 0, { ry: -8 })) },
  ],
  moves: [
    ...['a', 'b', 'x', 'y'].map((part) => ({ on: 'press', part, to: { pos: [0, -2.6, 0] } })),
    { on: 'press', part: 'pad', to: { rot: [0, 0, 9], pos: [0, -1, 0] } },
    { on: 'drag', part: 'stickL', rot: [0, 0, -0.5], limit: [-28, 28] },
    { on: 'drag', part: 'stickR', rot: [0.5, 0, 0], limit: [-28, 28] },
    { on: 'kick', part: ['a', 'b', 'x', 'y'], hit: ['middle', 'shell'], kick: { pos: [0, 130, 0] } },
  ],
}
