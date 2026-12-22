# Modelling

## The spec

```js
import { box, cyl, lathe, merge, at, place } from 'annimake/shapes'

export default {
  name: 'kettle',                 // file-safe
  title: 'Kettle',
  ground: '#ffd21f',              // the colour behind it
  look: 'pop',                    // pop | cel | manga | hatch | blueprint
  view: { yaw: -30, tilt: 18, roll: 0 },
  palette: { accent: '#ff3b1f' }, // optional: paper, ink, accent, or names of your own to use as colours
  parts: [ /* 6 to 12 */ ],
  moves: [ /* what it does */ ],
  lede: '', steps: [], outro: '',  // only for a story: steps are { part, title, text }
}
```

A part:

| Key | |
|---|---|
| `id` | A short name. Moves and steps use it |
| `color` | Hex, or a palette name |
| `geo: () => ...` | The shape. Build it round its own origin |
| `at: place(x, y, z, { rx, ry, rz })` | Its seat in the object |
| `pivot: [x, y, z]` | What it turns about, in its own coordinates. The default is its centre. **Hinges, arms and lids need one** |
| `rides: 'head'` | It goes wherever that part goes, and can still move by itself: ears and eyes on a head, a wheel on a fork, a knob on a lid |
| `out: [x, y, z]` | Where it slides when the object comes apart, in the object's own axes and units. Big parts need 40 to 100. The default is straight out from the middle. Riders need their own |
| `details: [{ color, geo }]` | Flat unlit marks on the surface: screens, windows, labels, pupils |
| `extra: () => geo` | The same, in ink |
| `crease: false` | No inner lines. For fine lattices and spines |
| `line: 0.4` | Outline weight. Thin parts (strings, wires, spokes) drown in a full one; 0 is none |
| `glow: true` | Takes no shade: bulbs, flames, screens |
| `floats: true` | It is meant to hang in the air |
| `land: [rx, ry, rz]` | Story only: the turn that shows it face-on. Found for you if left out |

**Y is up, +Z faces the viewer, about 100 units across.** Framing, scale and shadows are worked out for you.
Everything that calls a shape goes inside `geo`, `extra` or `details`.

## Shapes

| Helper | Makes |
|---|---|
| `box(w, h, d, r)` | A rounded box, centred |
| `cyl(r, h, n, rTop)` · `cone(r, h)` | Along Y, centred. `rTop` tapers it. A small `n` gives flat sides |
| `ball(r, [sx, sy, sz])` · `dome(r, h)` · `capsule(r, h)` | Ball or egg · half ball standing on y = 0 · pill along Y |
| `lathe([[r, y], ...], segs)` | Anything turned: bowls, lenses, bottles, wheels, cups, domes. `segs` 8 gives an octagon |
| `ring(r0, r1, h)` · `torus(R, r, arc)` | Washer · doughnut, both lying flat |
| `loft([[y, w, d, squareness, x, z], ...])` | Soft bodies from stacked slices: animals, cars, shoes, fuselages, faces. Squareness 2 is oval, 4 a soft box, 8 square |
| `sweep([[x, y, z], ...], r)` | A round bar along a curve: handles, cables, horns, tails. `r` may be `[start, end]` or a function |
| `tube(a, b, r)` · `helix(R, h, turns, r)` | A straight bar · a spring |
| `extrude(outline, depth, bevel, holes)` | A flat outline with thickness, facing +Z |

Outlines for `extrude`: `circle(r, n, x, y)`, `rrect(w, h, r, x, y)`, `poly(n, r)`, `star(n, r0, r1)`, `cog(teeth, r0, r1)`, and
`flow([[x, y], ...])`, which runs a smooth line through a few points. `flow` is how you draw leaves, fins, wings, toast.

Placing: `at(g, x, y, z, { rx, ry, rz })` moves a piece (rolls rz, pitches rx, turns ry, then moves). `merge([...])` joins
pieces into one part. `both(g)` adds the mirror image. `mirror(g, 'x')`, `around(g, n, r, y)` and `grid(g, nx, nz, dx, dz)` copy.
`polar(r, deg, y)` gives a point round Y: 0 faces +Z, 90 faces +X. Use `g.clone()` to place one shape twice.

