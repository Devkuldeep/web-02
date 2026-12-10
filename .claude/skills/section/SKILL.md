---
name: section
description: Fast loop for this repo. Turn one reference image into a coded section on its own git branch, push it, and clean up locally. Use when the user gives an image (with or without a name) and wants it converted to code and shipped.
argument-hint: <name, e.g. hero-01> + attached image
---

Convert the attached reference image into a page section, show it to the user, and ship it once they approve. One image = one branch.
Name: $ARGUMENTS (if empty, derive `<type>-<nn>` from what the image shows, e.g. `pricing-01`, using the next free number).

Work fast: no version lookups, no long written audit, no questions unless the image is missing.
The stack is already installed and pinned in `package.json`; never add or upgrade packages unless the section cannot be built without one.

## Steps

1. `scripts/new.sh <name>`: creates branch `<name>` off `main` and a blank `<name>.html`.
2. Study the image (upscale crops with Python PIL when it is small). Measure positions as fractions of the frame and convert to a 1440 layout.
3. Build:
   - Markup in `<name>.html`, Tailwind utilities first.
   - New tokens go in `@theme` in `src/styles.css`; reuse existing ones where they fit. Custom CSS only for what utilities cannot express, in `@layer components`, with class names prefixed by the section type.
   - Motion in `src/animations/<name>.js`, exporting `init<Name>()` that returns early if its root `[data-<type>]` element is missing. `src/main.js` picks it up automatically; do not edit `main.js` or `vite.config.js`.
   - Never give a colour token and a size token the same name (`--color-body` + `--text-body` both become `text-body` and one silently loses).
   - Fonts: add the Fontsource package the reference needs and swap the `@import` and `--font-*` tokens in `src/styles.css` on the branch. A font installed on a branch stays in `node_modules` after shipping, which is harmless.
   - Reuse `src/lib/split.js` (`maskLines`) for text reveals. Animate only `transform` and `opacity`.
   - Images come from `placeholder-images/` (list the folder first, match the aspect ratio).
   - Mirror the reference; transcribe readable copy; no extra sections. Target 1440 exactly, then sensible layouts at 1024, 768 and 390.
4. QA: `scripts/shot.sh <name> [height]` writes `.shots/<name>/{1440,1024,768,390}.png`. Compare 1440 with the reference side by side, fix differences, re-run. Run once with `--motion` to confirm the animated path ends fully visible. Two fix rounds at most unless something is clearly broken.
5. Show, then stop: run `scripts/show.sh` (starts the dev server and opens the page in the user's browser). Give the user the URL, what matches and what was guessed, in at most six lines, and end the turn. Do not ship in the same turn.
6. Ship only after the user says it is fine (apply any changes they ask for and show again first): `SHIP_TRAILER="<the Co-Authored-By line for this session>" scripts/ship.sh "Add <name>: <short description>"`. It builds, commits, pushes, verifies the commit is on GitHub, switches back to `main`, deletes the local branch and stops the dev server. If it fails, stop and report; never delete the branch by hand.
7. Report the branch URL in one line, then wait for the next image.
