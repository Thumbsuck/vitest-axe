#!/usr/bin/env bash
# Packs the built package and tests it the way a consumer would: installed from
# the tarball, outside this repo, against the given Vitest version.
# Usage: pnpm build && bash test/package/run.sh <vitest version>
set -euo pipefail

vitest="${1:?usage: run.sh <vitest version>}"
here="$(cd "$(dirname "$0")" && pwd)"
app="$(mktemp -d)"
trap 'rm -rf "$app"' EXIT

# Node built-ins in the bundle break Vitest browser mode.
if grep -nE 'from "(node:)?module"' "$here"/../../dist/*.js; then
	echo "dist imports a Node built-in" >&2
	exit 1
fi

(cd "$here/../.." && npm pack --silent --pack-destination "$app")
cp "$here"/*.ts "$here/tsconfig.json" "$app"
cd "$app"
echo '{ "private": true, "type": "module" }' > package.json
# Not npm: npm 10, bundled with Node 22, crashes on `npm install vitest@4`.
pnpm add -D ./*.tgz "vitest@$vitest" jsdom@26 typescript@5 @types/node@22

pnpm exec vitest --version
pnpm exec tsc
pnpm exec vitest run
