// annimake shapes: the modelling vocabulary of a figure spec.
//   import { lathe, box, cyl, ball, loft, sweep, extrude, at, merge, ... } from 'annimake/shapes'
// Y is up, +Z faces the viewer, about 100 units across suits any object. Every helper returns a plain
// BufferGeometry (position + normal, not indexed), so any two pieces merge. Faces that come out inside-out
// (a profile listed the wrong way, a negative scale) are turned back automatically.
import { BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Matrix4, Path, Shape, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const D2R = Math.PI / 180
const CREASE = 42 * D2R

export const clean = (g) => {
  if (g.index) g = g.toNonIndexed()
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
  g.morphAttributes = {}
  return g
}

/** Six times the signed volume: negative means the faces point inward. */
export function volume(g) {
  const p = g.attributes.position.array
  let v = 0
  for (let i = 0; i < p.length; i += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = p.subarray(i, i + 9)
    v += ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)
  }
  return v
}

/** Turn an inside-out solid the right way round; anything else is returned as it is. */
export function outward(g) {
  g = clean(g)
  if (volume(g) >= -1e-6) return g
  const p = g.attributes.position.array, n = g.attributes.normal.array
  for (const a of [p, n]) for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { const t = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = t }
  // a flipped winding with normals that still point inward: turn those too
  let agree = 0
  const a = new Vector3(), b = new Vector3(), c = new Vector3()
  for (let i = 0; i < p.length; i += 9) {
    a.fromArray(p, i); b.fromArray(p, i + 3).sub(a); c.fromArray(p, i + 6).sub(a)
    b.cross(c); agree += b.x * n[i] + b.y * n[i + 1] + b.z * n[i + 2]
  }
  if (agree < 0) for (let i = 0; i < n.length; i++) n[i] = -n[i]
  return g
}

const build = (pos, nor) => {
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  if (nor) g.setAttribute('normal', new Float32BufferAttribute(nor, 3))
  return g
}

// ---------------------------------------------------------------- solids

/** Anything turned: spin an [r, y] profile round Y. Corners stay crisp, gentle bends come out smooth. The profile
 *  may run either way; ends that miss the axis are closed to it. Repeat the first point last for a hollow ring. */
export function lathe(profile, segs = 64) {
  let pts = profile.map(([r, y]) => [Math.max(0, r), y]).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-5)
  const loop = pts.length > 3 && Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 1e-5
  if (!loop) { if (pts[0][0] > 0) pts.unshift([0, pts[0][1]]); if (pts.at(-1)[0] > 0) pts.push([0, pts.at(-1)[1]]) }
  let area = 0
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; area += a[0] * b[1] - b[0] * a[1] }
  if (area < 0) pts.reverse()
  const N = pts.length - 1
  const seg = Array.from({ length: N }, (_, k) => { const dr = pts[k + 1][0] - pts[k][0], dy = pts[k + 1][1] - pts[k][1], l = Math.hypot(dr, dy); return [dy / l, -dr / l] })
  const bend = (k, j) => { // the normal at one end of segment k, shared with its neighbour j when the corner is gentle
    if (j < 0 || j >= N) { if (!loop) return seg[k]; j = (j + N) % N }
    const [a, b] = [seg[k], seg[j]], d = a[0] * b[0] + a[1] * b[1]
    if (d < Math.cos(CREASE)) return a
    const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1
    return [x / l, y / l]
  }
  const pos = [], nor = []
  for (let k = 0; k < N; k++) {
    const [r0, y0] = pts[k], [r1, y1] = pts[k + 1], n0 = bend(k, k - 1), n1 = bend(k, k + 1)
    const v = (i, r, y, n) => { const a = (i / segs) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); pos.push(r * s, y, r * c); nor.push(n[0] * s, n[1], n[0] * c) }
    for (let i = 0; i < segs; i++) {
      if (r0 > 0) { v(i, r0, y0, n0); v(i + 1, r0, y0, n0); v(i, r1, y1, n1) }
      if (r1 > 0) { v(i + 1, r1, y1, n1); v(i, r1, y1, n1); v(i + 1, r0, y0, n0) }
    }
  }
  return outward(build(pos, nor))
}

/** A rounded box centred on the origin: bodies, keys, plates, books, buildings. */
export const box = (w, h, d, r = 1) => clean(new RoundedBoxGeometry(w, h, d, 3, Math.max(0.01, Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01))))
/** A cylinder along Y centred on the origin; give r1 for a cone or a taper (r0 below, r1 on top). */
export const cyl = (r0, h, n = 32, r1 = r0) => clean(new CylinderGeometry(r1, r0, h, n))
export const cone = (r, h, n = 32) => cyl(r, h, n, 0.001)
/** A ball, or an egg when scaled: ball(20, [1, 1.3, 1]). */
export const ball = (r, [x, y, z] = [1, 1, 1], n = 40) => clean(new SphereGeometry(r, n, Math.round(n * 0.6))).scale(x, y, z)
/** The top part of a ball, flat side down on y = 0. cut 0.5 is a half ball. */
export const dome = (r, h = r, segs = 48) => lathe(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI / 2; return [r * Math.cos(a), h * Math.sin(a)] }), segs)
/** A pill along Y, h long over all. */
export const capsule = (r, h) => clean(new CapsuleGeometry(r, Math.max(0.01, h - 2 * r), 10, 32))
/** A doughnut lying flat; arc in degrees for a part of one. */
export const torus = (R, r, arc = 360) => arc >= 360
  ? clean(new TorusGeometry(R, r, 20, 72)).rotateX(-Math.PI / 2)
  : sweep(Array.from({ length: 17 }, (_, i) => polar(R, (i / 16) * arc)), r)
