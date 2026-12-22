// annimake look: what every drawing shares. Three cel bands, an ink line, crease lines, and five looks.
//   manga      paper and ink, 45-degree screentone; colour only where something is picked
//   pop        full colour with ink screentone in the half light
//   cel        full colour, two flat bands, no tone: the television look
//   hatch      paper and ink, pen strokes for shade
//   blueprint  white line on flat blue
import { BackSide, Color, EdgesGeometry, Euler, Float32BufferAttribute, LineSegments, Matrix4, Mesh, MeshLambertMaterial, Quaternion, ShaderMaterial, Vector3 } from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { outward, D2R } from './shapes.js'

export const rgb = (hex) => { let h = String(hex).replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] }
export const PALETTE = { paper: '#f4f4f1', ink: '#161616', accent: '#ff3b1f' }
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
// a shadow keeps its hue: multiply the colour by itself, then lean on the ink
const deep = (c, ink, k, m) => mix(c.map((v) => v * (m + (1 - m) * v)), ink, k)
export const LOOKS = {
  manga: { tone: 1, colour: false, rim: 1, shade: (c, ink) => ink },
  pop: { tone: 1, colour: true, rim: 0, shade: (c, ink) => deep(c, ink, 0.42, 0.45) },
  cel: { tone: 0, colour: true, rim: 0, shade: (c, ink) => deep(c, ink, 0.12, 0.5) },
  hatch: { tone: 2, colour: false, rim: 0, shade: (c, ink) => ink },
  blueprint: { tone: 3, colour: false, rim: 0, shade: (c, ink) => mix(c, ink, 0.3), pal: { paper: '#2746ff', ink: '#ffffff', accent: '#ffffff' } },
}

// hull normals: the angle-weighted mean of the faces round each vertex, so a thin disc still pushes out sideways
export function hullOf(geo) {
  const g = mergeVertices(geo.clone().deleteAttribute('normal'), 1e-3)
  const p = g.attributes.position.array, ix = g.index.array, n = new Float32Array(p.length)
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), e1 = new Vector3(), e2 = new Vector3(), f = new Vector3(), pv = new Vector3()
  for (let t = 0; t < ix.length; t += 3) {
    const i = ix[t], j = ix[t + 1], k = ix[t + 2]
    a.fromArray(p, i * 3); b.fromArray(p, j * 3); c.fromArray(p, k * 3)
    f.subVectors(c, b).cross(e1.subVectors(a, b))
    if (f.lengthSq() < 1e-12) continue
    f.normalize()
    for (const [v, o1, o2] of [[i, b, c], [j, c, a], [k, a, b]]) {
      pv.fromArray(p, v * 3)
      const w = e1.subVectors(o1, pv).normalize().angleTo(e2.subVectors(o2, pv).normalize())
      n[v * 3] += f.x * w; n[v * 3 + 1] += f.y * w; n[v * 3 + 2] += f.z * w
    }
  }
  g.setAttribute('normal', new Float32BufferAttribute(n, 3))
  g.normalizeNormals()
  return g
}

const NOISE = /* glsl */ `
float hn(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float vn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hn(i), hn(i + vec3(1,0,0)), f.x), mix(hn(i + vec3(0,1,0)), hn(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hn(i + vec3(0,0,1)), hn(i + vec3(1,0,1)), f.x), mix(hn(i + vec3(0,1,1)), hn(i + vec3(1,1,1)), f.x), f.y), f.z); }`

