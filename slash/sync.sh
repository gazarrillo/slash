#!/usr/bin/env bash
# Pulls T3 Code's latest changes into Slash.
#
#   slash/sync.sh          update to the newest upstream main
#   slash/sync.sh <ref>    update to an upstream branch, tag or commit, such as v0.1.18
#
# Upstream is rebranded on its own branch (vendor/slash) and that branch is merged into the current
# one, so the merge only ever sees real code changes. Nothing is pushed.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
cd "$here/.."
ref="${1:-main}"

if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "Commit or stash your changes first." >&2
  exit 1
fi
git remote get-url upstream >/dev/null 2>&1 ||
  git remote add upstream https://github.com/pingdotgg/t3code.git

if [ "${SLASH_SYNC_OFFLINE:-}" = 1 ]; then
  target="$(git rev-parse --verify "$ref^{commit}")"
else
  git fetch --no-tags --depth 1 upstream "$ref"
  target="$(git rev-parse FETCH_HEAD)"
fi

work="$(mktemp -d)/tree"
trap 'git worktree remove --force "$work" >/dev/null 2>&1 || true' EXIT
git worktree add --quiet --detach "$work" "$target"
node "$here/rebrand.mjs" "$work"
git -C "$work" add -A

tree="$(git -C "$work" write-tree)"
# A fresh clone only has the published copy of vendor/slash.
previous="$(git rev-parse --verify --quiet refs/heads/vendor/slash ||
  git rev-parse --verify --quiet refs/remotes/origin/vendor/slash || true)"
if [ -z "$previous" ]; then
  echo "vendor/slash is missing. Run: git fetch origin vendor/slash" >&2
  exit 1
fi
if [ "$(git rev-parse "$previous^{tree}")" = "$tree" ]; then
  echo "Already up to date with upstream."
  exit 0
fi
short="$(git rev-parse --short "$target")"
commit="$(git commit-tree "$tree" -p "$previous" -m "Rebrand upstream $short" -m "Upstream-Commit: $target")"
git update-ref refs/heads/vendor/slash "$commit"

if ! git merge --no-edit -m "Merge upstream $short" vendor/slash; then
  echo
  echo "These files changed both upstream and in Slash. Fix them, then run: git commit" >&2
  exit 1
fi
echo "Slash is now based on upstream $short. Run \`vp i\` and \`vp run check:changed\` before releasing."
