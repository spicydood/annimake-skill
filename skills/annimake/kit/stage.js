// annimake stage: any number of live figures on one page, drawn by ONE WebGL context and copied into a plain canvas
// inside each figure's own element, so they scroll, clip and stack like any other image.
//
//   const stage = createStage()
//   const v = stage.add(element, spec, { look, palette, interactive: true, label })
//   v.explode(1)                      parts slide out along their `out`; the framing follows. 0 puts it together
//   v.play()                          acts out the spec's moves once
//   v.set('lid', { rot: [-100, 0, 0] })   spring a part to a pose; v.kick(id, {...}) is an impulse; id null = whole object
//   v.look('manga'); v.palette({ accent: '#00f' }); v.light('lid')      repaint; colour one part in the accent
//   v.hit(clientX, clientY)  v.project('lid')  v.destroy()
//
// spec.moves, all optional (part: an id or a list; leave it out for the whole object):
//   { on: 'press',  part, to: { pos, rot, scale } }        held down while the pointer is, springs back
//   { on: 'toggle', part, to, delay }                      click there, click back
//   { on: 'kick',   part, kick: { pos, rot } }             click: an impulse, the spring brings it home
//   { on: 'hover',  part, to }                             while the pointer is over it
//   { on: 'drag',   part, rot: [0, 1, 0], limit: [-140, 140] }   degrees per pixel dragged
//   { on: 'idle',   part, spin: [0, 90, 0] }  or  { sway: { pos, rot }, period: 3, phase: 0 }   always
//   hit: the parts that trigger it, when they aren't the part that moves
import { DirectionalLight, Euler, LinearSRGBColorSpace, Matrix4, OrthographicCamera, PCFShadowMap, Quaternion, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from 'three'
import { D2R } from './shapes.js'
import { buildPart, disposeScene, lineSet, measure, paint, sharedUniforms } from './look.js'
import { Spring } from './spring.js'

const pose = () => ({ pos: new Spring(3), rot: new Spring(3), scale: new Spring(1, 1), turn: [0, 0, 0], slide: [0, 0, 0] })
const list = (x) => (x == null ? [] : Array.isArray(x) ? x : [x])

export function createStage({ reduce } = {}) {
  const mq = matchMedia('(prefers-reduced-motion: reduce)')
  const still = typeof reduce === 'function' ? reduce : () => reduce ?? mq.matches
  const gl = document.createElement('canvas')
  const renderer = new WebGLRenderer({ canvas: gl, antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.outputColorSpace = LinearSRGBColorSpace
  renderer.setClearColor(0, 0)
  renderer.setPixelRatio(1)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  gl.addEventListener('webglcontextrestored', () => { views.forEach((v) => v.touch()) })
  const views = new Set()
  let raf = 0, last = 0, GW = 0, GH = 0
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame) }
  function frame(now) {
    raf = 0
    if (document.hidden) { last = 0; return }
    const dt = Math.min(0.033, last ? (now - last) / 1000 : 1 / 60)
    last = now
    let busy = false
    for (const v of views) if (v.tick(dt, now)) busy = true
    if (busy) wake(); else last = 0
  }
  document.addEventListener('visibilitychange', wake)

  function add(slot, spec, opts = {}) {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d')
    canvas.className = 'annimake'
    Object.assign(canvas.style, { display: 'block', width: '100%', height: '100%' })
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', opts.label || spec.title || spec.name)
    slot.appendChild(canvas)

    const scene = new Scene(), camera = new OrthographicCamera(-1, 1, 1, -1, 1, 8000)
    camera.position.z = 4000
    const key = new DirectionalLight(0xffffff, Math.PI)
    key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 1.2
    key.position.set(...(spec.light || [-0.45, 0.6, 0.72])).normalize().multiplyScalar(1500)
    scene.add(key, key.target)

    const shared = sharedUniforms(spec.grain), lines = lineSet(shared)
    const parts = spec.parts.map((p) => {
      const b = buildPart(p, shared, lines)
      b.objs.forEach((o) => scene.add(o))
      return Object.assign(b, { pose: pose(), pivot: p.pivot ? new Vector3(...p.pivot) : b.c.clone(), lit: new Spring(1), m: new Matrix4() })
    })
    const { centre } = measure(parts), byId = Object.fromEntries(parts.map((p) => [p.id, p])), root = pose(), k = new Spring(1)
    let look = opts.look || spec.look || 'pop', pal = { ...spec.palette, ...opts.palette }
    paint(parts, shared, look, pal)
    const view = { tilt: 24, yaw: -32, roll: 0, ...spec.view, ...opts.view }
    const at = (id) => (id == null ? [root] : list(id).map((i) => { if (!byId[i]) throw new Error(`annimake: no part "${i}" in ${spec.name}`); return byId[i].pose }))

    // framing: what the object covers as seen, put together and apart, so nobody has to guess a span
    const seen = (e) => {
      const lo = [1e9, 1e9], hi = [-1e9, -1e9], v = new Vector3(), d = new Vector3(), m = new Matrix4()
      const spins = (spec.moves || []).some((q) => q.on === 'idle' && q.part == null && q.spin)
      for (const dy of spins ? [0, 45, 90, 135, 180, 225, 270, 315] : [-10, 0, 10]) {
        m.makeRotationZ(view.roll * D2R).multiply(new Matrix4().makeRotationX(view.tilt * D2R)).multiply(new Matrix4().makeRotationY((view.yaw + dy) * D2R))
        for (const p of parts) for (const q of p.probe) {
          v.copy(q).add(d.fromArray(p.out).multiplyScalar(e)).sub(centre).applyMatrix4(m)
          lo[0] = Math.min(lo[0], v.x); lo[1] = Math.min(lo[1], v.y); hi[0] = Math.max(hi[0], v.x); hi[1] = Math.max(hi[1], v.y)
        }
      }
      return { x: (lo[0] + hi[0]) / 2, y: (lo[1] + hi[1]) / 2, w: hi[0] - lo[0], h: hi[1] - lo[1] }
    }
    const fit0 = seen(0), fit1 = seen(1)
    const springs = [...parts.flatMap((p) => [p.pose.pos, p.pose.rot, p.pose.scale, p.lit]), root.pos, root.rot, root.scale, k]
    const o = (r) => ({ stiffness: r?.stiffness, damping: r?.damping, instant: still() || r?.instant })

    let W = 0, H = 0, dpr = 1, visible = false, dirty = true, paused = false, clock = 0, alive = true
    const timers = new Set(), later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn() }, still() ? 0 : ms); timers.add(t) }
    const touch = () => { dirty = true; wake() }
    const m = new Matrix4(), mR = new Matrix4(), mObj = new Matrix4(), q = new Quaternion(), e = new Euler(), a = new Vector3(), b = new Vector3()
    const compose = (out, p, piv) => {
      const [x, y, z] = p.pos.x, [rx, ry, rz] = p.rot.x, s = p.scale.x[0]
      q.setFromEuler(e.set((rx + p.turn[0]) * D2R, (ry + p.turn[1]) * D2R, (rz + p.turn[2]) * D2R))
      return out.compose(a.set(piv.x + x + p.slide[0], piv.y + y + p.slide[1], piv.z + z + p.slide[2]), q, b.set(s, s, s)).multiply(m.makeTranslation(-piv.x, -piv.y, -piv.z))
    }
    // how far a part has moved its passengers: its pose, seen from the object, on top of whatever it rides itself
    const carry = (p) => { const own = p.local.clone().multiply(compose(new Matrix4(), p.pose, p.pivot)).multiply(p.back ||= p.local.clone().invert()); return p.rides ? carry(byId[p.rides]).multiply(own) : own }
    const idles = (spec.moves || []).filter((i) => i.on === 'idle')
    const idle = (dt) => {
      clock += dt
      for (const i of idles) for (const p of at(i.part)) {
        if (i.spin) p.turn = p.turn.map((v, n) => (v + i.spin[n] * dt) % 360)
        if (i.sway) { const s = Math.sin(((clock / (i.period || 3)) + (i.phase || 0)) * Math.PI * 2); if (i.sway.rot) p.turn = i.sway.rot.map((v) => v * s); if (i.sway.pos) p.slide = i.sway.pos.map((v) => v * s) }
      }
    }
    const mix = (x, y, t) => x + (y - x) * t
    let scale = 1
    function draw() {
      const t = k.x[0], w = W / dpr, h = H / dpr, room = opts.fill || spec.fill || 0.84
      const fw = mix(fit0.w, fit1.w, t), fh = mix(fit0.h, fit1.h, t)
      scale = Math.min(w / fw, h / fh) * room
      Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 }); camera.updateProjectionMatrix()
      mObj.makeTranslation(-mix(fit0.x, fit1.x, t) * scale, -mix(fit0.y, fit1.y, t) * scale, 0).multiply(mR.makeScale(scale, scale, scale))
        .multiply(mR.makeRotationZ(view.roll * D2R)).multiply(mR.makeRotationX(view.tilt * D2R)).multiply(mR.makeRotationY(view.yaw * D2R))
        .multiply(mR.makeTranslation(-centre.x, -centre.y, -centre.z))
      const M = compose(new Matrix4(), root, centre)
      mObj.multiply(M)
      const sc = key.shadow.camera, half = Math.hypot(fw, fh) * scale * 0.62
      Object.assign(sc, { left: -half, right: half, top: half, bottom: -half, near: 200, far: 2900 }); sc.updateProjectionMatrix()
      for (const p of parts) {
        p.m.copy(mObj).multiply(mR.makeTranslation(p.out[0] * t, p.out[1] * t, p.out[2] * t))
        if (p.rides) p.m.multiply(carry(byId[p.rides]))
        p.m.multiply(p.local).multiply(compose(M, p.pose, p.pivot))
        p.tint(Math.max(0, Math.min(1, p.lit.x[0])))
        for (const ob of p.objs) { ob.matrix.copy(p.m); ob.matrixWorldNeedsUpdate = true }
      }
      if (W > GW || H > GH) { GW = Math.max(GW, W); GH = Math.max(GH, H); renderer.setSize(GW, GH, false) }
      const size = Math.min(w, h)
      shared.uRes.value = [W, H]
      shared.uPitch.value = Math.max(3, Math.min(7, size / 70)) * dpr
      shared.uWidth.value = Math.max(1.1, Math.min(3, size / 190)) * dpr * (opts.line || 1)
      renderer.setViewport(0, 0, W, H); renderer.setScissor(0, 0, W, H); renderer.setScissorTest(true)
      renderer.clear(); renderer.render(scene, camera)
      ctx.clearRect(0, 0, W, H); ctx.drawImage(gl, 0, GH - H, W, H, 0, 0, W, H)
    }

    // moves
    const ndc = new Vector2(), ray = new Raycaster(), bodies = parts.map((p) => p.objs[0])
    const hit = (x, y) => { const r = canvas.getBoundingClientRect(); ray.setFromCamera(ndc.set(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), camera); const h = ray.intersectObjects(bodies, false)[0]; return h ? parts[bodies.indexOf(h.object)].id : null }
    const moves = (spec.moves || []).filter((i) => i.on !== 'idle')
    const on = new Set()
    const mine = (i, id) => id != null && (i.hit || i.part == null ? !i.hit || list(i.hit).includes(id) : list(i.part).includes(id))
    const HOME = { pos: [0, 0, 0], rot: [0, 0, 0], scale: 1 }
    const go = (i, there) => later(() => { api.set(i.part, there ? i.to : Object.fromEntries(Object.keys(i.to).map((x) => [x, HOME[x]])), i.spring) }, i.delay || 0)
    const act = {
      down: (id) => { for (const i of moves) if (mine(i, id)) { if (i.on === 'press') { go(i, true); on.add(i) } else if (i.on === 'toggle') { const was = on.has(i); on[was ? 'delete' : 'add'](i); go(i, !was) } else if (i.on === 'kick') later(() => api.kick(i.part, i.kick, i.spring), i.delay || 0) } },
      up: () => { for (const i of moves) if (i.on === 'press' && on.delete(i)) go(i, false) },
      over: (id) => { for (const i of moves) if (i.on === 'hover') { const m = mine(i, id); if (m !== on.has(i)) { on[m ? 'add' : 'delete'](i); go(i, m) } } },
    }
    let grab = null
    const ear = (t, f, el = canvas) => { el.addEventListener(t, f); return () => el.removeEventListener(t, f) }
    const off = []
    if (opts.interactive !== false) {
      canvas.style.touchAction = 'pan-y'
      off.push(
        ear('pointermove', (ev) => {
          if (grab) {
            const dx = ev.clientX - grab.x, dy = ev.clientY - grab.y
            if (grab.move) { const i = grab.move, [lo, hi] = i.limit || [-1e9, 1e9]; api.set(i.part, { rot: grab.from.map((v, n) => (i.rot[n] ? Math.max(lo, Math.min(hi, v + (dx - dy) * i.rot[n])) : v)) }, { stiffness: 500, damping: 38 }) }
            else api.set(null, { rot: [Math.max(-40, Math.min(40, dy * 0.3)), dx * 0.6, 0] }, { stiffness: 420, damping: 34 })
            return
          }
          const r = canvas.getBoundingClientRect(), id = hit(ev.clientX, ev.clientY)
          canvas.style.cursor = id && moves.some((i) => mine(i, id)) ? 'pointer' : id ? 'grab' : ''
          if (ev.pointerType === 'mouse') { act.over(id); if (!still()) api.set(null, { rot: [((ev.clientY - r.top) / r.height - 0.5) * 12, ((ev.clientX - r.left) / r.width - 0.5) * 26, 0] }, { stiffness: 90, damping: 14 }) }
        }),
        ear('pointerdown', (ev) => {
          const id = hit(ev.clientX, ev.clientY); if (!id) return
          const mv = moves.find((i) => i.on === 'drag' && mine(i, id))
          grab = { x: ev.clientX, y: ev.clientY, move: mv, from: mv ? [...at(mv.part)[0].rot.t] : null }
          canvas.setPointerCapture(ev.pointerId); act.down(id)
        }),
        ...['pointerup', 'pointercancel'].map((t) => ear(t, () => { if (!grab) return; if (!grab.move) api.set(null, { rot: [0, 0, 0] }, { stiffness: 60, damping: 9 }); grab = null; act.up() })),
        ear('pointerleave', () => { if (!grab) { act.over(null); api.set(null, { rot: [0, 0, 0] }, { stiffness: 60, damping: 11 }) } }),
      )
    }

    const api = {
      el: slot, canvas, spec, parts: byId, touch, hit,
      set(id, t, r) { for (const p of at(id)) for (const x of ['pos', 'rot', 'scale']) if (t[x] != null) p[x].to([].concat(t[x]), o(r)); touch() },
      kick(id, t, r) { if (still()) return; for (const p of at(id)) for (const x of ['pos', 'rot', 'scale']) if (t[x] != null) p[x].kick([].concat(t[x]), r); touch() },
      explode(v, r) { k.to([v], o({ stiffness: 90, damping: 15, ...r })); touch() },
      play() {
        for (const i of moves) {
          if (i.on === 'kick') later(() => api.kick(i.part, i.kick, i.spring), i.delay || 0)
          else if (i.on === 'drag') { api.set(i.part, { rot: i.rot.map((v) => v * 70) }); later(() => api.set(i.part, { rot: [0, 0, 0] }), 700) }
          else if (!on.has(i)) { go(i, true); later(() => on.has(i) || go(i, false), (i.delay || 0) + (i.on === 'press' ? 220 : 1100)) }
        }
      },
      look(name, p) { look = name; if (p) pal = { ...pal, ...p }; paint(parts, shared, look, pal); touch() },
      palette(p) { api.look(look, p) },
      light(id, yes = true) { for (const p of parts) if (id == null || list(id).includes(p.id)) p.lit.to([yes ? 1 : 0], o()); touch() },
      /** hold a figure nobody can see (covered by another, say) */
      pause(yes = true) { paused = yes; if (!yes) touch() },
      /** where a part's centre is drawn, in px from the slot's top left */
      project(id) { const p = byId[id]; a.copy(p.c).applyMatrix4(p.m); return { x: W / dpr / 2 + a.x, y: H / dpr / 2 - a.y } },
      tick(dt) {
        if (!visible || !W || paused) return false
        let moving = false
        for (const s of springs) if (s.step(dt)) moving = true
        const idling = idles.length && !still()
        if (idling) idle(dt)
        if (moving || dirty || idling) { dirty = false; draw(); opts.onDraw?.(api) }
        return moving || idling
      },
      destroy() {
        if (!alive) return
        alive = false; views.delete(api); io.disconnect(); ro.disconnect(); off.forEach((f) => f()); timers.forEach(clearTimeout)
        disposeScene(scene, key); canvas.remove()
      },
    }
    const ro = new ResizeObserver(() => {
      dpr = Math.min(2, devicePixelRatio || 1)
      const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr)
      if (w === W && h === H) return
      W = canvas.width = w; H = canvas.height = h
      dirty = true; if (visible && W && H) { draw(); wake() }
    })
    const io = new IntersectionObserver(([x]) => { visible = x.isIntersecting; if (visible) touch() }, { rootMargin: '10%' })
    ro.observe(canvas); io.observe(canvas)
    if (opts.explode) k.to([opts.explode], { instant: true })
    views.add(api)
    return api
  }
  return { add, renderer, views, destroy() { cancelAnimationFrame(raf); [...views].forEach((v) => v.destroy()); document.removeEventListener('visibilitychange', wake); renderer.dispose(); renderer.forceContextLoss() } }
}
