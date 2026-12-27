// Relative budgets allow for runner variability. An error, missing sample or excessive size is never a pass.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const perf = JSON.parse(readFileSync(0, 'utf8'));
const baseline = JSON.parse(readFileSync('reports/BENCHMARK_RESULTS.json')).after.performance;
assert.equal(perf.sequentialCalls, baseline.sequentialCalls);
assert.equal(perf.errors + perf.concurrentErrors, 0);
for (const key of ['time', 'bytes']) {
  const ratio = key === 'time' ? 2.5 : 1.25;
  assert.ok(perf[key][1] <= ratio * baseline[key][1], key + ' p95 exceeds budget');
}
assert.ok(perf.cold <= 3 * baseline.cold, 'Cold start exceeds budget');
assert.ok(perf.peakRSSKiB < 1024 * 1024, 'Process exceeds memory budget');
console.log({ cold: perf.cold, ms: perf.time, bytes: perf.bytes, maxRssKiB: perf.peakRSSKiB });
