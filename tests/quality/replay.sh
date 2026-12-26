#!/usr/bin/env bash
# Recreate the pinned measurement. Do not rewrite the reference bank on replay.
set -euo pipefail
cd "$(dirname "$0")/../.."
root=$PWD
base=5e64534
git rev-parse --verify "$base^{commit}" >/dev/null
tmp=$(mktemp -d)
echo "Raw measurements in $tmp"
mkdir -p "$tmp/base" reports
git archive "$base" | tar -x -C "$tmp/base"
ln -s "$root/node_modules" "$tmp/base/node_modules"
(
  cd "$tmp/base"
  npm run build
  node "$root/evaluation/performance.mjs" >"$tmp/perfb.json"
  bash evaluation/check.sh "$tmp/bgate"
  node evaluation/contracts.mjs >"$tmp/bcontract.json"
  node evaluation/probes.mjs >"$tmp/bprobes.json"
  node evaluation/modules.mjs >"$tmp/bmodules"
  node "$root/tests/quality/scenarios.mjs" >"$tmp/bscenario"
  node "$root/tests/quality/unseen.mjs" >"$tmp/bunseen"
  node "$root/tests/quality/holdout.mjs" >"$tmp/bhold"
  bash "$root/tests/quality/batch.sh" >"$tmp/b10"
)
npm run build
npm run typecheck
bash evaluation/check.sh "$tmp/zgate"
node evaluation/performance.mjs >"$tmp/perfz.json"
node evaluation/contracts.mjs --gate >"$tmp/zcontract"
node evaluation/probes.mjs >"$tmp/zprobe"
node evaluation/modules.mjs --gate >"$tmp/zmodules"
node tests/quality/scenarios.mjs --gate >"$tmp/zscenario"
node tests/quality/unseen.mjs >"$tmp/zunseen"
node tests/quality/holdout.mjs >"$tmp/zhold"
node tests/quality/calculations.mjs >"$tmp/math.json"
bash tests/quality/batch.sh >"$tmp/z10"
node tests/quality/compare.mjs "$tmp"
