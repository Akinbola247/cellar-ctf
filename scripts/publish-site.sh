#!/usr/bin/env bash
# Builds web/ and publishes it to the gh-pages branch (GitHub Pages).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/web"
node scripts/art.mjs >/dev/null
npm run build >/dev/null
OUT="$(mktemp -d)"
cp -R dist/. "$OUT/"
cd "$OUT"
git init -q -b gh-pages
git add -A
git -c user.name="$(git -C "$ROOT" config user.name)" -c user.email="$(git -C "$ROOT" config user.email)" \
	commit -q -m "site: publish $(git -C "$ROOT" rev-parse --short HEAD)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git push -q -f "$(git -C "$ROOT" remote get-url origin)" gh-pages
rm -rf "$OUT"
echo "Published to https://akinbola247.github.io/cellar-ctf/"
