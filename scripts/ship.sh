#!/usr/bin/env bash
# Ship the current section branch, only after scripts/show.sh has shown it to the
# user: build check, commit, push, verify it is on GitHub, then return to main
# and delete the local branch.
# Usage: scripts/ship.sh ["commit message"]
#   SHIP_TRAILER="Co-Authored-By: ..." adds a trailer line to the commit.
set -euo pipefail
cd "$(dirname "$0")/.."

branch="$(git branch --show-current)"
[[ -n "$branch" && "$branch" != "main" ]] || { echo "Not on a section branch (currently: ${branch:-detached})." >&2; exit 1; }
message="${1:-Add $branch}"

# The user reviews every section before it leaves the machine.
[[ -f ".shots/$branch/.shown" ]] || { echo "Not shown yet. Run scripts/show.sh, get the user's go-ahead, then ship." >&2; exit 1; }

npx vite build --logLevel warn

git add -A
if ! git diff --cached --quiet; then
  if [[ -n "${SHIP_TRAILER:-}" ]]; then
    git commit -q -m "$message" -m "$SHIP_TRAILER"
  else
    git commit -q -m "$message"
  fi
fi

git push -q -u origin "$branch"

# Only delete the local copy once GitHub provably has the same commit.
local_sha="$(git rev-parse HEAD)"
remote_sha="$(git ls-remote --heads origin "$branch" | cut -f1)"
[[ "$local_sha" == "$remote_sha" ]] || { echo "Push not verified (local $local_sha, remote ${remote_sha:-none}). Local branch kept." >&2; exit 1; }

git switch -q main
git branch -q -D "$branch"
rm -f ".shots/$branch/.shown"

# Stop the dev server started by show.sh; its page no longer exists on main.
if [[ -f .dev.pid ]]; then
  kill "$(cat .dev.pid)" 2>/dev/null || true
  rm -f .dev.pid
fi

repo="$(git remote get-url origin | sed -E 's#(git@github.com:|https://github.com/)##; s#\.git$##')"
echo "Shipped $branch ($local_sha)"
echo "https://github.com/$repo/tree/$branch"
