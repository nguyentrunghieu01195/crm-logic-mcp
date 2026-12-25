#!/bin/bash
# Run from repo after npm ci. Use an existing local Git ref, without changing HEAD.
set -euo pipefail
root=$PWD
output=$(mktemp -d)
echo "Temporary raw measurements in $output"
mkdir "$output/before"
git archive "${1:-8a453e1}" src api knowledge package.json tsconfig.json vercel.json | tar -x -C "$output/before"
ln -s "$root/node_modules" "$output/before/node_modules"
( cd "$output/before"
  npm run build
  node "$root/evaluation/performance.mjs" > "$output/baseperf.json"
  node "$root/evaluation/contracts.mjs" > "$output/contracts-before.json"
  node "$root/evaluation/probes.mjs" > "$output/probes-before.json"
  node "$root/evaluation/independent.mjs" > "$output/independent-before.json"
  node "$root/evaluation/modules.mjs" > "$output/modules-before.json"
  bash "$root/evaluation/batch.sh" > "$output/base5k"
)
npm run typecheck
npm run build
node evaluation/coverage.mjs
bash evaluation/check.sh "$output/finalgate"
node evaluation/performance.mjs > "$output/perf.json"
node evaluation/contracts.mjs --gate > "$output/finalcontracts.json"
node evaluation/probes.mjs > "$output/finalprobes.json"
bash evaluation/batch.sh > "$output/final5k"
node evaluation/probes.mjs --holdout > "$output/holdout.json"
node evaluation/confirmation.mjs > "$output/confirm.json"
node evaluation/independent.mjs > "$output/independent.json"
node evaluation/independent.mjs --release > "$output/release.json"
node evaluation/independent.mjs --final > "$output/endcheck.json"
node evaluation/modules.mjs > "$output/modules.json"
node evaluation/report.mjs "$output"
