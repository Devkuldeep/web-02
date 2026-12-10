#!/usr/bin/env bash
# Build, then screenshot a page into .shots/<name>/ (all widths in parallel).
# Usage: scripts/shot.sh <name> [height=2000] [--motion] [--only WIDTH] [--css 'RULES']
#   default   reduced motion, so the final (fully revealed) state is captured
#   --motion  run the animations and capture after 6s of page time (-motion.png)
#   --only    one width instead of 1440/1024/768/390 (fast iteration)
#   --css     extra CSS appended to the built stylesheet only, to force a state
#             such as a hover position (-forced.png); sources are not touched
set -euo pipefail
cd "$(dirname "$0")/.."

name="${1:?Usage: scripts/shot.sh <name> [height] [--motion] [--only WIDTH] [--css 'RULES']}"
shift
height=2000; motion=0; widths=(1440 1024 768 390); css=""
while (( $# )); do
  case "$1" in
    --motion) motion=1 ;;
    --only) widths=("$2"); shift ;;
    --css) css="$2"; shift ;;
    *) height="$1" ;;
  esac
  shift
done
[[ -f "$name.html" ]] || { echo "$name.html not found." >&2; exit 1; }

port=4179
out=".shots/$name"
mkdir -p "$out"

npx vite build --logLevel warn
[[ -z "$css" ]] || for sheet in dist/assets/*.css; do printf '\n%s\n' "$css" >> "$sheet"; done

npx vite preview --port "$port" --strictPort --open false >/dev/null 2>&1 &
server=$!
profiles="$(mktemp -d)"
trap 'kill "$server" 2>/dev/null || true; rm -rf "$profiles"' EXIT
for _ in $(seq 1 40); do
  curl -sf -o /dev/null "http://localhost:$port/$name.html" && break
  sleep 0.25
done

flags=(--headless=new --disable-gpu --hide-scrollbars)
# Reduced-motion shots take a plain screenshot: a virtual-time budget can freeze
# CSS transitions halfway and capture wrong colours. Motion shots need the budget
# so the GSAP timelines have finished.
suffix=""
if (( motion )); then suffix="-motion"; flags+=(--virtual-time-budget=6000); else flags+=(--force-prefers-reduced-motion); fi
[[ -z "$css" ]] || suffix="$suffix-forced"

for width in "${widths[@]}"; do
  google-chrome "${flags[@]}" --user-data-dir="$profiles/$width" --window-size="$width,$height" \
    --screenshot="$PWD/$out/$width$suffix.png" "http://localhost:$port/$name.html" >/dev/null 2>&1 &
done
wait $(jobs -p | grep -v "^$server$") 2>/dev/null || true
for width in "${widths[@]}"; do echo "$PWD/$out/$width$suffix.png"; done