function toonMaterial(shared, u) {
  const mat = new MeshLambertMaterial({ color: 0xffffff })
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, shared, u)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vObj;\nuniform vec3 uColor, uShade, uInk, uPaper;\nuniform vec2 uOrigin;\nuniform float uPitch, uNoise, uFlat, uTone, uRim;\n${NOISE}`)
      .replace('#include <opaque_fragment>', /* glsl */ `
        float l = dot(outgoingLight, vec3(0.3333)) + (vn(vObj * uNoise) - 0.5) * 0.06; // a hand-cut cel edge
        float nl = 0.0;
        #if NUM_DIR_LIGHTS > 0
          nl = dot(normal, directionalLights[0].direction);
        #endif
        vec2 fc = (gl_FragCoord.xy - uOrigin) / uPitch;
        vec2 g = mat2(0.7071, -0.7071, 0.7071, 0.7071) * fc;
        float k = clamp((0.56 - l) / 0.34, 0.0, 1.0);
        float t = 0.0;
        if (uTone < 0.5) t = step(l, 0.42);
        else if (uTone < 1.5) { float d = length(fract(g) - 0.5), r = mix(0.14, 0.46, k), aa = fwidth(d) * 0.75; t = l > 0.56 ? 0.0 : (l > 0.22 ? smoothstep(r + aa, r - aa, d) : 1.0); }
        else if (uTone < 2.5) { float d = abs(fract(g.x * 0.9) - 0.5), d2 = abs(fract(g.y * 0.9) - 0.5), aa = fwidth(g.x) * 0.8;
          t = l > 0.56 ? 0.0 : smoothstep(0.17 + aa, 0.17 - aa, d); if (l < 0.24) t = max(t, smoothstep(0.17 + aa, 0.17 - aa, d2)); }
        else t = step(l, 0.4) * 0.6;
        vec3 c = mix(uColor, uShade, t);
        float rim = 1.0 - abs(normal.z), raa = fwidth(rim);
        c = mix(c, uPaper, uRim * smoothstep(0.7 - raa, 0.7 + raa, rim) * step(nl, 0.05) * step(l, 0.3));
        c = mix(c, uColor, uFlat);
        gl_FragColor = vec4(c, 1.0);`)
  }
  mat.customProgramCacheKey = () => 'annimake-toon'
  return mat
}

const hull = (shared, color, grow, push, k = 1) => new ShaderMaterial({
  side: BackSide,
  uniforms: { ...shared, uLine: color },
  vertexShader: /* glsl */ `
    uniform float uWidth; uniform vec2 uRes; uniform float uNoise;
    ${NOISE}
    void main() {
      vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      vec3 n = normalize(normalMatrix * normal);
      float len = length(n.xy);
      float w = uWidth * (0.75 + 0.5 * vn(position * uNoise * 0.5)) + ${grow.toFixed(2)} * uWidth; w *= ${k.toFixed(2)};
      vec2 off = len > 1e-4 ? n.xy / len * smoothstep(0.0, 0.12, len) : vec2(0.0);
      clip.xy += off * w * 2.0 / uRes * clip.w;
      clip.z += ${push.toFixed(4)} * clip.w;
      gl_Position = clip;
    }`,
  fragmentShader: 'uniform vec3 uLine; void main() { gl_FragColor = vec4(uLine, 1.0); }',
})
const flat = (color, lift = 0) => new ShaderMaterial({
  uniforms: { uLine: color },
  vertexShader: `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z -= ${lift.toFixed(5)} * gl_Position.w; }`,
  fragmentShader: 'uniform vec3 uLine; void main() { gl_FragColor = vec4(uLine, 1.0); }',
})

/** Uniforms every material of one drawing shares (its host sets uRes, uPitch, uWidth in device px). */
export const sharedUniforms = (grain = 1) => ({
  uInk: { value: new Color() }, uPaper: { value: new Color() }, uTone: { value: 1 }, uRim: { value: 0 }, uOrigin: { value: [0, 0] },
  uPitch: { value: 5 }, uWidth: { value: 2.2 }, uRes: { value: [1, 1] }, uNoise: { value: 0.22 * grain },
})
export const lineSet = (shared) => ({ hull: (...a) => hull(shared, ...a), ink: hull(shared, shared.uInk, 0, 0), halo: hull(shared, shared.uPaper, 0.75, 0.0012), crease: flat(shared.uInk, 0.0004) })

// the turn that shows a part's broadest face to the camera
const faceOn = (s) => (s.y <= s.x && s.y <= s.z ? [90, 0, 0] : s.x < s.z ? [0, -90, 0] : [0, 0, 0])

/** A spec part -> its meshes and what the hosts need to pose it. */
export function buildPart(p, shared, lines) {
  const geo = outward(p.geo())
  geo.computeBoundingBox()
  const c = geo.boundingBox.getCenter(new Vector3()), size = geo.boundingBox.getSize(new Vector3())
  const hullGeo = hullOf(geo)
  const u = { uColor: { value: new Color(1, 1, 1) }, uShade: { value: new Color() }, uFlat: { value: p.glow ? 1 : 0 } }
  const mat = toonMaterial(shared, u)
  const mesh = new Mesh(geo, mat)
  mesh.castShadow = mesh.receiveShadow = true
  const [ink, halo] = p.line == null ? [lines.ink, lines.halo] : [lines.hull(shared.uInk, 0, 0, p.line), lines.hull(shared.uPaper, 0.75, 0.0012, p.line)]
  const objs = p.line === 0 ? [mesh] : [mesh, new Mesh(hullGeo, ink), new Mesh(hullGeo, halo)]
  // flat details: extra() is ink; details: [{ color, geo }] are any colour
  const marks = []
  const mark = (color, g) => { const m = { color, u: { value: new Color() } }; m.mesh = new Mesh(outward(g), flat(m.u)); marks.push(m); objs.push(m.mesh) }
  if (p.extra) mark('ink', p.extra())
  for (const d of p.details || []) mark(d.color || 'ink', d.geo())
  if (p.crease !== false) objs.push(new LineSegments(new EdgesGeometry(geo, typeof p.crease === 'number' ? p.crease : 48), lines.crease))
  for (const o of objs) { o.matrixAutoUpdate = false; o.frustumCulled = false }
  const [ex, ey, ez] = p.land || faceOn(size)
  const qLand = new Quaternion().setFromEuler(new Euler(ex * D2R, ey * D2R, ez * D2R))
  const f = size.clone().applyQuaternion(qLand)
  const local = p.at || new Matrix4()
  return { ...p, local, c, size, objs, marks, mat, u, qLand, flatW: Math.abs(f.x) || 1, flatH: Math.abs(f.y) || 1, seat: c.clone().applyMatrix4(local) }
}

/** The centre of the assembled object, and each part's way out when the spec names none. */
export function measure(parts) {
  const lo = new Vector3(1e9, 1e9, 1e9), hi = lo.clone().negate(), v = new Vector3()
  for (const p of parts) {
    const a = p.objs[0].geometry.attributes.position, step = Math.max(1, Math.floor(a.count / 500))
    p.probe = []
    for (let i = 0; i < a.count; i += step) { v.fromBufferAttribute(a, i).applyMatrix4(p.local); p.probe.push(v.clone()); lo.min(v); hi.max(v) }
  }
  const centre = lo.clone().add(hi).multiplyScalar(0.5), size = hi.clone().sub(lo)
  for (const p of parts) if (!p.out) { const d = p.seat.clone().sub(centre).multiplyScalar(0.9); p.out = [d.x, d.y, d.z] }
  return { centre, size }
}

/** Paint a set of parts in a look and a palette. Returns the palette used. */
export function paint(parts, shared, look, palette) {
  const L = LOOKS[look] || LOOKS.pop, pal = { ...PALETTE, ...palette, ...(L.pal || {}) }
  const ink = rgb(pal.ink), paper = rgb(pal.paper), hex = (c) => rgb(pal[c] || c)
  shared.uInk.value.setRGB(...ink); shared.uPaper.value.setRGB(...paper); shared.uTone.value = L.tone; shared.uRim.value = L.rim
  for (const p of parts) {
    p.base = L.colour && p.color ? hex(p.color) : paper
    for (const m of p.marks) m.u.value.setRGB(...(m.color === 'ink' || L.colour ? hex(m.color) : m.color === 'paper' ? paper : ink))
    p.tint = (k = 0) => { const c = mix(p.base, rgb(pal.accent), k); p.u.uColor.value.setRGB(...c); p.u.uShade.value.setRGB(...L.shade(c, ink)) }
    p.tint(0)
  }
  return pal
}

export function disposeScene(scene, light) {
  scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() })
  light?.shadow.map?.dispose()
}
