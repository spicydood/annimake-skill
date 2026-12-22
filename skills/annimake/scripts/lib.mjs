// shared by build, check and look: bundling a spec, loading it in Node, finding a browser
import { execSync } from 'node:child_process'
import { existsSync, realpathSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

if (!import.meta.dirname) { console.error(`annimake: needs Node 20.11 or later, and this is ${process.version}`); process.exit(1) }
export const SKILL = resolve(import.meta.dirname, '..')
if (!existsSync(join(SKILL, 'node_modules', 'three'))) {
  console.log('annimake: first run, installing three, animejs, esbuild and playwright-core in the skill folder')
  execSync('npm install --no-fund --no-audit', { cwd: SKILL, stdio: 'inherit' })
}
const { build } = await import('esbuild')
export const bundle = async (contents, format = 'esm') => (await build({
  stdin: { contents, resolveDir: SKILL, loader: 'js' }, bundle: true, minify: true, format, target: 'es2022', write: false, legalComments: 'eof',
  alias: { 'annimake/shapes': join(SKILL, 'kit', 'shapes.js') }, nodePaths: [join(SKILL, 'node_modules')], logLevel: 'error',
})).outputFiles[0].text
/** is this file the one being run? (true through a symlinked folder too) */
export const isMain = (url) => !!process.argv[1] && url === pathToFileURL(realpathSync(process.argv[1])).href
export const kit = (f) => JSON.stringify(join(SKILL, 'kit', f))
export const nameOf = (p) => basename(p).replace(/\.anime\.js$|\.js$/, '')
const importText = async (t) => import(`data:text/javascript;base64,${Buffer.from(t).toString('base64')}`)
/** end on one plain line for a mistake we recognise; anything else keeps its stack, because that one is a bug */
export const plainly = (e) => { if (!/^annimake: /.test(e?.message)) throw e; console.error(e.message); process.exit(1) }
/** the spec, plus the kit functions the checks need, as one module so they share one copy of three */
export const load = async (path) => {
  if (!existsSync(path)) throw new Error(`annimake: no file at ${resolve(path)}`)
  const m = await importText(await bundle(`export { default as spec } from ${JSON.stringify(resolve(path))}\nexport { volume, outward } from ${kit('shapes.js')}\nexport { Vector3, Matrix4, Box3 } from 'three'`))
  if (!m.spec?.parts) throw new Error(`annimake: ${path} has no default export with parts`)
  return m
}
export async function browser() {
  const { chromium } = await import('playwright-core')
  const args = ['--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  for (const o of [{ channel: 'chrome' }, { channel: 'msedge' }, {}]) try { return await chromium.launch({ ...o, args }) } catch {}
  throw new Error('annimake: no browser found. Install Chrome, or run: npx playwright-core install chromium')
}
