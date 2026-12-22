import { at, ball, both, box, capsule, circle, cyl, dome, extrude, lathe, merge, place, rrect, star, sweep, tube } from 'annimake/shapes'

const flat = { rx: -90 } // lays an extrude down, face up
const egg = (r, s) => ball(r, s, 20) // the toys are small: fewer facets

// Plush toys. Each is built round the middle of its head, facing +Z: body, ink marks, colour marks.
const bear = {
  body: () => merge([egg(7.5, [1.08, 0.96, 0.96]), both(at(egg(3, [1, 1, 0.7]), 5.8, 6, 0)), at(egg(6.6, [1, 1.05, 0.95]), 0, -11, 0), both(at(capsule(2.4, 9), 6.4, -9, 2, { rz: 38 })), both(at(egg(3, [1, 1, 1.3]), 4, -16.5, 3.6))]),
  ink: () => merge([both(at(egg(1.15), 3.3, 1.2, 6.5)), at(egg(1.3, [1.2, 0.8, 0.8]), 0, -0.4, 9.3)]),
  mark: () => merge([at(egg(3.2, [1.15, 0.85, 0.8]), 0, -1.9, 6.7), both(at(egg(1.7, [1, 1, 0.5]), 5.9, 6.1, 1.6))]),
}
const bunny = {
  body: () => merge([egg(7, [1.05, 0.96, 0.95]), both(at(egg(2.5, [1, 3.2, 0.7]), 3.4, 11.5, -0.5, { rz: -10 })), at(egg(6, [1, 1.1, 0.95]), 0, -11, 0), both(at(egg(3, [1, 1, 1.3]), 4, -16, 3.6))]),
  ink: () => merge([both(at(egg(1.1), 3, 0.8, 6.1)), at(egg(0.9, [1.3, 0.8, 0.8]), 0, -1.4, 6.6)]),
  mark: () => merge([both(at(egg(1.4, [1, 4, 0.4]), 3.5, 11.5, 1.1, { rz: -10 })), both(at(egg(1.3, [1.2, 0.8, 0.5]), 4.8, -1.8, 5))]),
}
const duck = {
  body: () => merge([egg(6.8), at(egg(8, [1, 0.85, 1.15]), 0, -9.5, -2), both(at(egg(4, [0.4, 0.8, 1.2]), 8, -9, -2)), at(egg(1.8, [0.7, 1.4, 0.7]), 0, 7, 0)]),
  ink: () => both(at(egg(1.1), 3, 1.6, 6)),
  mark: () => at(egg(3, [1.25, 0.5, 1.1]), 0, -1.2, 7.4),
}
/** one kind of toy, several times: seats are [x, y, z, { rx, ry, rz }] */
const pile = (toy, seats) => {
  const all = (k) => () => merge(seats.map(([x, y, z, r]) => at(toy[k](), x, y, z, r)))
  return { geo: all('body'), extra: all('ink'), mark: all('mark') }
}
const bears = pile(bear, [[-24, 56, 12, { ry: 2, rz: 10 }], [8, 55, 16, { ry: 10, rz: -7 }], [6, 61, -14, { ry: 12, rz: 6 }]])
const bunnies = pile(bunny, [[23, 56, 12, { ry: 16, rz: -9 }], [-25, 59, -12, { ry: 10, rz: 10 }], [22, 62, -13, { ry: 14, rz: -8 }]])
const ducks = pile(duck, [[-8, 55, 16, { ry: 4, rz: -6 }], [22, 58, -1, { ry: 40 }], [-10, 58, -14, { ry: 10, rz: 8 }]])

// n points spread evenly along an outline: the bulbs round the sign
const spread = (line, n) => {
  const seg = line.map((p, i) => { const q = line[(i + 1) % line.length]; return [p, q, Math.hypot(q[0] - p[0], q[1] - p[1])] }), all = seg.reduce((s, x) => s + x[2], 0)
  return Array.from({ length: n }, (_, i) => { let d = (i / n) * all; for (const [p, q, l] of seg) { if (d <= l) return [p[0] + (q[0] - p[0]) * (d / l), p[1] + (q[1] - p[1]) * (d / l)]; d -= l } return line[0] })
}

