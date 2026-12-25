#!/bin/bash
set -eu
dir=$(cd "$(dirname "$0")" && pwd)
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
pids=()
for i in 0 1 2; do
  node "$dir/run.mjs" "$i" 3 "${1:-all}" > "$out/$i" &
  pids+=($!)
done
for pid in "${pids[@]}"; do wait "$pid"; done
cat "$out"/*
