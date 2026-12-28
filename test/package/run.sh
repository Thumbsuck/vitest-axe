#!/usr/bin/env bash
# Packs the built package and tests it the way a consumer would: installed from
# the tarball, outside this repo, against the given Vitest version.
# Usage: pnpm build && bash test/package/run.sh <vitest version>
set -euo pipefail

vitest="${1:?usage: run.sh <vitest version>}"
here="$(cd "$(dirname "$0")" && pwd)"
app="$(mktemp -d)"
trap 'rm -rf "$app"' EXIT

(cd "$here/../.." && npm pack --silent --pack-destination "$app")
cp "$here"/*.ts "$here/tsconfig.json" "$app"
cd "$app"
echo '{ "private": true, "type": "module" }' > package.json
npm install --no-audit --no-fund -D ./*.tgz "vitest@$vitest" jsdom@26 typescript@5 @types/node@22

npx vitest --version
npx tsc
npx vitest run
