#!/usr/bin/env bash
# Show a section in the browser before it is shipped: starts the dev server
# (if it is not already running), opens the page, and records that it was shown.
# Usage: scripts/show.sh [name]      (defaults to the current branch)
set -euo pipefail
cd "$(dirname "$0")/.."

name="${1:-$(git branch --show-current)}"
[[ -f "$name.html" ]] || { echo "$name.html not found on this branch." >&2; exit 1; }

port=5173
url="http://localhost:$port/$name.html"

if ! curl -sf -o /dev/null "http://localhost:$port/"; then
  nohup npx vite --port "$port" --strictPort >/dev/null 2>&1 &
  echo $! > .dev.pid
  for _ in $(seq 1 40); do
    curl -sf -o /dev/null "$url" && break
    sleep 0.25
  done
fi
curl -sf -o /dev/null "$url" || { echo "Dev server did not start on port $port." >&2; exit 1; }

(xdg-open "$url" >/dev/null 2>&1 &) || true
mkdir -p ".shots/$name" && touch ".shots/$name/.shown"
echo "Showing $url"
