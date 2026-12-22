import { around, at, box, circle, cyl, extrude, lathe, merge, place, ring, rrect } from 'annimake/shapes'

export default {
  name: 'camera', title: 'Film camera', ground: '#ff4b2b',
  view: { yaw: -28, tilt: 20 },
  parts: [
    { id: 'body', color: '#23252b', out: [0, 0, 0], geo: () => box(120, 50, 34, 7) },
    { id: 'top', color: '#d9dce0', at: place(0, 32, 0), out: [0, 34, 0], geo: () => merge([box(120, 15, 34, 4), at(box(40, 14, 32, 4), 0, 12, 0)]),
      details: [{ color: '#23252b', geo: () => at(box(26, 8, 0.6, 1), 0, 12, 16.2) }, { color: '#8fd3ff', geo: () => at(box(20, 4, 0.6, 1), 0, 12, 16.6) }] },
    { id: 'base', color: '#d9dce0', at: place(0, -29, 0), out: [0, -28, 0], geo: () => box(120, 9, 34, 4) },
    { id: 'barrel', color: '#3a3d45', at: place(0, 0, 17), out: [0, 0, 26], land: [0, 0, 0],
      geo: () => merge([at(lathe([[0, 0], [25, 0], [25, 12], [23, 13], [23, 22], [0, 22]]), 0, 0, 0, { rx: 90 }), at(around(box(2.4, 9, 2.4, 0.6), 36, 25), 0, 0, 6, { rx: 90 })]) },
    { id: 'lens', color: '#d9dce0', at: place(0, 0, 39), out: [0, 0, 58], land: [0, 0, 0],
      geo: () => at(merge([ring(16, 23, 12), at(cyl(16.5, 3), 0, 3, 0)]), 0, 0, 0, { rx: 90 }),
      details: [{ color: '#12203f', geo: () => at(cyl(16, 0.8), 0, 0, 5, { rx: 90 }) }, { color: '#3f7bff', geo: () => at(cyl(10, 0.8), 0, 0, 5.6, { rx: 90 }) }, { color: '#ffffff', geo: () => at(cyl(3.4, 0.8), -5, 6, 6.4, { rx: 90 }) }] },
    { id: 'shutter', color: 'accent', at: place(38, 43, 2), out: [0, 58, 0], geo: () => merge([cyl(5, 7), at(cyl(7.5, 3), 0, -3, 0)]) },
    { id: 'dial', color: '#23252b', at: place(-42, 44, 0), out: [0, 58, 0], geo: () => merge([cyl(11, 8), around(box(1.8, 8, 1.8, 0.4), 24, 11)]), details: [{ color: '#ffffff', geo: () => at(box(1.4, 0.5, 7, 0.2), 0, 4.2, 5) }] },
    { id: 'lever', color: '#d9dce0', at: place(38, 41, 2), pivot: [0, 0, 0], out: [0, 46, 0], geo: () => at(extrude(rrect(26, 6, 2.9, 10, 0), 2.6, 0.5), 0, 0, 0, { rx: -90 }) },
    { id: 'lugs', color: '#d9dce0', at: place(0, 17, 0), out: [0, 0, 0], geo: () => merge([-1, 1].map((s) => at(extrude(circle(5.5, 32), 2.4, 0.5, [circle(3, 24)]), s * 63, 0, 0))) },
  ],
  moves: [
    { on: 'press', part: 'shutter', hit: ['shutter', 'body', 'top'], to: { pos: [0, -3.4, 0] } },
    { on: 'kick', part: 'lever', hit: ['shutter', 'body', 'top', 'lever'], kick: { rot: [0, 520, 0] }, delay: 160 },
    { on: 'kick', part: null, hit: ['shutter'], kick: { rot: [90, 0, 0] } },
    { on: 'drag', part: ['barrel', 'lens'], rot: [0, 0, 1], limit: [-120, 120] },
    { on: 'drag', part: 'dial', rot: [0, 1, 0] },
  ],
  steps: [
    { part: 'lens', title: 'Lens', text: 'Glass in a metal ring. It bends the scene down to the size of the film.' },
    { part: 'barrel', title: 'Focus ring', text: 'Turn it and the glass moves in and out until the picture is sharp.' },
    { part: 'top', title: 'Top plate', text: 'Holds the viewfinder and everything your right hand reaches for.' },
    { part: 'dial', title: 'Speed dial', text: 'Sets how long the shutter stays open.' },
  ],
}
