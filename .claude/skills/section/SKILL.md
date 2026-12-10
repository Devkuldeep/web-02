---
name: section
description: Fast loop for this repo. Turn one reference image into a coded section on its own git branch, show it to the user, and ship it once approved. Use when the user gives an image (with or without a name) and wants it converted to code.
argument-hint: <name, e.g. hero-01> + attached image
---

Convert the attached reference image into a page section, show it to the user, and ship it once they approve. One image = one branch.
Name: $ARGUMENTS (if empty, derive `<type>-<nn>` from what the image shows, e.g. `pricing-01`, using the next free number).

Work fast: no version lookups beyond `npm outdated`, no long written audit, no questions unless the image is missing.
The stack is installed and pinned in `package.json`; add a package only when the section cannot be built without it (usually just a Fontsource font).

## Steps

1. If a previous section is still checked out, it was shown and the user has moved on or approved: ship it first (step 7). Then `scripts/new.sh <name>`.
2. Measure the reference with `scripts/ref.py <image> --edges --pick x,y ... --box x,y,w,h ...` (content bounds, colours, zoomed crops). Convert positions to a 1440 layout: scale = 1440 / width of the reference's page area.
3. Assets the user supplied: `scripts/asset.py <src> src/assets/<name>/<file>.webp --trim`. Everything else comes from `placeholder-images/` (list the folder first, match the aspect ratio).
4. Build:
   - Markup in `<name>.html`, Tailwind utilities first. Replace the `@theme` tokens and font `@import`s in `src/styles.css` with this section's palette and type scale.
   - Never give a colour token and a size token the same name (`--color-body` + `--text-body` both become `text-body` and one silently loses).
   - When a base font size and a responsive one are combined (`text-[2rem] leading-10 lg:text-title`), the base `leading-*` still wins at `lg`: add an explicit `lg:leading-[...]`.
   - Motion: use the kit in `src/lib/motion.js` through data attributes (`data-reveal-group`, `data-reveal="up|fade|mask|rise|scale"`, `data-delay`, `data-stagger`, `data-start`, `data-parallax`). Write `src/animations/<name>.js` (exporting `init<Name>()` that returns early when its root is missing) only for something the kit cannot do. Never edit `main.js`, `vite.config.js` or the files in `src/lib/` on a section branch.
   - Hover: reuse `.hover-color`, `.hover-underline`, `.hover-lift`, `.hover-zoom` from `src/styles.css`; add section-specific hover CSS in `@layer components`, class names prefixed by the section type.
   - An element positioned with the CSS `translate`/`rotate`/`scale` properties must not carry `data-reveal` or be a GSAP target (GSAP overrides them): animate a child or wrapper.
   - Mirror the reference; transcribe readable copy; no extra sections. Target 1440 exactly, then sensible layouts at 1024, 768 and 390.
5. QA:
   - `scripts/shot.sh <name> <height> --only 1440` then `scripts/compare.py <name> <image> --box <page area> --top <offset>`; read `.shots/<name>/compare.png` (the overlay doubles anything misaligned). Use `--zoom` for details. Fix and repeat, two rounds at most unless something is clearly broken.
   - Then one full `scripts/shot.sh <name> <height>` for the other widths and one `--motion` run to confirm the animated path ends in the same state as the reduced-motion one.
   - Hover or other forced states: `scripts/shot.sh <name> <height> --only 1440 --css '<rules>'`.
6. Show, then stop: run `scripts/show.sh`. Give the user the URL, what matches and what was guessed, in at most six lines, and end the turn. Do not ship in the same turn.
7. Ship only after the user approves or moves on to the next image (apply requested changes and show again first): `SHIP_TRAILER="<the Co-Authored-By line for this session>" scripts/ship.sh "Add <name>: <short description>"`. It builds, commits, pushes, verifies the commit is on GitHub, switches back to `main`, deletes the local branch and stops the dev server. If it fails, stop and report; never delete the branch by hand.
8. Report the branch URL in one line.

## Improving the shared base

A fix or addition that every section should get (motion presets, hover utilities, scripts) belongs on `main`, not on the section branch: ship the section, make the change on `main`, commit and push it.
