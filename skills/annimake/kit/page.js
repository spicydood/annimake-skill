// annimake page runtime: lays the object and each landing out on screen, maps scroll to the timeline, lights the
// step across the middle of the screen, fades the title, and honours reduced motion (and ?still in the URL).
import { T } from './engine.js'

export function boot(spec, mount) {
  const html = document.documentElement
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('still')
  if (reduce) html.dataset.still = ''
  const top = document.querySelector('.top'), stepsEl = document.querySelector('.steps'), canvas = document.querySelector('.stage canvas')
  const steps = [...document.querySelectorAll('.step')]

  const fade = () => top.style.setProperty('--intro', String(Math.max(0, 1 - scrollY / (innerHeight * 0.45))))
  addEventListener('scroll', fade, { passive: true }); fade()

  // where a step's text sits while it holds (.step-in is sticky, so it is its children's offsetParent)
  const textBox = (s) => {
    const kids = [...s.firstElementChild.children], t = Math.min(...kids.map((k) => k.offsetTop))
    return { top: t, h: Math.max(...kids.map((k) => k.offsetTop + k.offsetHeight)) - t, w: Math.max(...kids.map((k) => k.offsetLeft + k.offsetWidth)) }
  }
  // The object fits a size x size square (spec.span = its largest extent, in spec units).
  //   wide screens  text on the left, the part lands just past it, the object fills the right and bleeds off it
  //   stacked       (phones, portrait tablets) the object on top, clear of the tallest step's text; the part lands
  //                 above the text on the right (phones) or beside it (tablets)
  const layout = () => {
    const W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight
    const pad = parseFloat(getComputedStyle(stepsEl).paddingLeft) || 24
    const boxes = steps.map(textBox)
    const stacked = W < 900 || (H > W && W < 1200)
    let obj, land
    if (stacked) {
      const phone = W < 600, pad0 = phone ? 24 : 48
      const room = Math.min(...boxes.map((b) => b.top)) - pad0 - 12
      const size = Math.max(120, Math.min(W * (phone ? 1.02 : 0.8), room))
      obj = { x: W * (phone ? 0.32 : 0.5), y: pad0 + size / 2, size }
      land = boxes.map((b) => {
        if (phone) { const w = W * 0.52, h = Math.max(80, Math.min(W * 0.5, b.top - 96)); return { x: W * 0.7, y: b.top - h / 2 - 20, w, h } }
        const from = pad + b.w + 32, w = W - pad - from
        return { x: from + w / 2, y: b.top + b.h / 2, w, h: Math.max(b.h, H * 0.22) }
      })
    } else {
      const from = pad + Math.max(...boxes.map((b) => b.w)) + 40, w = Math.min(W * 0.26, 420)
      const size = Math.min(H * 0.86, W * 0.48)
      obj = { x: Math.max(from + w + 24 + size / 2, W - size * 0.42), y: H * 0.52, size }
      land = boxes.map(() => ({ x: from + w / 2, y: H * 0.5, w, h: H * 0.5 }))
    }
    const below = top.offsetTop + top.offsetHeight + 24
    const intro = { x: stacked ? W / 2 : obj.x, y: below + obj.size / 2, size: obj.size }
    const y = (el) => el.getBoundingClientRect().top + scrollY
    const anchors = [[0, 0], ...steps.map((s, i) => [y(s) - H / 2, T.intro + i * T.beat])]
    const last = steps[steps.length - 1]
    anchors.push([y(last) + last.offsetHeight - H / 2, T.intro + steps.length * T.beat])
    return { anchors, intro, story: obj, land }
  }

  // the step across the middle of the screen is lit, and its part drawn in the accent
  let current = null
  const io = new IntersectionObserver((es) => {
    for (const e of es) {
      e.target.classList.toggle('on', e.isIntersecting)
      if (e.isIntersecting) current = e.target.dataset.part
      else if (current === e.target.dataset.part) current = null
    }
    dispatchEvent(new CustomEvent('annimake:pick', { detail: current }))
  }, { rootMargin: '-50% 0px -50% 0px' })
  steps.forEach((s) => io.observe(s))

  const fig = mount(canvas, { spec, reduce, layout, onReady: () => requestAnimationFrame(() => canvas.classList.add('on')) })
  fig.pick(current)
  document.fonts?.ready.then(() => fig.refresh())
  window.__annimake = fig
}
