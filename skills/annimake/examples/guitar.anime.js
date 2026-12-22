import { at, both, box, circle, cyl, extrude, flow, lathe, merge, place, tube } from 'annimake/shapes'

// the half outline, bottom to top: wide lower bout, tight waist, smaller shoulders
const HALF = [[14, -51], [30, -42], [35, -27], [29.5, -13], [23, -3], [22.5, 5], [24.5, 13], [19, 22], [9, 24.8]]
const outline = (g = 0) => { const pts = [[0, -52 - g], ...HALF.map(([x, y]) => [x + g, y + (y < -14 ? -g : g) * 0.6]), [0, 24.5 + g * 0.6]]; return flow([...pts, ...pts.slice(1, -1).reverse().map(([x, y]) => [-x, y])], 120) }
const HOLE = [0, 2], TOP = 10 // the sound hole's centre; the depth of the top's face
const disc = (r0, r1, h) => at(lathe([[r0, 0], [r1, 0], [r1, h], [r0, h], [r0, 0]], 56), ...HOLE, 0, { rx: 90 })
const NUT = 58, SADDLE = -29, xs = [-6, -3.6, -1.2, 1.2, 3.6, 6] // six strings
const stringIds = xs.map((_, i) => 's' + (i + 1))

export default {
  name: 'guitar', title: 'Acoustic guitar', look: 'cel', ground: '#2f7fd6',
  view: { yaw: -30, tilt: 10, roll: -16 },
  parts: [
    { id: 'body', color: '#a9501f', out: [34, 0, -80], geo: () => extrude(outline(), 17, 1.4), details: [{ color: '#2a1710', geo: () => at(cyl(10.5, 0.6, 48), ...HOLE, 8.6, { rx: 90 }) }] },
    { id: 'top', color: '#f6bd6a', at: place(0, 0, 9), out: [0, 0, 0], geo: () => extrude(outline(0.9), 2.4, 0.5, [circle(9, 48, ...HOLE)]),
      details: [{ color: '#8c3a17', geo: () => at(disc(10.4, 13.4, 0.3), 0, 0, 1.2) }, { color: '#fff1d6', geo: () => at(disc(11.4, 12.4, 0.3), 0, 0, 1.4) }] },
    { id: 'guard', color: '#7a2c1a', at: place(0, 0, TOP + 0.6), out: [52, -34, 20], geo: () => extrude(flow([[14.6, 3], [14, -4], [11, -9], [10.5, -15], [14, -21], [22, -20], [23, -10], [18, -2]]), 1, 0.3) },
    { id: 'bridge', color: '#6b3322', at: place(0, -31, TOP + 1.4), out: [0, -36, 30], geo: () => merge([box(29, 7, 3, 1.2)]), details: [{ color: '#fff1d6', geo: () => at(box(16, 1.2, 1, 0.3), 0, 2, 1.5) }] },
    { id: 'neck', color: '#c9702c', out: [34, 34, -30], geo: () => at(box(13, 44, 6, 2.6), 0, 39, 8) },
    { id: 'board', color: '#6b3322', out: [0, 34, 10], geo: () => at(box(15.5, 45, 2.4, 0.5), 0, 36.5, 12),
      details: [{ color: '#fff1d6', geo: () => merge([...[51.5, 45.4, 39.6, 34.2, 29, 24.2, 19.6].map((y) => at(box(15, 0.7, 0.6, 0.1), 0, y, 13.3)), at(box(15.5, 1.8, 1.8, 0.3), 0, NUT, 13.2), ...[42.5, 31.6, 21.9].map((y) => at(cyl(1.3, 0.5, 20), 0, y, 13.2, { rx: 90 }))]) }] },
    { id: 'headstock', color: '#a9501f', out: [0, 58, 0], geo: () => at(extrude(flow([[-7.6, 0], [-8.6, 5], [-11, 10], [-11.4, 24], [-9.4, 29], [0, 26.8], [9.4, 29], [11.4, 24], [11, 10], [8.6, 5], [7.6, 0], [0, -1]]), 5, 1), 0, 57, 9.6, { rx: -8 }),
      details: [{ color: '#fff1d6', geo: () => at(both(merge([8.5, 15.5, 22.5].map((y) => at(cyl(1.5, 1, 18), 6.4, y, 2.7, { rx: 90 })))), 0, 57, 9.6, { rx: -8 }) }] },
    { id: 'pegs', color: '#fff1d6', out: [0, 98, 0], geo: () => at(both(merge([8.5, 15.5, 22.5].flatMap((y) => [at(cyl(1.1, 7, 10), 12.5, y, 0, { rz: 90 }), at(box(5.6, 5, 3.2, 1.5), 17, y, 0)]))), 0, 57, 9.6, { rx: -8 }) },
    // a string this thin is swallowed by its own ink line, so it is a flat detail carried by a pin inside the bridge
    ...xs.map((x, i) => ({ id: stringIds[i], color: '#fff1d6', out: [-46, 0, 30], geo: () => at(cyl(0.7, 1, 10), x * 1.05, SADDLE - 1, TOP + 3, { rx: 90 }),
      details: [{ color: '#fffaf0', geo: () => tube([x * 1.05, SADDLE - 1, TOP + 3.7], [x * 0.95, NUT + 0.6, 14.6], 0.46 - i * 0.03, 8) }] })),
  ],
  moves: [
    // pulled aside while held, then let go: a stiff, barely damped spring rings like a string
    ...stringIds.map((id, i) => ({ on: 'press', part: id, hit: [...stringIds, 'top', 'body', 'board', 'bridge', 'guard'], to: { pos: [i % 2 ? -1.8 : 1.8, 0, 0] }, spring: { stiffness: 2400, damping: 5 }, delay: i * 45 })),
    { on: 'kick', hit: ['body', 'top', 'headstock', 'pegs', 'neck'], kick: { rot: [0, 0, 60] } },
    { on: 'idle', sway: { rot: [0, 0, 2] }, period: 4 },
  ],
}
