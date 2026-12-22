import { at, both, box, capsule, cyl, extrude, lathe, merge, place, ring, rrect, sweep, tube } from 'annimake/shapes'

// +Z is the typist's side. The body is a side profile, drawn as [-z, y] and pushed along X
const body = (w, pts, b) => at(extrude(pts.map(([z, y]) => [-z, y]), w, b), 0, 0, 0, { ry: 90 })
const row = (i) => [35 - i * 8.2, 12.5 + i * 4]
const keys = Array.from({ length: 4 }, (_, i) => i).slice(1).flatMap((i) => Array.from({ length: 8 }, (_, k) => [(k - 3.5) * 9 + (i % 2 ? 2 : -2), ...row(i).reverse()]))
export default {
  name: 'typewriter', title: 'Typewriter', ground: '#ffb648', look: 'pop',
  view: { yaw: -28, tilt: 24, roll: 0 },
  palette: { accent: '#ff5a36' },
  lede: 'Four parts turn the press of a finger into a letter on paper.',
  outro: 'Press, swing, strike, step. Then the next letter.',
  parts: [
    { id: 'body', color: '#9cc3a0', out: [0, 0, 0], geo: () => merge([
      body(90, [[42, 0], [42, 6], [40, 8], [10, 17], [6, 33], [1, 37], [-30, 37], [-36, 30], [-38, 0]], 3),
      both(body(6, [[43, 0], [43, 10], [39, 13], [12, 27], [6, 36], [0, 38.5], [-30, 38.5], [-37, 31], [-39, 0]], 2).translate(43, 0, 0)) ]) },
    { id: 'feet', color: '#2b2d35', out: [0, -26, -10], geo: () => both(merge([32, -28].map((z) => cyl(5, 5).translate(36, -2, z)))) },
    { id: 'keys', color: '#fff6df', out: [0, 2, 96],
      geo: () => merge(keys.flatMap(([x, y, z]) => [at(lathe([[0, 0], [3.9, 0], [3.9, 1.6], [3.3, 2.4], [0, 2.4]], 20), x, y, z, { rx: 14 }), tube([x, y - 7, z - 1], [x, y + 0.5, z], 0.9, 8)])) },
    { id: 'space', color: '#ff5a36', out: [0, -18, 110], geo: () => merge([at(box(50, 3, 5.4, 1.4), 0, 12, 35.5, { rx: 14 }), ...[-16, 16].map((x) => tube([x, 6, 34], [x, 12, 35], 1, 8))]) },
    { id: 'typebars', color: '#dfe3e8', at: place(0, 37, -3, { rx: 24 }), out: [0, 34, 12],
      geo: () => merge([...Array.from({ length: 13 }, (_, i) => { const a = ((i * 14 + 186) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [tube([c * 5, 2.4, -s * 3], [c * 19, 1, -s * 13], 0.8, 8), at(box(2.4, 2.6, 2.4, 0.5), c * 5, 2.8, -s * 3)] }).flat(),
        at(extrude(Array.from({ length: 50 }, (_, i) => { const o = i < 25, a = ((180 + (o ? i : 49 - i) * 7.5) * Math.PI) / 180, r = o ? 1 : 0.84; return [22 * r * Math.cos(a), 15.5 * r * Math.sin(a)] }), 2, 0.5), 0, 1, 0, { rx: -90 })]) },
    { id: 'ribbon', color: '#e8432e', at: place(0, 37, -8), out: [0, 58, 6], geo: () => merge([
      both(at(lathe([[0, 0], [9.5, 0], [9.5, 1.4], [7.6, 1.6], [7.6, 5], [9.5, 5.2], [9.5, 6.6], [3, 6.6], [2.4, 8.6], [0, 8.6]], 40), 31, 0, 3)),
      box(46, 3.4, 0.9, 0.3).translate(0, 7, -3), both(tube([23, 7, -3], [27, 3.3, -3.4], 1.4)) ]) },
    { id: 'rail', color: '#dfe3e8', at: place(0, 42, -23), out: [0, 66, -14], geo: () => merge([box(94, 7, 15, 2), both(at(box(4, 17, 17, 2), 46, 5, 0))]) },
    { id: 'platen', color: '#5b6478', at: place(0, 51, -21), out: [0, 90, -14], geo: () => merge([at(cyl(6.6, 90, 40), 0, 0, 0, { rz: 90 }), both(at(lathe([[0, 0], [2.4, 0], [2.4, 3], [6.6, 3], [7.4, 4], [7.4, 9], [6.4, 10], [0, 10]], 14), 47, 0, 0, { rz: -90 }))]) },
    { id: 'paper', color: '#fffdf4', at: place(0, 54, -28.5, { rx: -12 }), pivot: [0, 0, 0], out: [0, 104, -14], geo: () => box(56, 50, 1.2, 0.5).translate(0, 19, 0),
      extra: () => merge([[0, 38, 30], [-3, 32, 36], [-1, 26, 40], [-8, 20, 26]].map(([x, y, w]) => box(w, 1.7, 0.5, 0.2).translate(x, y, 0.8))) },
    { id: 'lever', color: '#dfe3e8', at: place(-49, 55, -21), pivot: [0, 0, 0], out: [-30, 84, 0], geo: () => merge([cyl(3.4, 5), sweep([[0, 1, 0], [-6, 3, 8], [-9, 4, 20]], [1.8, 1.8]), at(capsule(2.8, 9), -9.4, 4, 21, { rx: 90 })]) },
  ],
  moves: [
    { on: 'press', part: 'space', to: { pos: [0, -3, 0] }, spring: { stiffness: 700, damping: 28 } },
    { on: 'press', part: 'keys', to: { pos: [0, -2.5, 0] }, spring: { stiffness: 700, damping: 28 } },
    { on: 'toggle', part: ['rail', 'platen', 'paper', 'lever'], to: { pos: [-20, 0, 0] }, spring: { stiffness: 140, damping: 16 } },
  ],
  steps: [
    { part: 'keys', title: 'Keys', text: 'Each key sits on the end of a long lever. Push it down a little and the far end moves a lot.' },
    { part: 'typebars', title: 'Type bars', text: 'The lever throws a thin arm upwards. At its tip is a raised letter, cast in reverse.' },
    { part: 'ribbon', title: 'Ribbon', text: 'An inked strip runs between two spools. The letter hits it from behind and leaves its shape in ink.' },
    { part: 'platen', title: 'Roller', text: 'The hard rubber roller holds the paper and takes the blow. It moves one space along after every letter.' },
  ],
}
