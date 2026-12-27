// Compare identical requests against the previous measured workspace, independently of the Git baseline.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { summarize } from '../universal-eval/scoring.mjs';
const read = (file) => JSON.parse(readFileSync(file));
const snapshot = JSON.parse(gunzipSync(readFileSync(new URL('./iteration-baseline.json.gz', import.meta.url))));
function compare(old, now) {
  assert.deepEqual(summarize(old.rows), old.summary);
  assert.deepEqual(summarize(now.rows), now.summary);
  assert.equal(old.rows.length, now.rows.length);
  const byId = new Map(now.rows.map((r) => [r.id, r]));
  assert.equal(byId.size, old.rows.length);
  const losses = [],
    gains = [];
  for (const ref of old.rows) {
    const row = byId.get(ref.id);
    assert(row, ref.id);
    for (const field of ['module', 'topic', 'role', 'source', 'sourceHash', 'query', 'kind'])
      assert.equal(row[field], ref[field], ref.id + ' ' + field);
    const lost = Object.keys(ref.checks ?? {}).filter(
      (k) => k !== 'contradiction' && ref.checks[k] === true && row.checks?.[k] !== true,
    );
    if (
      !['PASS', 'PARTIAL'].includes(row.result) ||
      row.checks?.contradiction ||
      lost.length ||
      row.points < ref.points
    )
      losses.push({ id: row.id, before: ref.points, after: row.points, lost });
    if (row.points > ref.points) gains.push(row.id);
  }
  const group = (list) =>
    Object.fromEntries([...Map.groupBy(list, (r) => r.audience)].map(([k, rs]) => [k, summarize(rs)]));
  return {
    before: old.summary,
    after: now.summary,
    gains,
    losses,
    rolesBefore: group(old.rows),
    rolesAfter: group(now.rows),
  };
}
export function iteration(current, retired) {
  assert.equal(current.mode, 'development');
  assert.equal(retired.mode, 'retired');
  assert.equal(retired.panelHash, snapshot.retired.panelHash);
  assert.equal(retired.serverHash, current.serverHash);
  for (const baseline of Object.values(snapshot)) {
    assert.equal(baseline.serverHash, snapshot.development.serverHash);
    assert.equal(baseline.evaluatorHash, current.evaluatorHash);
    assert.equal(baseline.kbHash, current.kbHash);
  }
  const result = {
    previousHash: snapshot.development.serverHash,
    currentHash: current.serverHash,
    previousAt: snapshot.development.measuredAt,
    development: compare(snapshot.development, current),
    retired: compare(snapshot.retired, retired),
  };
  for (const panel of [result.development, result.retired])
    assert.deepEqual(
      panel.losses,
      [],
      'Previous panel regressions ' + JSON.stringify(panel.losses.slice(0, 5)),
    );
  return result;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = iteration(read(process.argv[2]), read(process.argv[3]));
  for (const name of ['development', 'retired'])
    console.log(
      name,
      r[name].before.score,
      '->',
      r[name].after.score,
      r[name].gains.length,
      'improved',
      r[name].losses.length,
      'regressed',
    );
}
