import { at, box, cyl, lathe, loft, merge, place, sweep, torus } from 'annimake/shapes'

const cube = (x, y, z, r) => at(box(12, 12, 12, 2), x, y, z, r)
export default {
  name: 'icedtea', title: 'Iced tea in a bag', ground: '#12b5a5',
  view: { yaw: -20, tilt: 20 },
  parts: [
    // the tea: a flat sealed bottom seam that swells into a full belly
    { id: 'tea', color: '#d9884a', out: [0, -34, 0], geo: () => loft([[0, 50, 3, 6], [3, 56, 12, 4], [12, 63, 30, 3], [26, 64, 38, 2.6], [40, 59, 37, 2.6], [50, 54, 33, 2.6]]) },
    { id: 'ice', color: '#fff0d8', out: [0, 6, 46], geo: () => merge([cube(-17, 40, 14, { rx: 20, ry: 24, rz: 14 }), cube(2, 44, 16, { rx: -14, ry: -30, rz: 30 }), cube(18, 39, 13, { rx: 30, ry: 12, rz: -20 }), cube(-3, 29, 17.5, { rx: 24, ry: 40, rz: 8 })]) },
    // one corner of the bag is gathered and tied, and the rest of its mouth stays open for the straw
    { id: 'plastic', color: '#fdf3e4', at: place(0, 49, 0), out: [0, 16, 0], geo: () => merge([
      loft([[0, 55, 34, 2.6], [8, 52, 30, 2.6], [15, 45, 24, 2.6, 1], [19, 38, 20, 2.6, 4]]),
      loft([[6, 26, 22, 2.4, -13], [15, 19, 15, 2.2, -19], [23, 10, 8.5, 2, -24], [28, 8, 7, 2, -25.5]])]) },
    { id: 'mouth', color: '#fdf3e4', at: place(9, 62, 0, { rx: 10, rz: -7 }), out: [6, 34, 0], geo: () => lathe([[15, 0], [16.5, 8], [20.5, 21], [19.3, 21.4], [15.4, 9], [14, 4], [0, 4]], 56).scale(1, 1, 0.66),
      details: [{ color: '#a9612f', geo: () => at(cyl(15, 0.6, 48), 0, 7.4, 0).scale(1, 1, 0.66) }] },
    { id: 'frill', color: '#fdf3e4', at: place(-25.5, 77, 0, { rz: 16 }), pivot: [0, 0, 0], out: [-34, 30, 0], geo: () => loft([[0, 8, 6.5, 2], [5, 14, 6.5, 3, -1], [12, 23, 5, 4, -2], [17, 28, 3, 5, -2]]) },
    { id: 'string', color: '#ff3f8e', at: place(-25.5, 77, 0), pivot: [0, 0, 0], out: [-18, 58, 0], line: 0.7, geo: () => merge([at(torus(5.2, 1.7), 0, -1.4, 0), at(torus(5.2, 1.7), 0, 1.6, 0), sweep([[3, 0, 5], [9, 14, 7], [13, 32, 5], [6, 47, 1], [-5, 45, -2], [-8, 28, -5], [-5, 12, -6], [-2, 0, -5]], 1.5, { seg: 60, n: 8 }), sweep([[-4, 0, 5], [-11, -8, 9], [-13, -20, 11]], 1.4), sweep([[-2, 0, 6], [-4, -11, 12], [-3, -25, 15]], 1.4)]) },
    { id: 'straw', color: '#e2261d', at: place(12, 60, 0, { rz: -15, rx: -4 }), pivot: [0, -14, 0], out: [30, 46, 0], geo: () => at(cyl(3.1, 78, 28), 0, 21, 0) },
    { id: 'bands', color: '#ffffff', rides: 'straw', at: place(12, 60, 0, { rz: -15, rx: -4 }), out: [30, 46, 0], line: 0, geo: () => merge([28, 37, 46, 55].map((y) => at(cyl(3.35, 4, 28), 0, y, 0))) },
  ],
  moves: [
    { on: 'kick', part: null, hit: ['tea', 'ice', 'plastic', 'mouth', 'frill', 'string'], kick: { rot: [0, 0, 420] }, spring: { stiffness: 90, damping: 6 } },
    { on: 'kick', part: 'straw', hit: ['straw', 'bands'], kick: { rot: [0, 0, -420] } },
    { on: 'idle', part: 'string', sway: { rot: [0, 0, 3] }, period: 2.6 },
  ],
}
