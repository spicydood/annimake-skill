import { at, ball, both, box, cyl, helix, lathe, merge, place, tube } from 'annimake/shapes'

// two arms on hinges: each part's pivot is its joint
export default {
  name: 'lamp', title: 'Desk lamp', ground: '#ff6a3d',
  view: { yaw: -48, tilt: 3 },
  parts: [
    { id: 'base', color: '#1f2b5c', out: [0, -18, 0], geo: () => lathe([[0, 0], [26, 0], [27, 2], [25, 6], [6, 8], [5, 13], [0, 13]]) },
    { id: 'lower', color: '#ffd21f', at: place(0, 13, 0), out: [-20, 0, 0], geo: () => merge([both(tube([0, 0, 3.4], [-22, 44, 3.4], 1.8), 'z'), at(cyl(4.4, 11), 0, 0, 0, { rx: 90 })]) },
    { id: 'spring', color: '#d9dce0', at: place(-3, 19, 0, { rz: 26.6 }), out: [-34, 8, 0], geo: () => helix(2.2, 20, 7, 0.6) },
    { id: 'elbow', color: '#1f2b5c', at: place(-22, 57, 0), out: [-34, 18, 0], geo: () => at(cyl(6, 12), 0, 0, 0, { rx: 90 }) },
    { id: 'upper', color: '#ffd21f', at: place(-22, 57, 0), pivot: [0, 0, 0], out: [0, 34, 0], geo: () => both(tube([0, 0, 3.4], [38, 28, 3.4], 1.8), 'z') },
    { id: 'shade', color: '#ffd21f', at: place(17, 86, 0, { rz: 32 }), pivot: [0, 0, 0], out: [30, 34, 0], geo: () => lathe([[0, 9], [6, 9], [8, 4], [10, -4], [24, -28], [22.4, -28], [8, -4], [0, -2]]) },
    { id: 'bulb', color: '#fff7d6', glow: true, at: place(17, 86, 0, { rz: 32 }), pivot: [0, 0, 0], out: [44, 4, 0], geo: () => merge([at(ball(8.4), 0, -20, 0), at(cyl(4, 9), 0, -10, 0)]) },
  ],
  moves: [
    { on: 'toggle', part: ['shade', 'bulb'], to: { rot: [0, 0, -34] }, spring: { stiffness: 120, damping: 7 } },
    { on: 'drag', part: ['shade', 'bulb'], rot: [0, 0, 0.5], limit: [-50, 40] },
    { on: 'kick', part: null, hit: ['base', 'lower', 'upper', 'elbow'], kick: { rot: [0, 240, 0] } },
  ],
}