const X = -14 // where the claw waits, along its rail
const prong = (id, deg) => ({
  id, color: 'chrome', rides: 'claw', at: place(X, 85, 0, { ry: deg }), pivot: [0, 0, 3], out: [104, -6, 0],
  geo: () => merge([sweep([[0, 0, 2], [0, -1.5, 10], [0, -10.5, 13.5], [0, -20, 8.5]], [2.7, 1.6], { n: 10 }), at(egg(3.3), 0, -1.4, 9.6)]),
})

export default {
  name: 'claw', title: 'Claw machine', ground: '#ffd84a', look: 'pop',
  view: { yaw: -24, tilt: 12 },
  light: [-0.42, 0.36, 0.83], // low, so it reaches in through the window
  palette: { pink: '#ff7dbb', trim: '#fffaf2', mint: '#3fd9ae', chrome: '#d5dae4', bulb: '#ffe14a', accent: '#ff3b1f' },
  parts: [
    { id: 'base', color: 'pink', at: place(0, 24, 0), out: [0, -66, 0], geo: () => box(76, 48, 62, 9), details: [
      { color: 'trim', geo: () => at(extrude(rrect(34, 22, 6), 0.8, 0.2), 0, -4, 31.2) },
      { geo: () => at(extrude(rrect(28, 16, 4), 0.8, 0.2), 0, -4, 31.6) },
      { color: 'trim', geo: () => merge([-14, 0, 14].map((z) => at(extrude(star(5, 2.6, 5.4), 0.8, 0.2), 38.2, -2, z, { ry: 90 }))) },
    ] },
    // the white moulding: sill, corner posts, back wall, rail, and the shelf the controls stand on
    { id: 'frame', color: 'trim', out: [0, 0, 0], geo: () => merge([
      at(extrude(rrect(80, 66, 12), 6, 1.6), 0, 47, 0, flat),
      ...[-1, 1].flatMap((x) => [-1, 1].map((z) => at(cyl(3.3, 64), x * 33, 80, z * 26))),
      at(box(64, 64, 3, 1), 0, 80, -27),
      at(box(66, 3.4, 5, 1), 0, 98.5, 0), ...[-33, 33].map((x) => at(box(4, 4, 52, 1), x, 98.5, 0)),
      at(extrude(rrect(58, 24, 8), 7, 1.6), 0, 45.5, 39, { rx: -78 }),
    ]), details: [{ color: '#b8f3e0', geo: () => at(box(58, 62, 0.6, 0.2), 0, 80, -25.2) }] },
    { id: 'header', color: 'pink', at: place(0, 121, 0), out: [0, 40, 0], geo: () => box(82, 24, 68, 10) },
    { id: 'sign', color: 'mint', at: place(0, 131, 34), out: [-94, 36, 0], geo: () => extrude(rrect(62, 31, 13), 6, 1.4), details: [
      { color: 'trim', geo: () => at(extrude(rrect(49, 18, 8), 0.8, 0.2), 0, 0, 3.2) },
      { color: 'pink', geo: () => merge([at(extrude(circle(5.6), 0.8, 0.2), 0, -0.8, 3.7), ...[-5, 5].map((x) => at(extrude(circle(2.6, 24), 0.8, 0.2), x, 4.2, 3.7)), ...[-15, 15].map((x) => at(extrude(star(5, 2.4, 5), 0.8, 0.2), x, 0, 3.7))]) },
      { geo: () => merge([...[-2.2, 2.2].map((x) => at(extrude(circle(0.9, 16), 0.8, 0.2), x, 0, 4.2)), at(extrude(circle(1.1, 16), 0.8, 0.2), 0, -2.4, 4.2)]) },
    ] },
    { id: 'bulbs', color: 'bulb', glow: true, line: 0.6, at: place(0, 131, 37.4), out: [104, 44, 0], geo: () => merge(spread(rrect(55.5, 24.5, 10.5), 20).map(([x, y]) => at(ball(1.9, [1, 1, 1], 14), x, y, 0))) },
    { id: 'carriage', color: 'mint', at: place(X, 98.5, 0), out: [104, 40, 0], geo: () => merge([box(15, 6, 12, 1.8), at(cyl(3.6, 4), 0, -4, 0)]) },
    { id: 'claw', color: 'chrome', rides: 'carriage', at: place(X, 88, 0), pivot: [0, 10, 0], out: [104, 12, 0], geo: () => merge([lathe([[0, -5], [5, -5], [7, -2.6], [7, 2], [4.4, 5], [1.8, 6.6]], 32), tube([0, 4, 0], [0, 32, 0], 1.3)]) },
    prong('prongA', 90), prong('prongB', 210), prong('prongC', 330),
    // the prize waits inside the base, under the claw, so it comes up out of the heap wherever the claw goes down
    { id: 'prize', color: '#5ab8ff', rides: 'claw', at: place(X, 37, 0, { ry: 18 }), out: [104, -10, 0], geo: () => bear.body().scale(0.92, 0.92, 0.92), extra: () => bear.ink().scale(0.92, 0.92, 0.92), details: [{ color: '#fffaf2', geo: () => bear.mark().scale(0.92, 0.92, 0.92) }] },
    { id: 'bears', color: '#d08a4a', out: [-98, 50, 0], geo: bears.geo, extra: bears.extra, details: [{ color: '#ffe3bd', geo: bears.mark }] },
    { id: 'bunnies', color: '#c6b2ff', out: [-98, 0, 0], geo: bunnies.geo, extra: bunnies.extra, details: [{ color: '#ff9ccb', geo: bunnies.mark }] },
    { id: 'ducks', color: '#ffd21f', out: [-98, -46, 0], geo: ducks.geo, extra: ducks.extra, details: [{ color: '#ff8a1f', geo: ducks.mark }] },
    { id: 'stick', color: '#ff2f6d', at: place(-15, 49, 40, { rx: 12 }), pivot: [0, 0, 0], out: [0, -40, 16], geo: () => merge([dome(5.4, 3.4, 28), tube([0, 0, 0], [0, 12, 0], 1.6), at(ball(5), 0, 15, 0)]) },
    { id: 'button', color: 'mint', at: place(13, 49, 40, { rx: 12 }), out: [0, -34, 16], geo: () => merge([lathe([[8.6, -1], [8.6, 2.6], [7.4, 4.6], [4, 5.6], [0, 5.8]], 40)]) },
  ],
  moves: [
    { on: 'idle', part: 'claw', sway: { rot: [1.5, 0, 3] }, period: 3.4 },
    // the grab. Click: drop, close, lift with the toy. Click again: open, and it falls back in the heap
    { on: 'press', part: 'button', to: { pos: [0, -3, 0] }, spring: { stiffness: 700, damping: 30 } },
    ...[
      { part: 'claw', to: { pos: [0, -18, 0] }, spring: { stiffness: 80, damping: 14 } },
      { part: 'prize', to: { pos: [0, 32.5, 0] }, delay: 520, spring: { stiffness: 130, damping: 18 } },
      { part: ['prongA', 'prongB', 'prongC'], to: { rot: [17, 0, 0] }, delay: 440, spring: { stiffness: 260, damping: 16 } },
      { part: 'claw', to: { pos: [0, 0, 0] }, delay: 1050, spring: { stiffness: 60, damping: 12 } },
    ].map((m) => ({ on: 'toggle', hit: ['button', 'base', 'frame', 'header', 'sign', 'bulbs', 'claw', 'carriage', 'prongA', 'prongB', 'prongC', 'prize', 'bears', 'bunnies', 'ducks'], ...m })),
    // the joystick. It leans the way the claw goes; the claw swings as it stops
    { on: 'toggle', part: 'stick', to: { rot: [0, 0, -24] }, spring: { stiffness: 300, damping: 14 } },
    { on: 'toggle', part: 'carriage', hit: ['stick'], to: { pos: [18, 0, 0] }, spring: { stiffness: 60, damping: 13 } },
    { on: 'kick', part: 'claw', hit: ['stick'], delay: 120, kick: { rot: [0, 0, 90] }, spring: { stiffness: 60, damping: 5 } },
  ],
}
