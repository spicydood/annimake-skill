// annimake check: node check.mjs <name>.anime.js [...]   No browser. Reads the geometry and says what is wrong.
// Exits 1 on errors. Warnings are worth a look but can be intended.
import { isMain, load } from './lib.mjs'

const LOOKS = ['manga', 'pop', 'cel', 'hatch', 'blueprint'], ON = ['press', 'toggle', 'kick', 'hover', 'drag', 'idle']
export async function check(path) {
  const { spec, outward, Vector3, Matrix4, Box3 } = await load(path)
  const errors = [], warnings = [], E = (s) => errors.push(s), W = (s) => warnings.push(s)
  if (!spec.name) E('no name')
  if (!spec.title) E('no title')
  if (spec.look && !LOOKS.includes(spec.look)) E(`look "${spec.look}" is not one of ${LOOKS.join(', ')}`)
  const ids = new Set()
  const parts = []
  let tris = 0
  for (const p of spec.parts) {
    if (!p.id) { E('a part has no id'); continue }
    if (ids.has(p.id)) E(`two parts are called "${p.id}"`)
    ids.add(p.id)
    let g
    try { g = outward(p.geo()) } catch (e) { E(`${p.id}: geo() failed: ${e.message}`); continue }
    const a = g.attributes.position.array
    if (!a.length) { E(`${p.id}: empty geometry`); continue }
    if (a.some(Number.isNaN)) { E(`${p.id}: NaN in the geometry (a sweep with two equal points, or a missing number)`); continue }
    if (p.at && !p.at.isMatrix4) { E(`${p.id}: at must be place(x, y, z, { rx, ry, rz })`); continue }
    tris += a.length / 9
    const m = p.at || new Matrix4(), pts = [], own = new Box3(), v = new Vector3()
    for (let i = 0; i < a.length; i += 3) { v.set(a[i], a[i + 1], a[i + 2]); own.expandByPoint(v); if (i % 9 === 0 || a.length < 3000) pts.push(v.clone().applyMatrix4(m)) }
    const s = own.getSize(new Vector3())
    if (Math.min(s.x, s.y, s.z) < 0.05) W(`${p.id}: has no thickness, so it gets no outline. Make it a thin solid`)
    parts.push({ p, pts, box: new Box3().setFromPoints(pts) })
    for (const [k, f] of [['extra', p.extra], ...(p.details || []).map((d, i) => [`details[${i}]`, d.geo])]) if (f) try { f() } catch (e) { E(`${p.id}: ${k} failed: ${e.message}`) }
  }
  const all = new Box3(); parts.forEach((x) => all.union(x.box))
  const size = all.getSize(new Vector3()), big = Math.max(size.x, size.y, size.z)
  // connected? join parts whose nearest points are close, and report any that belong to no group with the rest
  const near = big * 0.03
  const cells = parts.map(({ pts }) => { const c = new Set(); for (const q of pts) c.add([q.x, q.y, q.z].map((n) => Math.floor(n / near)).join()); return c })
  const touch = (i, j) => {
    if (!parts[i].box.clone().expandByScalar(near).intersectsBox(parts[j].box)) return false
    const c = parts[i].box.clone().intersect(parts[j].box); if (!c.isEmpty()) return true // overlapping boxes: assume seated
    for (const k of cells[i]) { const [x, y, z] = k.split(',').map(Number); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) if (cells[j].has([x + a, y + b, z + d].join())) return true }
    return false
  }
  const seen = new Set([0]), queue = [0]
  while (queue.length) { const i = queue.pop(); parts.forEach((_, j) => { if (!seen.has(j) && touch(i, j)) { seen.add(j); queue.push(j) } }) }
  if (parts.length) parts.forEach(({ p }, i) => { if (!seen.has(i) && !p.floats) W(`${p.id}: floats free of the rest. Seat it, or set floats: true if that is the idea`) })
  const has = (x, where) => { for (const i of x == null ? [] : [].concat(x)) if (!ids.has(i)) E(`${where} names "${i}", which is not a part`) }
  for (const { p } of parts) if (p.rides) { has(p.rides, `${p.id}: rides`); let q = p, n = 0; while (q?.rides && n++ < 20) q = spec.parts.find((x) => x.id === q.rides); if (n >= 20) E(`${p.id}: rides in a circle`) }
  for (const i of spec.moves || []) {
    if (!ON.includes(i.on)) E(`move "${i.on}" is not one of ${ON.join(', ')}`)
    has(i.part, `move ${i.on}`); has(i.hit, `move ${i.on} hit`)
    if (['press', 'toggle', 'hover'].includes(i.on) && !i.to) E(`move ${i.on} on ${i.part}: needs to: { pos, rot, scale }`)
    if (i.on === 'kick' && !i.kick) E(`move kick on ${i.part}: needs kick: { pos, rot }`)
    if (i.on === 'drag' && !i.rot) E(`move drag on ${i.part}: needs rot, degrees per pixel`)
    if (i.on === 'idle' && !i.spin && !i.sway) E(`move idle on ${i.part}: needs spin or sway`)
  }
  for (const s of spec.steps || []) { has(s.part, `step "${s.title}"`); if (!s.title) E('a step has no title') }
  if (!(spec.moves || []).some((i) => i.on !== 'idle') && !spec.steps) W('nothing answers the pointer: add a press, toggle, kick, hover or drag move')
  if (parts.length < 3) W('fewer than 3 parts: coming apart will not show much')
  if (tris > 90000) W(`${Math.round(tris / 1000)}k triangles: lower segs on small lathes, balls and sweeps (aim under 90k)`)
  return { spec, errors, warnings, tris, size: size.toArray().map((n) => +n.toFixed(1)) }
}
if (isMain(import.meta.url)) {
  let bad = 0
  for (const f of process.argv.slice(2)) {
    const r = await check(f).catch((e) => ({ errors: [e.message], warnings: [], spec: { name: f, parts: [] }, tris: 0, size: [] }))
    console.log(`${r.errors.length ? 'FAIL' : 'ok  '} ${r.spec.name}  ${r.spec.parts.length} parts, ${Math.round(r.tris / 1000)}k triangles, ${r.size.join(' x ')}`)
    r.errors.forEach((e) => console.log(`     error: ${e}`)); r.warnings.forEach((e) => console.log(`     warning: ${e}`))
    bad += r.errors.length
  }
  process.exit(bad ? 1 : 0)
}
