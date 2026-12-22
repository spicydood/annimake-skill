---
name: annimake
description: Draw any object as an anime-style, cel-shaded, ink-lined 3D figure that moves, answers the pointer and comes apart. Use when someone runs /annimake, or wants an object, product, photo or idea (a camera, a burger, a van, a cactus, a shop) turned into a toon, manga, screentone or cartoon-looking 3D illustration, an interactive web figure, or a scroll story. It asks a few questions first, then builds.
argument-hint: "[what to draw, or a photo of it]"
---

# annimake

You turn an object into a live three.js figure drawn like anime: flat colour bands, screentone, an ink line. You write
one file, `<name>.anime.js`. The kit does the light, the line, the framing, the springs and the page.

Every path below is inside this skill's folder. Call it SKILL and run the scripts from the person's own directory.
The first run installs its packages in SKILL by itself.

## 1. Ask

Always ask before drawing, even when the request looks complete, because the answers change what you build. Use the
AskUserQuestion tool. Without that tool, ask the same things as a short numbered list and stop until they answer.

**First round**, one call, up to four questions. Leave out any the person has already answered:

1. **What is it?** Only if they named nothing and gave no photo. Offer three objects that suit their project if you
   can see one, and let them type their own.
2. **Where is it going?** A page of its own · Inside a page I already have · A scroll story that takes it apart
3. **How should it look?** Pop: full colour with ink dots · Cel: full colour, flat, like television · Manga: black and
   white with dots · Something else (hatch: pen strokes; blueprint: white line on blue)
4. **What colours?** Two or three real palettes for *this* object, named by what they are ("red enamel, cream, brass"),
   plus the project's own colours if you found any.

**Second round**, one call, written for this object. This is where they get what they pictured:

1. **What happens when you touch it?** (Not for a story: there the scroll moves it.) Three moves this object would really make: a toaster drops its bread, a lamp
   nods, a padlock opens. Allow more than one.
2. **Which version of it?** Two to four shapes it comes in: a boxy camper or a rounded one, an old phone or a new one.
   Skip it when a photo has settled this.
3. **What must be there?** The details that would make them say "that's mine". Allow more than one.
4. For a story: **which parts get a stop, and in what order?**

Then say the plan in one or two lines (object, version, look, colours, moves, output) and start. Don't ask for approval
of the plan. If they said "just do it" or can't answer, choose the most recognisable version and list what you chose
when you hand over.

## 2. Model

1. With a photo: look at it, and write down the parts, their proportions and their colours before any code.
2. Read `references/modelling.md`: the spec, the shapes, the rules.
3. Find the object's family in `references/recipes.md`. It says which shapes make it, what makes it recognisable, and
   how it moves. If the object isn't there, take its nearest neighbour.
4. Read the one or two examples in `examples/` that the recipe points to.
5. Write `<name>.anime.js` in the person's directory.

Start from the silhouette. Get the big shapes and proportions right, then add the two or three features nobody would
draw it without, then stop. 6 to 12 parts is the range that reads, counting a row of
keys or a set of strings as one.

## 3. Look

```bash
node SKILL/scripts/check.mjs <name>.anime.js                      # geometry only, instant
node SKILL/scripts/look.mjs <name>.anime.js [--ref photo.png]     # draws it: <name>-look.png
```

Fix everything `check` reports. Then open the sheet `look` writes and judge it yourself. A clean exit only means it drew.

| On the sheet | If not |
|---|---|
| You would name the object from "small, as in a list" alone | Exaggerate the feature that identifies it. Don't add parts |
| It looks right from all four sides and from above | Something is hollow, floating or one-sided: fix that part |
| "Apart" shows every part clear of the others | Set `out` on the ones that overlap |
| Each move goes the way the real thing does, from the right hinge | Set `pivot`; flip the sign of `rot` |
| In a story, each landed part is clear of the object, and you can tell what it is | Set `land`, or give that step to another part |
| Neighbouring parts differ in colour | Change one. A figure in one colour goes flat |
| It matches the photo and the answers from step 1 | Go back to the answers, line by line |

Expect two or three rounds. Look again after every change.

## 4. Build

```bash
node SKILL/scripts/build.mjs <name>.anime.js                # <name>.html, a page with the live figure
node SKILL/scripts/build.mjs <name>.anime.js --as story     # <name>.html, the scroll story (needs steps)
node SKILL/scripts/build.mjs <name>.anime.js --as embed     # <name>.embed.js, for an existing page
```

Each is one file with everything inside. For an existing page, add the script and the slot yourself, give the slot a
size, and check that it draws there. No page to be found? Ask which one, or hand over the file with the three lines that use it.

## 5. Hand over

Give the file and the sheet. Say in a line or two what it does when touched and what you chose for them. Mention
anything you could not check, such as a real phone. Then ask one question: **what should change?** Edit only the
`.anime.js`, look again, build again.

## Keep to

- Don't edit `kit/` for one figure. If the kit can't do something, say so.
- No logos, brand names or lettering on the object unless they own them and ask. Use a blank badge or bars for text.
- In a story, never invent facts about a specific product. Say what that kind of part does.
