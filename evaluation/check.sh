#!/bin/bash
# Prebuild with npm run build. TCP remains the default for CI.
set -eu
out=${1:-/tmp/logic-test}
mkdir -p "$out"
args=()
if [[ ${MCP_TEST_MEMORY:-0} == 1 ]]; then args=(--import ./evaluation/http-memory.mjs); fi
status=0
for name in regression-suite security-e2e-test formula-check knowledge-reload-test smoke-test benchmark-500 benchmark; do
 if node "${args[@]}" "dist/src/mcp/$name.js" --gate > "$out/$name.log" 2>&1; then
   echo "$name PASS"
 else
   echo "$name FAILED"
   tail -12 "$out/$name.log"
   status=1
 fi
done
exit "$status"
