#!/bin/sh
# Builds the atharbuilds.com site into dist/. Cloudflare Pages runs this on each push to the "atharbuilds" branch.
# Work notes stay in the repository but are not published.
set -e
cd "$(dirname "$0")"
rm -rf dist
mkdir dist
tar cf - --exclude=./dist --exclude=./.git --exclude=./.gitignore --exclude=./.playwright-mcp --exclude=./docs \
  --exclude=./AGENTS.md --exclude=./COMMITS.md --exclude=./README.md --exclude=./build.sh --exclude=.DS_Store . | tar xf - -C dist
# Browsers keep .css and .js files for hours. A version in the address makes every update show at once.
v=$(cat dist/assets/*.css dist/assets/*.js dist/*/*.css dist/*/*.js | cksum | cut -d' ' -f1)
for f in dist/index.html dist/404.html dist/level4-ops/index.html dist/ringback-ai/index.html dist/site-revive/index.html \
  dist/cashpulse-ops/index.html dist/rfp-forge/index.html dist/churn-shield/index.html dist/deal-dossier/index.html; do
  sed -E "s#((href|src)=\"[^\":?]+\.(css|js))\"#\1?v=$v\"#g" "$f" > "$f.new"
  mv "$f.new" "$f"
done
echo "Built $(find dist -type f | wc -l | tr -d ' ') files"
