#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
node tests/advanced/invariants.mjs --gate >"$out/invariants"
node tests/advanced/challenges.mjs --gate >"$out/challenges"
node tests/advanced/measure.mjs regression >"$out/cases"
node tests/advanced/measure.mjs validation >>"$out/cases"
node tests/advanced/gate.mjs "$out/cases"
