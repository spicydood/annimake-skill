# annimake

Draw anything like it's anime.

annimake is a free skill for Claude Code. It makes 3D drawings for your website, shop, app or blog. You name an object and answer a few questions. You get one file to add to your page, with a drawing people can spin, click and pull apart.

![Eight annimake drawings: a cat, a camera, ramen, a robot, a van, a guitar, a toaster and a corner shop](.github/figures.png)

**[See what you can use it for](https://annimakeskill.pages.dev/uses/)** · [Play with 38 drawings](https://annimakeskill.pages.dev/things/) · [Docs](https://annimakeskill.pages.dev/docs/)

## Install it

```bash
npx skills add spicydood/annimake-skill
```

Then open Claude Code and type:

```
/annimake a toaster
```

You need Node 20.11 or later, and Chrome or Edge. It uses the browser to look at its own drawings. The first time you run it, it installs a few packages in its own folder.

You can also copy `skills/annimake` into `~/.claude/skills` by hand.

## What you can use it for

- **The top of your website.** Show people what you sell as soon as they arrive.
- **A product page.** Let people drag a slider to look inside.
- **A how-it-works guide.** Light up one part at a time while you explain it.
- **A 404 page.** Give people something nice when a link is broken.
- **An empty screen in your app.** Fill the blank screen new users see first.
- **A blog or portfolio.** Make your page easy to remember.

There's [a working example of each one](https://annimakeskill.pages.dev/uses/), with the line you'd type to get it. You can use annimake for paid work too.

## Add one to your page

Tell annimake the drawing is for a page you already have. It can add it for you, or you can do it yourself:

```html
<div id="coffee" style="aspect-ratio: 1"></div>
<script src="coffee.embed.js"></script>
<script>annimake.coffee('#coffee')</script>
```

We've tested this on a plain HTML page and in React. One drawing is about 150 KB to download.

## How it works

1. **It asks you a few questions.** What the object is, where you'll use it, which style and colours you want, and what should happen when someone clicks it. You can also give it a photo.
2. **It draws the object.** The drawing is one small code file, split into parts with names.
3. **It checks its own work.** It opens the drawing in a real browser, looks at it from every side, and fixes what's wrong.
4. **It gives you a file.** Pick a page of its own, a story that comes apart as you scroll, or a script for a page you already have. Everything is inside that one file.

There are five styles: Pop, Cel, Manga, Hatch and Blueprint. You can switch between them at any time.

## What we tested

- **Can people tell what the drawings are?** We showed 24 of them, without names, to a Claude that had never seen them. It named all 24. In a later test with 29, it got 28.
- **Does it work for someone new?** Two AI agents got only the skill's folder and four objects it had no example for. They finished all four: the cat, the guitar, the bicycle and the typewriter. Another agent made the claw machine in 7 minutes, once its questions were answered.
- **Does it work in Safari?** A finished drawing and the website both work in Safari's engine, at computer and phone sizes.
- **Not tested yet:** real phones, Windows and Firefox. If something breaks, please [open an issue](https://github.com/spicydood/annimake-skill/issues).

## What's in this repo

Everything is in `skills/annimake`: the instructions, the drawing code, the scripts and 38 examples. To check that the examples work:

```bash
cd skills/annimake && npm install && node scripts/check.mjs examples/*.anime.js
```

Free under the MIT licence. Built with [three.js](https://threejs.org) and [anime.js](https://animejs.com).
