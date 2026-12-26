#!/usr/bin/env bash
set -euo pipefail
root=$(cd "$(dirname "$0")" && pwd)
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
count=${WORKERS:-3}
pids=()
for ((i=0;i<count;i++)); do
  node "$root/run.mjs" "$i" "$count" "${1:-all}" >"$out/$i" &
  pids+=("$!")
done
for job in "${pids[@]}"; do wait "$job"; done
cat "$out"/*
