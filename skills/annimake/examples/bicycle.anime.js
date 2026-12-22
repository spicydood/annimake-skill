import { around, at, ball, both, box, capsule, cyl, dome, extrude, loft, merge, place, rrect, sweep, torus, tube } from 'annimake/shapes'

// side on: +X is forward, the drive side faces +Z, the ground is y = 0
const AX = 32, R = 21
const wheel = (id, x, out) => ({
  id, color: '#2b2d35', at: place(x, R, 0), out,
  geo: () => at(torus(R - 3, 3), 0, 0, 0, { rx: 90 }),
  details: [
    { color: '#fff6df', geo: () => at(torus(R - 6, 1.1), 0, 0, 0, { rx: 90 }) },
    { color: '#ffd21f', geo: () => at(box(2.6, 6, 2, 0.8), 0, 9.5, 0) },
  ],
  extra: () => merge([at(cyl(2.4, 6), 0, 0, 0, { rx: 90 }), ...Array.from({ length: 10 }, (_, i) => at(cyl(0.38, R - 5, 6), 0, 0, 0).translate(0, (R - 5) / 2, 0).rotateZ((i * Math.PI) / 5))]),
})
// a mudguard: a band round the wheel between two angles, 0 = forward, 90 = up
const guard = (x, a0, a1) => {
  const arc = (r) => Array.from({ length: 25 }, (_, i) => { const a = ((a0 + (i / 24) * (a1 - a0)) * Math.PI) / 180; return [x + r * Math.cos(a), R + r * Math.sin(a)] })
  return extrude([...arc(R + 3.4), ...arc(R + 1.4).reverse()], 8.5, 0.6)
}
export default {
  name: 'bicycle', title: 'City bicycle', ground: '#ff7d6b', look: 'pop',
  view: { yaw: -30, tilt: 14 },
  parts: [
    { id: 'frame', color: '#7fe0bd', out: [0, 0, 0],
      geo: () => merge([
        tube([-3, 17, 0], [-12, 47, 0], 2.3), tube([-10.5, 42, 0], [21, 47, 0], 2.3), tube([-3, 17, 0], [23, 41, 0], 2.7), tube([20, 51, 0], [24, 38, 0], 3),
        at(cyl(3.6, 9), -3, 17, 0, { rx: 90 }),
        ...[4.6, -4.6].flatMap((z) => [tube([-3, 17, z * 0.6], [-AX, R, z], 1.3), tube([-10.5, 42, z * 0.4], [-AX, R, z], 1.3), at(cyl(2.4, 1.8), -AX, R, z, { rx: 90 })]),
      ]) },
    wheel('rearWheel', -AX, [-26, -6, 0]),
    wheel('frontWheel', AX, [26, -14, 0]),
    { id: 'mudguards', color: '#fff6df', out: [0, 0, -44], geo: () => merge([guard(-AX, 40, 190), guard(AX, 50, 165)]) },
    { id: 'fork', color: '#dfe3e8', out: [24, 14, 0], geo: () => merge([
      ...[4.8, -4.8].map((z) => sweep([[24.4, 39, z], [27, 31, z], [AX, R, z]], 1.5)), at(box(5, 4, 12, 1.6), 24.2, 38.5, 0),
      tube([20.4, 49, 0], [17.6, 64, 0], 1.7),
      ...[1, -1].map((s) => sweep([[17.6, 64, 0], [20, 65.5, s * 7], [18.5, 67.5, s * 14], [12, 68, s * 18], [3, 66.6, s * 19]], 1.5)),
      ]) },
    { id: 'grips', color: '#c98a4b', out: [-2, 40, 0], geo: () => both(at(capsule(2.7, 13), 6, 67.1, 18.7, { rz: 98 }), 'z') },
    { id: 'bell', color: '#ffd21f', at: place(19, 69, 10.5), pivot: [0, 0, 0], out: [22, 72, 0], geo: () => merge([dome(5, 5), at(cyl(5.4, 1), 0, 0, 0), ball(1.3).translate(0, 5.3, 0), tube([0, -2, 0], [0, 1, 0], 1.6), tube([3, 0.4, 3], [6, 0.4, 7], 0.9)]) },
    { id: 'basket', color: '#e9bf7e', at: place(36, 47, 0), out: [38, 32, 0],
      geo: () => merge([at(extrude(rrect(20, 27, 4), 15, 0.6, [rrect(17, 24, 3)]), 0, 7.5, 0, { rx: -90 }), box(18.5, 1.6, 25.5, 0.7).translate(0, 0.8, 0), at(extrude(rrect(22, 29, 5), 2.6, 1, [rrect(17, 24, 3)]), 0, 15, 0, { rx: -90 })]),
      extra: () => merge([
        ...[4.6, 9].map((y) => at(extrude(rrect(20.6, 27.6, 4.2), 0.7, 0.1, [rrect(19, 26, 4)]), 0, y, 0, { rx: -90 })),
        ...[-8, -4, 0, 4, 8].flatMap((z) => [10.1, -10.1].map((x) => at(box(0.5, 12, 0.6, 0.1), x, 7, z))),
        ...[-5, 0, 5].flatMap((x) => [13.6, -13.6].map((z) => at(box(0.6, 12, 0.5, 0.1), x, 7, z)))]) },
    { id: 'saddle', color: '#c98a4b', at: place(-15.5, 53, 0), out: [-18, 26, 0],
      // lofted along Z (back to nose), then turned so the nose points forward
      geo: () => merge([at(loft([[-11, 11, 4, 3, 0, -1.6], [-7, 19, 7, 3, 0, -1], [0, 13, 6.4, 3], [8, 6.4, 5, 2.6, 0, 0.6], [13, 4.4, 3.6, 2.4, 0, 0.6]]), 0, 2, 0, { rx: 90 }).rotateY(Math.PI / 2)]),
      },
    { id: 'post', color: '#dfe3e8', out: [-4, 16, 0], geo: () => merge([tube([-11.6, 45, 0], [-14.6, 54, 0], 1.7), at(cyl(3.1, 2.2), -11.9, 46.6, 0, { rz: 16 })]) },
    { id: 'crank', color: '#3a3d47', at: place(-3, 17, 6), pivot: [0, 0, 0], out: [4, -30, 24],
      geo: () => merge([at(cyl(7, 1.4, 40), 0, 0, 0, { rx: 90 }), at(box(2.6, 13, 2, 0.8), 0, -6, 1.6), at(box(9, 2.4, 6, 1), 0, -12, 5.4), at(box(2.6, 13, 2, 0.8), 0, 6, -13), at(box(9, 2.4, 6, 1), 0, 12, -17), at(cyl(1.4, 14), 0, 0, -6, { rx: 90 })]),
      details: [{ color: '#fff6df', geo: () => around(cyl(1.2, 0.4).rotateX(0), 5, 4.4).rotateX(Math.PI / 2).translate(0, 0, 0.9) }] },
  ],
  moves: [
    { on: 'idle', part: ['frontWheel', 'rearWheel'], spin: [0, 0, -110] },
    { on: 'idle', part: 'crank', spin: [0, 0, -55] },
    { on: 'kick', part: 'bell', hit: ['bell', 'fork', 'grips', 'basket'], kick: { pos: [0, 60, 0], rot: [900, 0, 1800] } },
    { on: 'kick', part: ['frontWheel', 'rearWheel'], hit: ['frontWheel', 'rearWheel', 'frame', 'mudguards', 'crank', 'saddle'], kick: { rot: [0, 0, -2000] } },
  ],
}
