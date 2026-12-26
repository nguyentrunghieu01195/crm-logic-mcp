#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
root=$PWD
tmp=$(mktemp -d)
echo "Raw measurements in $tmp"
mkdir -p "$tmp/base" "$tmp/b" "$tmp/z" reports
git archive 5edfe90 | tar -x -C "$tmp/base"
ln -s "$root/node_modules" "$tmp/base/node_modules"
for part in b z; do
 (
  if [[ $part == b ]]; then cd "$tmp/base"; fi
  out="$tmp/$part"
  (npm run build && npm run typecheck) >"$out/build" 2>&1
  node "$root/evaluation/performance.mjs" >"$out/perf"
  bash evaluation/check.sh "$out/gate" >"$out/status"
  for test in tests/quality/scenarios evaluation/probes evaluation/contracts tests/quality/unseen tests/quality/holdout evaluation/modules tests/quality/calculations tests/advanced/invariants tests/advanced/challenges; do
    node "$root/$test.mjs" >"$out/${test##*/}"
  done
  bash "$root/tests/quality/batch.sh" >"$out/results"
  node "$root/tests/advanced/measure.mjs" >"$out/advanced"
  node "$root/tests/advanced/measure.mjs" confirmation >"$out/confirm"
  node "$root/tests/advanced/measure.mjs" fresh >"$out/fresh"
 )
done
node tests/quality/inventory.mjs >reports/inventory.json
status=0
KB_BASE=5edfe90 REQUIRE_CRM=1 node evaluation/coverage.mjs || status=$?
node tests/advanced/report.mjs "$tmp"
node tests/advanced/gate.mjs "$tmp/z/advanced"
node tests/advanced/invariants.mjs --gate
node tests/advanced/challenges.mjs --gate >"$tmp/checked-challenges.json"
grep '"id":"audience-' "$tmp/z/results" | node tests/quality/audience-gate.mjs
exit "$status"
