// annimake build: node build.mjs <name>.anime.js [out.html] [--as toy|story|embed]
//   toy    (default) one page, one live figure that answers the pointer
//   story  a scroll story: the figure comes apart, each step's part lands flat beside its text (needs steps)
//   embed  <name>.embed.js for a page you already have: <div id="x"></div> and annimake.<name>('#x')
// Everything is bundled into the one file it writes. No CDN, no network.
import { writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { bundle, isMain, kit, load, nameOf, plainly } from './lib.mjs'

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const safe = (js) => js.replace(/<\/script/gi, '<\\/script')
const from = (p) => `import spec from ${JSON.stringify(resolve(p))}`
const PAL = { paper: '#f4f4f1', ink: '#161616', accent: '#ff3b1f' }

export async function toy(path) {
  const { spec } = await load(path), ground = spec.ground || '#dcdcd8'
  const js = await bundle(`${from(path)}\nimport { createStage } from ${kit('stage.js')}\nwindow.figure = createStage().add(document.querySelector('main'), spec, { fill: 0.72 })\nlet k = 0; document.querySelector('#play').onclick = () => figure.play()\ndocument.querySelector('#apart').onclick = (e) => { k = 1 - k; figure.explode(k); e.target.textContent = k ? 'Put it together' : 'Take it apart'; e.target.setAttribute('aria-pressed', !!k) }`)
  return { spec, page: `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(spec.title)}</title>
<style>
html, body { margin: 0; height: 100%; background: ${ground}; }
main { height: 100dvh; overflow: hidden; }
nav { position: fixed; left: 0; right: 0; bottom: 24px; display: flex; gap: 8px; justify-content: center; }
button { font: 500 15px/1 ui-sans-serif, system-ui, sans-serif; padding: 12px 16px; border: 0; border-radius: 6px; background: #161616; color: #f4f4f1; cursor: pointer; }
button:active { transform: translateY(1px); }
</style>
</head>
<body>
<main></main>
<nav><button id="play">Move it</button><button id="apart" aria-pressed="false">Take it apart</button></nav>
<script type="module">${safe(js)}</script>
</body>
</html>
` }
}

export async function embed(path) {
  const { spec } = await load(path), id = spec.name.replace(/[^a-z0-9]+(.)?/gi, (_, c) => (c || '').toUpperCase())
  const js = await bundle(`${from(path)}\nimport { createStage } from ${kit('stage.js')}
const A = (window.annimake ||= {}); A[${JSON.stringify(id)}] = (el, opts) => (A.stage ||= createStage()).add(typeof el === 'string' ? document.querySelector(el) : el, spec, opts)`, 'iife')
  return { spec, id, js }
}

export async function story(path) {
  const { spec } = await load(path)
  if (!spec.steps?.length) throw new Error('annimake: a story needs steps: [{ part, title, text }]')
  const js = await bundle(`${from(path)}\nimport { mount } from ${kit('engine.js')}\nimport { boot } from ${kit('page.js')}\nboot(spec, mount)`)
  // a coloured figure stands on its own ground, a black and white one on ink; the text takes whichever reads
  const pal = { ...PAL, ...(spec.palette || {}) }, ink = pal.ink, lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.21 * r + 0.72 * g + 0.07 * b }
  const page = spec.ground && !['manga', 'hatch'].includes(spec.look) && /^#[0-9a-f]{6}$/i.test(spec.ground) ? spec.ground : ink
  if (lum(page) > 0.18) pal.paper = ink
  pal.ink = page
  const steps = spec.steps.map((s) => `  <article class="step" data-part="${esc(s.part)}"><div class="step-in">
    <h2>${esc(s.title)}</h2>
    ${s.text ? `<p>${esc(s.text)}</p>` : ''}
  </div></article>`).join('\n')
  return { spec, page: `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(spec.title)}</title>
<meta name="description" content="${esc(spec.lede || spec.title)}">
<style>
:root { --paper: ${pal.paper}; --ink: ${pal.ink}; --accent: ${pal.accent}; --pad: clamp(20px, 5vw, 64px); color-scheme: dark; }
* { box-sizing: border-box; }
html { background: var(--ink); }
body { margin: 0; background: var(--ink); color: var(--paper); font: 400 17px/1.55 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }
.top { position: absolute; left: 0; right: 0; top: 0; z-index: 3; padding: clamp(64px, 9vw, 128px) var(--pad) 0; pointer-events: none; opacity: var(--intro, 1); }
h1 { margin: 0; font-size: clamp(44px, 8vw, 112px); line-height: .95; letter-spacing: -.02em; font-weight: 700; max-width: 12ch; }
.lede { margin: 24px 0 0; max-width: 36ch; font-size: clamp(17px, 1.6vw, 21px); }
.story { position: relative; }
.stage { position: sticky; top: 0; height: 100vh; margin-bottom: -100vh; z-index: 1; pointer-events: none; }
.stage canvas { display: block; width: 100%; height: 100%; opacity: 0; transition: opacity .8s cubic-bezier(.16, 1, .3, 1); }
.stage canvas.on { opacity: 1; }
.steps { position: relative; z-index: 2; padding: 110vh var(--pad) 0; pointer-events: none; }
.step { height: 150vh; }
.step-in { position: sticky; top: 0; height: 100vh; display: flex; flex-direction: column; justify-content: center; max-width: min(34vw, 440px); opacity: 0; transition: opacity .5s cubic-bezier(.16, 1, .3, 1); }
.step.on .step-in { opacity: 1; }
.step-in > * { margin: 0; }
.step h2 { font-size: clamp(26px, 3vw, 40px); line-height: 1.1; font-weight: 650; }
.step p { margin-top: 12px; max-width: 38ch; text-wrap: pretty; }
.end { position: relative; z-index: 3; background: var(--ink); padding: 30vh var(--pad); }
.end p { margin: 0; max-width: 40ch; }
@media (max-width: 899px), (orientation: portrait) and (max-width: 1199px) {
  .step-in { justify-content: flex-end; padding-bottom: 7vh; max-width: min(100%, 560px); }
}
@media (max-width: 599px) { .step-in { max-width: none; } .step p { font-size: 15px; } }
html[data-still] .stage canvas, html[data-still] .step-in { transition: none; }
</style>
</head>
<body>
<header class="top">
  <h1>${esc(spec.title)}</h1>
  ${spec.lede ? `<p class="lede">${esc(spec.lede)}</p>` : ''}
</header>
<main class="story" aria-label="${esc(spec.title)}, one part at a time">
<div class="stage" aria-hidden="true"><canvas></canvas></div>
<div class="steps">
${steps}
</div>
</main>
<footer class="end"><p>${esc(spec.outro || '')}</p></footer>
<script type="module">${safe(js)}</script>
</body>
</html>
` }
}

if (isMain(import.meta.url)) {
  const args = process.argv.slice(2), i = args.indexOf('--as'), as = i < 0 ? 'toy' : args.splice(i, 2)[1]
  const [file, outArg] = args
  if (!file || !['toy', 'story', 'embed'].includes(as)) { console.error('usage: node build.mjs <name>.anime.js [out] [--as toy|story|embed]'); process.exit(2) }
  const r = await { toy, story, embed }[as](file).catch(plainly)
  const out = resolve(outArg || join(dirname(resolve(file)), nameOf(file) + (as === 'embed' ? '.embed.js' : '.html'))), text = r.page || r.js
  writeFileSync(out, text)
  console.log(`annimake: ${out} (${(text.length / 1024).toFixed(0)} KB)`)
  if (as === 'embed') console.log(`use it: <script src="${nameOf(file)}.embed.js"></script> then annimake.${r.id}('#your-element')`)
}
