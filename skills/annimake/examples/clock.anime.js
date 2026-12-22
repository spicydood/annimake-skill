import { at, ball, box, both, cyl, dome, extrude, lathe, merge, place, polar, ring, sweep, tube } from 'annimake/shapes'

const hand = (l, w) => extrude([[-w, -5], [w, -5], [w * 0.5, l], [-w * 0.5, l]], 1.6, 0.3)
export default {
  name: 'clock', title: 'Alarm clock', ground: '#a6e8d0',
  view: { yaw: -26, tilt: 12 },
  parts: [
    { id: 'case', color: '#ff3b1f', out: [0, 0, 0], geo: () => at(lathe([[0, -12], [30, -12], [36, -7], [36, 9], [0, 9]]), 0, 0, 0, { rx: 90 }) },
    { id: 'face', color: '#fffdf4', at: place(0, 0, 9), out: [0, 0, 26], geo: () => at(cyl(33, 2, 64), 0, 0, 0, { rx: 90 }),
      extra: () => merge(Array.from({ length: 12 }, (_, i) => at(box(i % 3 ? 1.6 : 3, i % 3 ? 4 : 7, 0.6, 0.2), ...((a) => [27 * Math.sin(a), 27 * Math.cos(a), 1.2])((i * Math.PI) / 6), { rz: -i * 30 }))) },
    { id: 'rim', color: '#d9dce0', at: place(0, 0, 8), out: [0, 0, 74], geo: () => at(ring(32, 37, 6), 0, 0, 0, { rx: 90 }) },
    { id: 'hour', color: '#1f2026', at: place(0, 0, 11.6, { rz: 52 }), pivot: [0, 0, 0], out: [0, 0, 40], geo: () => hand(15, 2.4) },
    { id: 'minute', color: '#1f2026', at: place(0, 0, 13.4, { rz: -58 }), pivot: [0, 0, 0], out: [0, 0, 50], geo: () => hand(24, 1.8) },
    { id: 'hub', color: '#ff3b1f', at: place(0, 0, 14.6), out: [0, 0, 62], geo: () => at(cyl(3, 3), 0, 0, 0, { rx: 90 }) },
    { id: 'bellL', color: '#ffd21f', at: place(-21, 33, 0, { rz: 32 }), pivot: [0, 0, 0], out: [-20, 30, 0], geo: () => merge([dome(15, 12), at(cyl(2, 5), 0, 13, 0)]) },
    { id: 'bellR', color: '#ffd21f', at: place(21, 33, 0, { rz: -32 }), pivot: [0, 0, 0], out: [20, 30, 0], geo: () => merge([dome(15, 12), at(cyl(2, 5), 0, 13, 0)]) },
    { id: 'hammer', color: '#d9dce0', at: place(0, 35, 0), pivot: [0, 0, 0], out: [0, 44, 0], geo: () => merge([cyl(1.4, 14).translate(0, 6, 0), at(cyl(4, 9), 0, 14, 0, { rz: 90 })]) },
    { id: 'feet', color: '#d9dce0', out: [0, -20, 0], geo: () => both(merge([tube([19, -29, 0], [27, -44, 4], 2.6), at(ball(3.6), 27, -44, 4)])) },
  ],
  moves: [
    { on: 'idle', part: 'minute', spin: [0, 0, -40] },
    { on: 'idle', part: 'hour', spin: [0, 0, -3.3] },
    { on: 'kick', part: 'hammer', kick: { rot: [0, 0, 1400] }, hit: ['bellL', 'bellR', 'hammer', 'case', 'face', 'rim'] },
    { on: 'kick', part: 'bellL', kick: { rot: [0, 0, 330] }, hit: ['bellL', 'bellR', 'hammer', 'case', 'face', 'rim'], delay: 60 },
    { on: 'kick', part: 'bellR', kick: { rot: [0, 0, -330] }, hit: ['bellL', 'bellR', 'hammer', 'case', 'face', 'rim'], delay: 130 },
  ],
}