/** A flat washer standing on y = 0. */
export const ring = (r0, r1, h, segs = 64) => lathe([[r0, 0], [r1, 0], [r1, h], [r0, h], [r0, 0]], segs)
/** A round bar between two points. */
export function tube(a, b, r, n = 14) {
  const A = new Vector3(...a), B = new Vector3(...b), d = B.clone().sub(A), len = d.length()
  const g = new CylinderGeometry(r, r, len, n)
  const m = new Matrix4().lookAt(new Vector3(), d, Math.abs(d.x) + Math.abs(d.z) < 1e-6 ? new Vector3(0, 0, 1) : new Vector3(0, 1, 0))
  g.rotateX(Math.PI / 2).applyMatrix4(m).translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2)
  return clean(g)
}

/** A round section pushed along a smooth path: cables, handles, horns, tails, pipes. r is a number, [start, end],
 *  or a function of 0..1. { closed, n, seg } */
export function sweep(points, r = 2, { closed = false, n = 16, seg = Math.max(24, points.length * 8) } = {}) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), closed, 'centripetal')
  const F = curve.computeFrenetFrames(seg, closed), rad = typeof r === 'function' ? r : Array.isArray(r) ? (t) => r[0] + (r[1] - r[0]) * t : () => r
  const P = [], pos = [], nor = []
  for (let i = 0; i <= seg; i++) {
    const c = curve.getPointAt(i / seg), R = Math.max(0.001, rad(i / seg)), N = F.normals[i], B = F.binormals[i]
    P.push(Array.from({ length: n + 1 }, (_, j) => { const a = (j / n) * Math.PI * 2, u = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); return [c.clone().addScaledVector(u, R), u] }))
    P[i].c = c; P[i].t = F.tangents[i]
  }
  const put = (...vs) => vs.forEach(([p, q]) => { pos.push(p.x, p.y, p.z); nor.push(q.x, q.y, q.z) })
  for (let i = 0; i < seg; i++) for (let j = 0; j < n; j++) { const a = P[i][j], b = P[i][j + 1], c = P[i + 1][j], d = P[i + 1][j + 1]; put(a, b, c); put(b, d, c) }
  if (!closed) for (let j = 0; j < n; j++) {
    const s = P[0], e = P[seg], bk = s.t.clone().negate()
    put([s.c, bk], [s[j + 1][0], bk], [s[j][0], bk]); put([e.c, e.t], [e[j][0], e.t], [e[j + 1][0], e.t])
  }
  return outward(build(pos, nor))
}
/** A coil round Y from y = 0 up: springs, cords, threads. */
export const helix = (R, h, turns, r = 1) => sweep(Array.from({ length: turns * 10 + 1 }, (_, i) => polar(R, i * 36, (i / (turns * 10)) * h)), r, { seg: turns * 24, n: 10 })

/** Soft bodies: stack cross-sections [y, width, depth, squareness = 2, x = 0, z = 0] and it skins them. Squareness
 *  2 is an ellipse, 4 a soft box, 8 nearly square. Cars, shoes, animals, bottles, cushions. */
export function loft(sections, { n = 48, steps = 5 } = {}) {
  const S = sections.map(([y, w, d, e = 2, x = 0, z = 0]) => [y, w, d, e, x, z]), rows = []
  const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
  for (let i = 0; i < S.length - 1; i++) for (let k = 0; k < steps; k++) {
    const [a, b, c, d] = [S[Math.max(0, i - 1)], S[i], S[i + 1], S[Math.min(S.length - 1, i + 2)]]
    rows.push(b.map((_, q) => { const v = cr(a[q], b[q], c[q], d[q], k / steps); return q === 1 || q === 2 ? Math.max(0.01, v) : q === 0 ? b[0] + (c[0] - b[0]) * (k / steps) : v }))
  }
  rows.push(S.at(-1))
  const pt = ([y, w, d, e, x, z], j) => { const a = (j / n) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), f = 2 / Math.max(1, e); return [x + (w / 2) * Math.sign(s) * Math.abs(s) ** f, y, z + (d / 2) * Math.sign(c) * Math.abs(c) ** f] }
  const pos = [], tri = (...v) => v.forEach((p) => pos.push(...p))
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const a = pt(rows[i], j), b = pt(rows[i], j + 1), c = pt(rows[i + 1], j), d = pt(rows[i + 1], j + 1); tri(a, b, c); tri(b, d, c) }
  const lo = rows[0], hi = rows.at(-1)
  for (let j = 0; j < n; j++) { tri([lo[4], lo[0], lo[5]], pt(lo, j + 1), pt(lo, j)); tri([hi[4], hi[0], hi[5]], pt(hi, j), pt(hi, j + 1)) }
  return outward(clean(toCreasedNormals(build(pos), CREASE)))
}

