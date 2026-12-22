// annimake look: node look.mjs <name>.anime.js [--ref photo.png] [--grid]
// Draws the figure in a real browser and lays it out on one sheet, <name>-look.png: the photo, the figure at rest,
// from four sides, small, apart, and every move at its far end. A spec with steps also gets its scroll story shot
// at 1440 and 390 wide. --grid: many specs, one tile each, on annimake-look.png.
// Exits 1 on a check error, a page error, a figure that never draws, or one cut off by its frame.
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { bundle, browser, kit, nameOf, plainly } from './lib.mjs'
import { check } from './check.mjs'
import { story } from './build.mjs'

const args = process.argv.slice(2), files = args.filter((a) => a.endsWith('.js')).map((a) => resolve(a))
const ref = args.includes('--ref') ? resolve(args[args.indexOf('--ref') + 1]) : null, grid = args.includes('--grid')
if (!files.length) { console.error('usage: node look.mjs <name>.anime.js [--ref photo.png] [--grid]'); process.exit(2) }
const problems = [], tmp = mkdtempSync(join(tmpdir(), 'annimake-'))
for (const f of files) { const r = await check(f).catch(plainly); if (!grid) console.log(`${r.spec.name}: ${r.spec.parts.length} parts, ${Math.round(r.tris / 1000)}k triangles, ${r.size.join(' x ')}`); r.errors.forEach((e) => problems.push(`${r.spec.name}: ${e}`)); r.warnings.forEach((e) => console.log(`warning: ${r.spec.name}: ${e}`)) }
if (problems.length) { console.log('PROBLEMS:\n- ' + problems.join('\n- ')); process.exit(1) }

