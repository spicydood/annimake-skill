import { at, ball, cyl, extrude, flow, lathe, merge, place, polar, star, sweep } from 'annimake/shapes'

const wall = (y) => 17 + 12.5 * Math.min(1, Math.max(0, (y - 4) / 24)) ** 0.6   // the cup's outside radius at a height
const leaf = (deg, y, s, t) => at(extrude(flow([[0, -5 * s], [2.6 * s, 0], [0, 5 * s], [-2.6 * s, 0]]), 1, 0.2), ...polar(wall(y) + 0.1, deg, y), { ry: deg, rx: -14, rz: t })
const bloom = (deg, y, s) => at(extrude(star(6, 2.2 * s, 4.6 * s), 1, 0.2), ...polar(wall(y) + 0.3, deg, y), { ry: deg, rx: -14 })
const FACES = [-6, 114, 234]
export default {
  name: 'coffee', title: 'Cup of coffee', ground: '#ff6a3d',
  view: { yaw: -26, tilt: 26 },
  parts: [
    { id: 'saucer', color: '#fffdf4', out: [0, -22, 0], geo: () => lathe([[0, 0], [16, 0], [18, 1], [40, 6], [44, 9], [43, 10.4], [38, 8.6], [19, 4], [0, 4]]), details: [{ color: '#1f9d57', geo: () => lathe([[39.6, 8], [43.4, 9.7], [43.4, 10.6], [39.4, 9.1], [39.6, 8]]) }] },
    { id: 'cup', color: '#fffdf4', at: place(0, 4, 0), geo: () => lathe([[0, 0], [14, 0], [15, 4], [20, 9], [25.6, 17], [28.6, 27], [29.6, 36], [28.4, 37.6], [26.4, 36], [25, 26], [18, 14], [0, 10]]),
      details: [{ color: '#1f9d57', geo: () => merge([lathe([[29.1, 31.6], [29.9, 34.4], [30, 34.4], [29.3, 31.4], [29.1, 31.6]]), ...FACES.flatMap((d) => [leaf(d - 17, 19, 1, 50), leaf(d + 17, 19, 1, -50), leaf(d - 10, 12.6, 0.8, 30), leaf(d + 10, 12.6, 0.8, -30)])]) }, { color: '#e2261d', geo: () => merge(FACES.map((d) => bloom(d, 21, 1.25))) }, { color: '#ffd21f', geo: () => merge(FACES.map((d) => at(cyl(1.9, 0.8, 18), ...polar(wall(21) + 1.1, d, 21), { ry: d, rx: 76 }))) }] },
    { id: 'handle', color: '#fffdf4', at: place(28, 25, 0), out: [30, 0, 0], geo: () => sweep([[-1, 9, 0], [8, 11, 0], [14, 5, 0], [11, -5, 0], [2, -11, 0], [-6, -11, 0]], 2.7) },
    { id: 'coffee', color: '#5a2b14', at: place(0, 36, 0), out: [0, 22, 0], geo: () => cyl(26.6, 2, 56) },
    { id: 'foam', color: '#c98b52', at: place(0, 37.2, 0), out: [0, 40, 0], line: 0.5, geo: () => merge([lathe([[22.5, 0], [26, 0], [26, 1.2], [22.5, 1.2], [22.5, 0]])]) },
    { id: 'spoon', color: '#cfd3da', at: place(0, 0, 0), out: [-20, 0, 34], geo: () => at(merge([ball(6, [1.35, 0.34, 1], 28), sweep([[6, 0.6, 0], [16, 2, 0], [34, 3, 0], [52, 2.4, 0]], [1.3, 1.9])]), -25, 11.4, 20, { ry: -30 }) },
    { id: 'steam', color: '#ffffff', at: place(0, 48, 0), floats: true, out: [0, 58, 0], line: 0.5, geo: () => merge([[-9, 0], [1, 5], [10, -3]].map(([x, d], i) => sweep([[x, d, 0], [x + 4, d + 6, 0], [x - 3, d + 13, 0], [x + 2, d + 21 - i, 0]], (t) => 1.5 * Math.sin(Math.PI * Math.min(0.97, t + 0.08)) + 0.2))) },
  ],
  moves: [
    { on: 'kick', part: ['cup', 'handle', 'coffee', 'foam'], hit: ['cup', 'handle', 'coffee', 'foam', 'saucer'], kick: { rot: [0, 0, 240] }, spring: { stiffness: 260, damping: 8 } },
    { on: 'kick', part: 'spoon', kick: { pos: [0, 240, 0], rot: [0, 300, 0] } },
    { on: 'idle', part: 'steam', sway: { pos: [1.6, 1.2, 0] }, period: 2.8 },
  ],
}
