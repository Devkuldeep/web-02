#!/usr/bin/env bash
# Start a new section: fresh branch off main + a blank page wired to the shared stack.
# Usage: scripts/new.sh <name>      e.g. scripts/new.sh hero-01
set -euo pipefail
cd "$(dirname "$0")/.."

name="${1:?Usage: scripts/new.sh <name>  (e.g. hero-01)}"
[[ "$name" =~ ^[a-z0-9][a-z0-9-]*$ ]] || { echo "Name must be lowercase letters, digits and dashes." >&2; exit 1; }
[[ -z "$(git status --porcelain)" ]] || { echo "Working tree is not clean. Ship or discard the current work first." >&2; exit 1; }
[[ ! -e "$name.html" ]] || { echo "$name.html already exists." >&2; exit 1; }
if git ls-remote --exit-code --heads origin "$name" >/dev/null 2>&1; then
  echo "Branch $name already exists on GitHub. Pick another name." >&2; exit 1
fi

git switch -q main
git switch -q -c "$name"
mkdir -p src/animations "src/assets/$name"

cat > "$name.html" <<HTML
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>$name</title>
    <script type="module" src="/src/main.js"></script>
  </head>
  <body id="top" class="bg-paper font-sans text-ink">
    <!-- Motion kit (src/lib/motion.js): data-reveal-group on a block, data-reveal
         ("up" | "fade" | "mask" | "rise" | "scale") on its items, data-parallax on images. -->
    <main></main>
  </body>
</html>
HTML

echo "On branch $name. Page: $name.html  Animations: src/animations/$name.js"
