// Worked example: a 14 x 6.5 in snare drum. 8 units to the inch; Y is the drum's axis.
// Read it as the pattern for any object: constants from the reference, one geo() per part built from the shapes
// kit, each part seated with at: place(...), and the steps' parts given a lift (its way out) and a land (the turn
// that shows it flat and face-on).
import { around, at, box, cyl, lathe, merge, place, polar } from 'annimake/shapes'

const R = 56, H = 52, LUGS = 10, LUG_R = R + 6.5, S = 72 // shell radius and depth, lug count and line, strainer angle
const lugA = (i) => (i + 0.5) * (360 / LUGS)
const head = () => lathe([[0, 0], [R + 0.4, 0], [R + 0.9, 1.4], [0, 1.4]], 72) // film + collar, solid from r = 0

// die-cast hoop: squared flange, rolled lip, ten ears; its tension rods ride with it
const hoop = () => merge([
  lathe([[R + 0.5, 0], [R + 7, 0], [R + 7, 5.5], [R + 5.5, 7], [R + 3, 7], [R + 2, 9], [R + 0.5, 9], [R + 0.5, 0]], 72),
  around(cyl(3.4, 4.6, 14), LUGS, LUG_R, 5.2, 360 / LUGS / 2),
  around(box(4, 4.6, 6, 1), LUGS, R + 4.5, 5.2, 360 / LUGS / 2),
])
const rods = () => around(lathe([[0, 0], [1.1, 0], [1.1, 21], [2.4, 21.5], [2.4, 23.8], [0, 23.8]], 10), LUGS, LUG_R, H + 6.5 - 21, 360 / LUGS / 2, false)

export default {
  name: 'snare',
  title: 'Snare drum', look: 'pop',
  lede: 'Fourteen inches across, six and a half deep. Scroll and it comes apart, one piece at a time.',
  outro: 'Five parts, one drum.',
  ground: '#ffd9e6',
  view: { tilt: 27, roll: -7, yaw: -50, spin: 12, turn: 24 }, // three-quarter view from above, a slight dutch tilt
  parts: [
    { id: 'shell', color: '#ff3b1f', at: place(), lift: [0, -16, 0], land: [0, 0, 0], // lands as a side elevation, badge to camera
      geo: () => merge([lathe([[R - 2.5, 0], [R, 0], [R, H], [R - 2.5, H], [R - 2.5, 0]], 72),
        at(cyl(1, 1.2, 28).scale(5, 1, 8), 0, H / 2 + 4, R + 0.4, 0, 90), at(cyl(1.6, 1.4, 14), 0, H / 2 - 9, R + 0.2, 0, 90)]),
      // ink details: the drilled holes the lugs hid
      extra: () => merge(Array.from({ length: LUGS }, (_, i) => [6.5, H - 6.5].map((y) => at(cyl(0.9, 0.3, 10), ...polar(R + 0.05, lugA(i), y), lugA(i), 90))).flat()) },
    { id: 'lugs', color: '#d9dce0', at: place(), geo: () => merge(Array.from({ length: LUGS }, (_, i) => {
      const a = lugA(i), [x, , z] = polar(LUG_R, a), L = H - 10
      return merge([at(lathe([[0, 0], [3.2, 0], [3.2, 3], [2.1, 4.5], [2.1, L - 4.5], [3.2, L - 3], [3.2, L], [0, L]], 14), x, 5, z),
        at(box(5, 4, 5, 1), ...polar(R + 2.6, a, 6.5), a), at(box(5, 4, 5, 1), ...polar(R + 2.6, a, H - 6.5), a)])
    })) },
    { id: 'batter', color: '#fffdf4', at: place(0, H, 0), lift: [0, 26, 0], land: [90, 0, 0], geo: head, // face-on disc
      extra: () => merge([at(lathe([[0, 0], [7.5, 0], [7.5, 0.3], [0, 0.3]], 40), 0, 1.45, 0), at(lathe([[R - 2.6, 0], [R - 1.6, 0], [R - 1.6, 0.3], [R - 2.6, 0.3], [R - 2.6, 0]], 96), 0, 1.45, 0)]) },
    { id: 'tophoop', color: '#d9dce0', at: place(), lift: [0, 40, 0], land: [90, 0, 0], geo: () => merge([at(hoop(), 0, H - 1, 0), rods()]) },
    { id: 'snarehead', color: '#fffdf4', at: place(0, 0, 0, 0, 180), geo: head },
    { id: 'bothoop', color: '#d9dce0', at: place(0, H, 0, 0, 180), geo: () => merge([at(hoop(), 0, H - 1, 0), rods()]) }, // the top hoop turned over
    { id: 'wires', color: '#d9dce0', at: place(0, -2.3, 0, S - 90), lift: [0, -34, 0], land: [90, 0, 0], geo: () => merge([
      ...Array.from({ length: 20 }, (_, i) => at(cyl(0.45, 68, 6), 0, 0, -14.25 + i * 1.5, 0, 0, 90)),
      at(box(5, 1.4, 31, 0.6), -36.5, 0, 0), at(box(5, 1.4, 31, 0.6), 36.5, 0, 0)]) },
    { id: 'strainer', color: '#d9dce0', at: place(...polar(R + 3.6, S, H / 2), S), lift: polar(18, S), land: [0, 0, 0], geo: () => merge([
      at(box(11, 21, 1.4, 0.6), 0, 0, -3.4), at(box(8, 18, 6, 2)), at(box(2.8, 14, 2.4, 1.1), 0, 1, 4),
      at(cyl(2.6, 4, 16), 0, 11, 0), at(cyl(1.2, 3, 10), 0, 14, 0), at(box(5, 3, 3.4, 1), 0, -10.5, 0)]) },
    { id: 'butt', color: '#d9dce0', at: place(...polar(R + 3.4, S + 180, H / 2), S + 180), geo: () => merge([at(box(9, 15, 1.4, 0.6), 0, 0, -3), at(box(7, 12, 5, 2)), at(box(5, 3, 3.4, 1), 0, 7.5, 0)]) },
  ],
  moves: [
    { on: 'press', part: 'batter', hit: ['batter', 'tophoop', 'shell', 'lugs'], to: { pos: [0, -3, 0] }, spring: { stiffness: 900, damping: 12 } },
    { on: 'kick', part: null, kick: { pos: [0, -60, 0], rot: [0, 0, 50] } },
    { on: 'toggle', part: 'strainer', to: { rot: [24, 0, 0], pos: [0, 0, 3] } },
  ],
  steps: [
    { part: 'shell', title: 'Shell', text: 'The body: a thin cylinder of plied wood that gives the drum its pitch and depth.' },
    { part: 'tophoop', title: 'Top hoop', text: 'A die-cast ring that clamps the head down; ten tension rods pull it even.' },
    { part: 'wires', title: 'Snare wires', text: 'Twenty coiled wires stretched under the bottom head: the buzz that makes a snare a snare.' },
    { part: 'batter', title: 'Batter head', text: 'The skin you hit, with a dot in the middle to take the sticks.' },
    { part: 'strainer', title: 'Strainer', text: 'The throw-off lever: flip it and the wires drop away from the head.' },
  ],
}
