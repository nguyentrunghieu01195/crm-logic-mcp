#!/usr/bin/env bash
# Run with cwd pointing to the checkout being measured. Use the same runner on both sides.
set -euo pipefail
root=$(cd "$(dirname "$0")/../.." && pwd)
out=${1:?Pass an absolute results directory}
mkdir -p "$out"
npm run typecheck >"$out/build"
npm run build >>"$out/build"
pids=()
MCP_TEST_MEMORY=1 bash evaluation/check.sh "$out/gate" >"$out/status" &
pids+=($!)
bash "$root/tests/quality/batch.sh" >"$out/results" &
pids+=($!)
(
  node "$root/tests/advanced/measure.mjs" >"$out/advanced"
  node "$root/tests/advanced/measure.mjs" confirmation >"$out/confirm"
  node "$root/tests/advanced/measure.mjs" fresh >"$out/fresh"
) &
pids+=($!)
(
  node "$root/tests/universal-eval/run.mjs" development "$out/universal-v2.json" >"$out/universal.log"
  bash "$root/evaluation/batch.sh" >"$out/legacy5000"
) &
pids+=($!)
(
  for run in tests/quality/scenarios evaluation/probes evaluation/contracts tests/quality/unseen tests/quality/holdout evaluation/modules tests/quality/calculations tests/advanced/invariants tests/advanced/challenges; do
    node "$root/$run.mjs" >"$out/${run##*/}"
  done
  node "$root/tests/intelligence/regression.mjs" >"$out/repro.json"
) &
pids+=($!)
status=0
for pid in "${pids[@]}"; do wait "$pid" || status=1; done
cat "$out/status"
exit "$status"
