#!/bin/sh
# Builds the atharbuilds.com site into dist/. Cloudflare Pages runs this on each push to the "atharbuilds" branch.
# Work notes stay in the repository but are not published. Match Tales is postponed: to bring it back, remove its --exclude and its two lines in _redirects.
set -e
cd "$(dirname "$0")"
rm -rf dist
mkdir dist
tar cf - --exclude=./dist --exclude=./.git --exclude=./.gitignore --exclude=./.playwright-mcp --exclude=./docs --exclude=./tools --exclude=./matchtales \
  --exclude=./AGENTS.md --exclude=./COMMITS.md --exclude=./README.md --exclude=./build.sh --exclude=.DS_Store . | tar xf - -C dist
# Browsers keep .css and .js files for hours. A version in the address makes every update show at once.
v=$(cat dist/assets/*.css dist/assets/*.js dist/assets/themes/*.css dist/*/*.css dist/*/*.js | cksum | cut -d' ' -f1)
find dist -name '*.html' ! -name 'google*' | while read -r f; do
  sed -E "s#((href|src)=\"[^\":?]+\.(css|js))\"#\1?v=$v\"#g" "$f" > "$f.new"
  mv "$f.new" "$f"
done
echo "Built $(find dist -type f | wc -l | tr -d ' ') files"
