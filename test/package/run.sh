#!/usr/bin/env bash
# Packs the built package and tests it the way a consumer would: installed from
# the tarball, outside this repo, against the given Vitest version.
# Usage: pnpm build && bash test/package/run.sh <vitest version> [browser]
# With "browser", the tests run in Chromium instead of jsdom (Vitest 4 and up).
set -euo pipefail

vitest="${1:?usage: run.sh <vitest version> [browser]}"
mode="${2:-}"
here="$(cd "$(dirname "$0")" && pwd)"
app="$(mktemp -d)"
trap 'rm -rf "$app"' EXIT

(cd "$here/../.." && npm pack --silent --pack-destination "$app")
cp "$here"/*.ts "$here/tsconfig.json" "$app"
cd "$app"
echo '{ "private": true, "type": "module" }' > package.json
# Not npm: npm 10, bundled with Node 22, crashes on `npm install vitest@4`.
pnpm add -D ./*.tgz "vitest@$vitest" jsdom@26 typescript@5 @types/node@22

pnpm exec vitest --version
pnpm exec tsc
if [ "$mode" = browser ]; then
	cp "$here/browser.config.js" .
	pnpm add -D "@vitest/browser-playwright@$vitest" playwright
	pnpm exec playwright install --with-deps --only-shell chromium
	pnpm exec vitest run --config browser.config.js
else
	pnpm exec vitest run
fi