To lie things down: `{ rx: 90 }` turns a lathe or cylinder to face the viewer (its top comes to +Z); `{ rx: -90 }` lays an extrude flat, face up;
`{ rz: -90 }` points a lathe's top along +X. To loft along Z (fish, planes), stack slices as usual and wrap it in `at(..., { rx: 90 })`:
a slice's y becomes z, and its z offset becomes **-y**.

## Moves

| `on` | |
|---|---|
| `press` | `{ part, to: { pos, rot, scale } }` Goes there while held |
| `toggle` | `{ part, to }` Click there, click back |
| `kick` | `{ part, kick: { pos, rot } }` A knock. It springs home. It peaks at about 1/40 of the number: 800 swings 20 degrees, 200 hops 5 units. A looser `spring` swings further |
| `hover` | `{ part, to }` While the pointer is on it |
| `drag` | `{ part, rot: [0, 1, 0], limit: [-140, 140] }` Degrees per pixel: dials, levers, limbs |
| `idle` | `{ part, spin: [0, 90, 0] }` in degrees a second, or `{ part, sway: { pos, rot }, period, phase }` |

`part` may be a list. Leave it out for the whole object. `hit: [...]` lists what triggers a move when it isn't the part that
moves: let people click the big obvious thing. `delay` in ms chains moves. `spring: { stiffness, damping }`: 260 and 18 is
snappy; damping under 10 wobbles; stiffness near 100 is heavy; 2400 and 5 is a plucked string. It works on every move but drag and idle. Poses are in the part's own frame, before its seat.

Dragging the body already turns the object, and it already leans towards the pointer. Give it one main move on the biggest
target, one or two on small parts, and one quiet idle.

## Rules that bite

- **Proportion beats detail.** Oversize the head, the wheels, the knob. Real proportions look thin when drawn this way.
- **Seat parts into each other** by a unit or two. A gap shows as a bright line.
- **Never leave two faces at the same depth.** Lift details 0.2 to 1 unit off the surface or they flicker.
- **Details are flat colour.** They take no shade, so keep them to marks. Anything with volume is a part.
- **Black parts need a dark grey** (`#23252b`), or the ink lines vanish into them.
- **Follow curved surfaces with your marks.** A flat plate on a ball sinks at its edges. For a band, use a slightly larger lathe. For stripes, run a `sweep`
  along the surface and sink it until under a unit shows. See `cat`.
- **Pick a yaw that shows the telling side.** Fronts with depth: -25 to -40. Long things (cars, fish): build them along X or Z and turn
  until the nose comes forward. Flat things (keyboards, plates): tilt 36 to 50.
- **Ground against object.** Choose a strong ground that none of the big parts share.

## A story

`steps: [{ part, title, text }]`, 3 to 6 of them. Each step's part leaves the object, turns face-on and lies beside its
text while the reader scrolls. `lede` and `outro` are the lines at the top and the end; without an outro the page just stops.
The page takes the `ground` colour (ink, in manga and hatch). `moves` do nothing in a story, so leave them out. `lift` overrides `out` for the way it leaves.

## In an existing page

```html
<div id="kettle" style="aspect-ratio: 1"></div>
<script src="kettle.embed.js"></script>
<script>const kettle = annimake.kettle('#kettle')</script>
```

It returns the live figure: `kettle.play()`, `kettle.explode(0..1)` (tie it to scroll), `kettle.look('manga')`,
`kettle.set('lid', { rot: [0, 0, 70] })`, `kettle.light('lid')`, `kettle.destroy()`. Options: `annimake.kettle(el, { look, palette, view,
fill: 0.84, interactive: true, label })`. Any number of figures share one graphics context. The canvas is transparent, so `ground` is not
drawn: check the figure against the page's own background. It stops drawing
off screen, and honours reduced motion. In a bundler, import `kit/stage.js` and the spec instead, and alias
`annimake/shapes` to `kit/shapes.js`.
