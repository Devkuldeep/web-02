# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## State of the repository

A Vite project (vanilla JS, ES modules) with Tailwind CSS v4, GSAP + ScrollTrigger and Lenis. No linter or test suite.

- `npm run dev` serves the pages (e.g. `/footer-01.html`); `npm run build` builds to `dist/`.
- Pages are standalone `.html` files in the project root, numbered per variant (`footer-01.html`, `footer-02.html`, ...). Every root `.html` file is a build input automatically, and every module in `src/animations/` is loaded automatically: its exported `init*` functions run on every page, so each must return early when its section is absent.
- `src/styles.css` holds the Tailwind `@theme` tokens (replaced per section) and the shared hover utilities (`.hover-color`, `.hover-underline`, `.hover-lift`, `.hover-zoom`); `src/main.js` initialises everything.
- `src/lib/` is the reusable base, identical on every branch: `lenis.js` (smooth scroll on GSAP's ticker), `motion.js` (scroll reveals and parallax driven by `data-reveal*` / `data-parallax` attributes; its header comment is the reference) and `split.js` (text masks). Most sections need no JavaScript of their own; `src/animations/<section>.js` is only for what the kit cannot do.
- Motion runs only under `prefers-reduced-motion: no-preference`. CSS transitions are disabled until `main.js` adds `.is-ready` to `<html>` after load.

## Section workflow

One reference image becomes one section on its own branch; `main` holds only the shared stack and tooling. `main` therefore has no pages of its own (so `npm run build` only works on a section branch). Existing section branches on GitHub: `footer-01`, `footer-02`, `footer-03`. The `/section` skill drives the loop with these scripts. When the user invokes `/mirror-site` in this repo, follow the same loop and tools (versions are pinned: `npm outdated` is the only version check needed), keeping that skill's fidelity standard and its final report:

- `scripts/new.sh <name>`: new branch off `main` plus a blank `<name>.html`.
- `scripts/ref.py <image> [--edges] [--pick x,y] [--box x,y,w,h]`: measure a reference (content bounds, colours, zoomed crops).
- `scripts/asset.py <src> <dest.webp> [--trim]`: prepare a supplied image.
- `scripts/shot.sh <name> [height] [--motion] [--only WIDTH] [--css 'RULES']`: builds and screenshots the page at 1440/1024/768/390 into `.shots/<name>/` (gitignored).
- `scripts/compare.py <name> <image> [--box ...] [--top N] [--zoom ...]`: reference, screenshot and overlay in one sheet.
- `scripts/show.sh [name]`: starts the dev server and opens the page in the browser. The user must see every section and approve it before it is shipped; `ship.sh` refuses to run otherwise.
- `scripts/ship.sh ["message"]`: build check, commit, push, verify on GitHub, switch back to `main`, delete the local branch.

Section branches are not merged into `main`. To revisit one: `git fetch origin <name> && git switch <name>`.

## Placeholder images

`placeholder-images/` is a local library of placeholder assets. Use these instead of remote placeholder services or hotlinked images.

Naming is `placeholder-images/<category>/<category>-<width>x<height>.<ext>`, so pick a file by the aspect ratio and size the layout needs:

| Category | Formats | Use |
| --- | --- | --- |
| `square`, `portrait`, `landscape-16x9`, `landscape-4x3`, `landscape-3x2` | jpg + png | General content images |
| `banner-hero` | jpg + png | Wide hero/banner and 1200x630 social images |
| `thumbnail-icon` | jpg + png | 16–128px icons, 200x150 thumbnail |
| `ad-sizes` | jpg + png | Standard IAB ad slots (728x90, 300x250, 160x600, …) |
| `circle-transparent`, `ellipse-transparent`, `rounded-transparent`, `pill-transparent` | png only | Pre-shaped images with transparent backgrounds (avatars, badges, pills); files are prefixed `circle-`, `ellipse-`, `rounded-`, `pill-` |

Only the sizes present on disk exist; list the category directory before referencing a file rather than assuming a size.
