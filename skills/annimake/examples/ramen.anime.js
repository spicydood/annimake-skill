import { at, ball, box, circle, cyl, extrude, lathe, merge, place, polar, star, sweep, tube } from 'annimake/shapes'

const wave = (z, k) => sweep(Array.from({ length: 9 }, (_, i) => [-36 + i * 9, Math.sin(i * 1.7 + k) * 1.6, z + Math.sin(i * 1.1 + k) * 4]), 2.1, { seg: 40, n: 8 })
const egg = () => merge([at(lathe([[0, 0], [10, 0], [10.6, 3], [8, 8], [0, 10]], 40), 0, 0, 0, { rx: 180 })])
export default {
  name: 'ramen', title: 'Ramen', ground: '#ffb4c8',
  view: { yaw: -24, tilt: 40 },
  parts: [
    { id: 'bowl', color: '#e2261d', out: [0, -14, 0], geo: () => lathe([[0, 0], [20, 0], [22, 6], [38, 20], [47, 40], [48, 44], [45, 44], [43, 38], [34, 24], [0, 14]]),
      details: [{ color: '#ffffff', geo: () => lathe([[46.8, 37.6], [47.6, 40.4], [47.9, 40.4], [47.2, 37.4], [46.8, 37.6]]) }] },
    { id: 'broth', color: '#f0a03c', at: place(0, 34, 0), out: [0, 14, 0], geo: () => cyl(42, 3, 64) },
    { id: 'noodles', color: '#ffe08a', at: place(0, 37, 0), out: [0, 34, 0], geo: () => merge([-22, -16, -10, -4, 2, 8, 14, 20, 26].map((z, i) => wave(z, i * 0.9).scale(1 - Math.abs(z) / 70, 1, 1))) },
    { id: 'egg', color: '#fff6e6', at: place(-19, 47, 11, { ry: 20, rx: 14 }), out: [-8, 62, 4], geo: egg, details: [{ color: '#ff9a1f', geo: () => at(cyl(5.6, 0.6, 32), 0, 0.2, 0) }] },
    { id: 'egg2', color: '#fff6e6', at: place(-5, 47, 24, { ry: 0, rx: 18 }), out: [-2, 72, 8], geo: egg, details: [{ color: '#ff9a1f', geo: () => at(cyl(5.6, 0.6, 32), 0, 0.2, 0) }] },
    { id: 'narutoA', color: '#ffffff', at: place(18, 42, 18, { rx: 16, rz: -12 }), out: [14, 56, 10], geo: () => at(extrude(star(14, 9, 11), 3, 0.6), 0, 0, 0, { rx: -90 }), details: [{ color: '#ff5fa2', geo: () => at(sweep(Array.from({ length: 22 }, (_, i) => polar(1 + i * 0.28, i * 30, 1.8)), 0.8, { n: 8 }), 0, 0, 0) }] },
    { id: 'nori', color: '#1f4a36', at: place(16, 48, -26, { rx: -16, ry: -14 }), out: [10, 58, -24], geo: () => merge([box(26, 34, 1.8, 0.6), at(box(26, 34, 1.8, 0.6), -7, -2, 4, { rz: 8 })]) },
    { id: 'onion', color: '#3fc46b', at: place(-4, 41, -6), out: [0, 84, 0], geo: () => merge([[0, 0], [9, -4], [-9, -7], [4, 8], [-13, 0], [14, 5], [-2, -13]].map(([x, z], i) => at(extrude(circle(3.4, 20), 2, 0.3, [circle(1.7, 14)]), x, 1 + (i % 3) * 0.6, z, { rx: -80 + i * 6, ry: i * 40 }))) },
    { id: 'sticks', color: '#2a2d36', at: place(6, 46.5, -2, { ry: 14 }), out: [30, 50, 0], geo: () => merge([tube([-6, 0, -34], [38, 5, 26], 1.7), tube([0, 0, -36], [43, 5, 21], 1.7)]) },
  ],
  moves: [
    { on: 'kick', part: ['egg', 'egg2', 'narutoA', 'onion'], kick: { pos: [0, 260, 0], rot: [0, 300, 0] } },
    { on: 'toggle', part: 'sticks', to: { rot: [0, -40, 26], pos: [0, 16, 0] } },
    { on: 'kick', part: null, hit: ['bowl', 'broth', 'noodles'], kick: { rot: [0, 0, 130] } },
  ],
}
