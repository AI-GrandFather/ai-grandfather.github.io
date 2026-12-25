#!/bin/sh
# Builds the atharbuilds.com site into dist/. Cloudflare Pages runs this on each push to the "atharbuilds" branch.
# Work notes stay in the repository but are not published.
set -e
cd "$(dirname "$0")"
rm -rf dist
mkdir dist
tar cf - --exclude=./dist --exclude=./.git --exclude=./.gitignore --exclude=./.playwright-mcp --exclude=./docs \
  --exclude=./AGENTS.md --exclude=./COMMITS.md --exclude=./README.md --exclude=./build.sh --exclude=.DS_Store . | tar xf - -C dist
echo "Built $(find dist -type f | wc -l | tr -d ' ') files"
