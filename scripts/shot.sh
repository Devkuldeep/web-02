#!/usr/bin/env bash
# Build, then screenshot a page at 1440 / 1024 / 768 / 390 into .shots/<name>/.
# Usage: scripts/shot.sh <name> [height=2000] [--motion]
#   default: reduced motion, so the final (fully revealed) state is captured
#   --motion: run the animations and capture after 6s of page time
set -euo pipefail
cd "$(dirname "$0")/.."

name="${1:?Usage: scripts/shot.sh <name> [height] [--motion]}"
height=2000; motion=0
for arg in "${@:2}"; do
  if [[ "$arg" == "--motion" ]]; then motion=1; else height="$arg"; fi
done
[[ -f "$name.html" ]] || { echo "$name.html not found." >&2; exit 1; }

port=4179
out=".shots/$name"
mkdir -p "$out"

npx vite build --logLevel warn
npx vite preview --port "$port" --strictPort --open false >/dev/null 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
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

for width in 1440 1024 768 390; do
  file="$PWD/$out/$width$suffix.png"
  google-chrome "${flags[@]}" --window-size="$width,$height" \
    --screenshot="$file" "http://localhost:$port/$name.html" >/dev/null 2>&1
  echo "$file"
done