/** A flat outline [[x, y], ...] pushed d deep along Z, centred on z = 0. holes: more outlines. */
export function extrude(points, d, bevel = 0.6, holes = []) {
  const V = (l) => l.map(([x, y]) => new Vector2(x, y))
  const s = new Shape(V(points))
  s.holes = holes.map((h) => new Path(V(h)))
  const b = Math.min(bevel, d / 2 - 0.01)
  const g = new ExtrudeGeometry(s, { depth: Math.max(0.01, d - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2 })
  g.translate(0, 0, -(d - 2 * b) / 2)
  return outward(clean(toCreasedNormals(clean(g), CREASE)))
}

// ---------------------------------------------------------------- outlines for extrude

export const circle = (r, n = 48, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)])
export const rrect = (w, h, r, x = 0, y = 0) => [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].flatMap(([sx, sy, a0]) => Array.from({ length: 7 }, (_, i) => { const a = (a0 + i * 15) * D2R; return [x + sx * (w / 2 - r) + r * Math.cos(a), y + sy * (h / 2 - r) + r * Math.sin(a)] }))
export const poly = (n, r, a0 = 90) => Array.from({ length: n }, (_, i) => { const a = (a0 + (i * 360) / n) * D2R; return [r * Math.cos(a), r * Math.sin(a)] })
export const star = (n, r0, r1) => Array.from({ length: n * 2 }, (_, i) => { const a = (90 + (i * 180) / n) * D2R, r = i % 2 ? r0 : r1; return [r * Math.cos(a), r * Math.sin(a)] })
export const cog = (teeth, r0, r1) => Array.from({ length: teeth }, (_, i) => [[-0.27, r0], [-0.16, r1], [0.16, r1], [0.27, r0]].map(([o, r]) => { const a = ((i + o) / teeth) * 2 * Math.PI; return [r * Math.cos(a), r * Math.sin(a)] })).flat()
/** Round off a rough closed outline: list the few points that matter and let it flow through them. */
export const flow = (points, n = 72) => new CatmullRomCurve3(points.map(([x, y]) => new Vector3(x, y, 0)), true, 'centripetal').getPoints(n).slice(0, -1).map((p) => [p.x, p.y])

// ---------------------------------------------------------------- placing

const turns = (ry, rx, rz) => (ry && typeof ry === 'object' ? [ry.rx || 0, ry.ry || 0, ry.rz || 0] : [rx || 0, ry || 0, rz || 0])
/** A seat: place(x, y, z, { rx, ry, rz }) in degrees. It rolls (rz), then pitches (rx), then turns (ry), then moves. */
export const place = (x = 0, y = 0, z = 0, ry, rx, rz) => {
  const [a, b, c] = turns(ry, rx, rz)
  return new Matrix4().makeTranslation(x, y, z).multiply(new Matrix4().makeRotationY(b * D2R)).multiply(new Matrix4().makeRotationX(a * D2R)).multiply(new Matrix4().makeRotationZ(c * D2R))
}
/** Move a piece: at(g, x, y, z, { rx, ry, rz }). Use at(g.clone(), ...) to reuse one. */
export const at = (g, x, y, z, ry, rx, rz) => clean(g).applyMatrix4(place(x, y, z, ry, rx, rz))
export const merge = (list) => mergeGeometries(list.flat(Infinity).filter(Boolean).map(outward))
/** The same piece on the other side: mirror(g) flips x. */
export const mirror = (g, axis = 'x') => outward(clean(g).clone().scale(axis === 'x' ? -1 : 1, axis === 'y' ? -1 : 1, axis === 'z' ? -1 : 1))
export const both = (g, axis = 'x') => merge([g, mirror(g, axis)])
/** A point at radius r and angle deg round Y (0 faces +Z, 90 faces +X). */
export const polar = (r, deg, y = 0) => [r * Math.sin(deg * D2R), y, r * Math.cos(deg * D2R)]
/** n copies round Y: bolts, petals, spokes, candles. face turns each one outward. */
export const around = (g, n, r, y = 0, a0 = 0, face = true) => merge(Array.from({ length: n }, (_, i) => at(g.clone(), ...polar(r, a0 + (i * 360) / n, y), { ry: face ? a0 + (i * 360) / n : 0 })))
/** nx by nz copies, centred: keys, vents, windows. */
export const grid = (g, nx, nz, dx, dz) => merge(Array.from({ length: nx * nz }, (_, i) => at(g.clone(), ((i % nx) - (nx - 1) / 2) * dx, 0, (Math.floor(i / nx) - (nz - 1) / 2) * dz)))
