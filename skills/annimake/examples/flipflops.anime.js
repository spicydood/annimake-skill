import { at, ball, cyl, extrude, flow, merge, place, sweep } from 'annimake/shapes'

const SOLE = [[0, -46], [13, -41], [16, -26], [13, -8], [16, 12], [20, 28], [16, 42], [4, 48], [-9, 45], [-17, 32], [-17, 14], [-13, -6], [-14, -26], [-12, -41]]
const slab = (k, h) => at(extrude(flow(SOLE.map(([x, y]) => [x * k, y * k]), 90), h, 1.2), 0, 0, 0, { rx: -90 })
const strap = () => merge([sweep([[-15, 6, 14], [-14, 14, 4], [-8, 19, -10], [0, 14, -25]], [3.4, 2.4], { n: 12 }), sweep([[15, 6, 14], [14, 14, 4], [8, 19, -10], [0, 14, -25]], [3.4, 2.4], { n: 12 }), sweep([[0, 14.4, -24], [0.4, 10, -28], [0, 4, -29]], 2.3)])
const pair = [['L', -21, 5, 8, 0], ['R', 23, -7, -13, 0]]
export default {
  name: 'flipflops', title: 'Flip-flops', ground: '#ffb648',
  view: { yaw: -24, tilt: 46 },
  parts: pair.flatMap(([s, x, z, ry]) => [
    { id: 'base' + s, color: '#1f6fe0', at: place(x, 0, z, { ry }), out: [x * 0.7, -16, 0], geo: () => at(slab(1, 5), 0, 2.5, 0) },
    { id: 'top' + s, color: '#fffdf4', at: place(x, 0, z, { ry }), out: [x * 0.7, 8, 0], geo: () => at(slab(0.985, 3.6), 0, 6.6, 0) },
    { id: 'strap' + s, color: '#1f6fe0', at: place(x, 2, z, { ry }), out: [x * 0.7, 40, 0], geo: strap },
  ]),
  moves: [
    ...['L', 'R'].map((s, i) => ({ on: 'kick', part: ['base' + s, 'top' + s, 'strap' + s], kick: { pos: [0, 420, 0], rot: [0, i ? 260 : -260, 0] }, delay: i * 120 })),
  ],
}