const b = await browser().catch(plainly)
const img = (p) => `data:image/png;base64,${readFileSync(p).toString('base64')}`
async function sheet(specs, out, extra = []) {
  const js = await bundle(`import { createStage } from ${kit('stage.js')}
import { peak } from ${kit('spring.js')}
${specs.map((f, i) => `import s${i} from ${JSON.stringify(f)}`).join('\n')}
const stage = createStage({ reduce: true }), root = document.body, all = []
const tile = (label, spec, opts = {}, cls = '', after) => { const f = document.createElement('figure'); f.className = cls; f.style.background = spec.ground || '#dcdcd8'; const d = document.createElement('div'); f.append(d); const c = document.createElement('figcaption'); c.textContent = label; f.append(c); root.append(f)
  const v = stage.add(d, spec, { ...opts, interactive: false }); after?.(v); all.push([label, v, cls]) }
const specs = [${specs.map((_, i) => `s${i}`)}]
if (${grid}) specs.forEach((s) => tile(s.name, s))
else { const s = specs[0], y = s.view?.yaw ?? -32
  tile('at rest', s, {}, 'big'); tile('small, as in a list', s, {}, 'small')
  for (const d of [90, 180, 270]) tile('turned ' + d, s, { view: { yaw: y + d } })
  tile('from above', s, { view: { tilt: 65 } }); tile('apart', s, { explode: 1 }, 'big')
  ;(s.moves || []).forEach((m, i) => { const pk = m.kick && peak(m.spring), far = (a, k) => (a || [0, 0, 0]).map((r) => r * k)
    if (m.on === 'idle') { if (m.sway) tile('move ' + (i + 1) + ': idle ' + (m.part || 'all') + ', end of its sway', s, {}, '', (v) => v.set(m.part, { rot: far(m.sway.rot, 1), pos: far(m.sway.pos, 1) })); return }
    tile('move ' + (i + 1) + ': ' + m.on + ' ' + (m.part || 'all'), s, {}, '', (v) => v.set(m.part, m.to || (m.kick ? { rot: far(m.kick.rot, pk), pos: far(m.kick.pos, pk), scale: 1 + (m.kick.scale || 0) * pk } : { rot: far(m.rot, 60) }))) })
  for (const l of ['manga', 'pop', 'cel', 'hatch', 'blueprint']) tile('look: ' + l, l === 'blueprint' ? { ...s, ground: '#2746ff' } : s, { look: l }) }
setTimeout(() => { window.report = all.map(([label, v, cls]) => { const c = v.canvas, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let on = 0, edge = 0
  for (let i = 3, n = 0; i < d.length; i += 4, n++) if (d[i] > 40) { on++; const x = n % c.width, y = (n / c.width) | 0; if (x < 2 || y < 2 || x > c.width - 3 || y > c.height - 3) edge++ }
  return { label, share: on / (d.length / 4), edge } }) }, 1200)`)
  const p = await b.newPage({ viewport: { width: 1500, height: 200 }, deviceScaleFactor: 1 })
  p.on('pageerror', (e) => problems.push(`page error: ${e.message}`)); p.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`))
  const html = join(tmp, 'sheet.html')
  writeFileSync(html, `<!doctype html><style>body{margin:0;padding:8px;background:#fff;display:grid;grid-template-columns:repeat(${grid ? 6 : 5},1fr);gap:8px;grid-auto-flow:dense;font:12px ui-monospace,monospace}figure{margin:0;position:relative}figure div{aspect-ratio:1}figure.big{grid-column:span 2;grid-row:span 2}figure.wide{grid-column:span 2}figure.small div{width:96px;margin:auto;padding:calc(50% - 48px) 0}figcaption{position:absolute;left:8px;top:6px;color:#000;background:#fff;padding:1px 5px}img{width:100%;display:block}</style>${extra.map(([l, s]) => `<figure class="${l === 'the photo' ? 'big' : l.startsWith('story 1440') ? 'wide' : ''}"><img src="${s}"><figcaption>${l}</figcaption></figure>`).join('')}<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>`)
  // every tile must be on screen to draw, so give the page a window as tall as itself
  await p.goto(pathToFileURL(html).href); const h = await p.evaluate(() => document.documentElement.scrollHeight)
  await p.setViewportSize({ width: 1500, height: Math.min(h, 12000) })
  await p.waitForFunction(() => window.report, null, { timeout: 60000 }).catch(() => problems.push('the sheet never drew'))
  await p.waitForTimeout(400)
  for (const r of (await p.evaluate(() => window.report)) || []) {
    if (r.share < 0.02) problems.push(`"${r.label}": drew almost nothing`)
    else if (r.edge > 12 && !r.label.startsWith('move')) problems.push(`"${r.label}": runs off its frame`)
  }
  await p.screenshot({ path: out, fullPage: true }); await p.close()
  console.log(`sheet: ${out}`)
}

async function shootStory(file) {
  const html = join(tmp, 'story.html'), shots = []
  writeFileSync(html, (await story(file)).page)
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } })
    p.on('pageerror', (e) => problems.push(`story ${w}: ${e.message}`))
    await p.goto(pathToFileURL(html).href)
    try { await p.waitForFunction(() => document.querySelector('.stage canvas.on'), null, { timeout: 20000 }) } catch { problems.push(`story ${w}: never drew`); continue }
    const tops = await p.evaluate(() => [...document.querySelectorAll('.step')].map((e) => [e.dataset.part, e.getBoundingClientRect().top + scrollY]))
    for (const [n, y] of [['top', 0], ...tops.map(([id, t]) => [id, t + h * 0.25])]) {
      await p.evaluate((y) => scrollTo(0, y), Math.round(y)); await p.waitForTimeout(1300)
      const f = join(tmp, `${w}-${n}.png`); await p.screenshot({ path: f }); shots.push([`story ${w}: ${n}`, img(f)])
    }
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) problems.push(`story ${w}: scrolls sideways`)
    await p.close()
  }
  return shots
}

if (grid) await sheet(files, resolve('annimake-look.png'))
else for (const f of files) {
  const { spec } = await check(f)
  await sheet([f], join(dirname(f), `${nameOf(f)}-look.png`), [...(ref ? [['the photo', img(ref)]] : []), ...(spec.steps ? await shootStory(f) : [])])
}
await b.close()
if (problems.length) { console.log('PROBLEMS:\n- ' + [...new Set(problems)].join('\n- ')); process.exit(1) }
console.log('OK. Now read the sheet.')
