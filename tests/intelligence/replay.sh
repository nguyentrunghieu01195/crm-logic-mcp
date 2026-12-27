#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
root=$PWD
out=$(mktemp -d)
echo "Raw results: $out"
ref=${1:-70c9b8988d7eb667bd93a4cee8e78610dfe1e162}
git rev-parse --verify "$ref^{commit}" > "$out/ref"
mkdir -p "$out/base" "$out/b" "$out/z"
git archive "$ref" | tar -x -C "$out/base"
ln -s "$root/node_modules" "$out/base/node_modules"
export GETFLY_BE=${GETFLY_BE:-"$root/../crm-backend-master"}
export GETFLY_FE=${GETFLY_FE:-"$root/../crm-frontend"}
measure(){
  bash "$root/tests/intelligence/measure.sh" "$1"
  node "$root/evaluation/performance.mjs" >"$1/perf"
  node "$root/tests/intelligence/footprint.mjs" >"$1/footprint"
}
(
  cd "$out/base"
  measure "$out/b"
  node "$root/evaluation/inventory-universal.mjs" --measure "$out/b/advanced" --out "$out/b"
)
measure "$out/z"
node tests/advanced/gate.mjs "$out/z/advanced"
grep '"id":"audience-' "$out/z/results" | node tests/quality/audience-gate.mjs
npm run test:intelligence >"$out/z/suites" 2>&1 || { cat "$out/z/suites" >&2; exit 1; }
node evaluation/coverage.mjs --check >"$out/z/knowledge" || echo 'Review knowledge drift before publishing.' >&2
node evaluation/inventory-universal.mjs --measure "$out/z/advanced" --baseline "$out/b/coverage-universal.json" --regression
node tests/intelligence/gate.mjs "$out/z/universal-v2.json"
node tests/universal-eval/regression.mjs "$out/z/retired.json"
node tests/intelligence/gate.mjs "$out/z/retired.json"
node tests/intelligence/iteration.mjs "$out/z/universal-v2.json" "$out/z/retired.json"
node tests/universal-eval/run.mjs holdout "$out/z/universal-holdout.json"
node tests/intelligence/report.mjs "$out"
