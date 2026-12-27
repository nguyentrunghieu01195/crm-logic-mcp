// Check both regression panels. The independent panel is reserved for explicit measurement.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { summarize } from '../universal-eval/scoring.mjs';
const report = JSON.parse(readFileSync('reports/BENCHMARK_RESULTS.json'));
const actual = JSON.parse(readFileSync(process.argv[2]));
assert(['development', 'retired'].includes(actual.mode));
const retired = actual.mode === 'retired';
if (retired) assert.equal(actual.panelHash, report.retired.panelHash, 'Retired inputs changed');
else assert.equal(actual.evaluatorHash, report.after.evaluatorHash, 'Evaluation change needs review');
const rows = gunzipSync(readFileSync('reports/universal-results.jsonl.gz'))
  .toString('utf8')
  .trim()
  .split('\n')
  .map(JSON.parse)
  .filter((r) => r.panel === (retired ? 'retired' : 'after'));
assert.deepEqual(summarize(rows), retired ? report.retired.summary : report.after.summary.universal);
assert.deepEqual(summarize(actual.rows), actual.summary);
assert.equal(actual.rows.length, rows.length);
const byId = new Map(actual.rows.map((r) => [r.id, r]));
assert.equal(byId.size, rows.length);
const regressions = [];
for (const ref of rows) {
  const now = byId.get(ref.id);
  assert(now, ref.id);
  for (const key of ['query', 'role', 'split', 'module', 'kind', 'source', 'sourceHash'])
    assert.equal(now[key], ref[key], ref.id + ' ' + key);
  const lost = Object.keys(ref.checks ?? {}).filter(
    (k) => k !== 'contradiction' && ref.checks[k] === true && now.checks?.[k] !== true,
  );
  if (
    !['PASS', 'PARTIAL'].includes(now.result) ||
    now.checks?.contradiction ||
    now.points < ref.points ||
    lost.length
  )
    regressions.push({ id: ref.id, before: ref.points, now: now.points, lost });
}
assert.deepEqual(
  regressions,
  [],
  'See the per-case comparison for lost evidence or criteria: ' + JSON.stringify(regressions.slice(0, 5)),
);
console.log(
  'Compared ' +
    rows.length +
    ' cases, ' +
    new Set(actual.rows.map((row) => row.role)).size +
    ' audiences. No lost checks.',
);
