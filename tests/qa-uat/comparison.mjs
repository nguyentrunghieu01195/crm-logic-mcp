// Preserve the original rubric and both server fingerprints. Historical
// measurements and new questions must come from the same pair of builds.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
export const sizes = {
  matrix: 520,
  fresh: 124,
  blind: 18,
  next: 128,
  validation: 128,
  unseen: 18,
  controlled: 104,
  settings: 26,
  chains: 104,
  transfer: 104,
  options: 24,
  nested: 208,
  configuration: 24,
  scenarios: 20,
  polarity: 208,
  remaining: 14,
  allowed: 208,
  recheck: 16,
  grants: 208,
  grouped: 208,
  clearance: 208,
  eligibility: 208,
  lexical: 208,
  handoff: 208,
};
export function compare(dir, baseline, added) {
  assert(dir, 'Pass a results directory');
  const old = JSON.parse(gunzipSync(readFileSync(baseline)));
  const read = (name) => JSON.parse(readFileSync(join(dir, name + '.json')));
  const archive = {};
  const beforeHashes = new Set(),
    afterHashes = new Set();
  const additions = new Set([added].flat());
  for (const name of [...Object.keys(old), ...additions]) {
    const n = sizes[name];
    const before = additions.has(name) ? read('prior-' + name) : old[name].after;
    const after = read(name);
    assert.equal(after.panelHash, before.panelHash, name);
    assert.equal(after.rows.length, n);
    assert.equal(before.rows.length, n);
    for (const [i, r] of after.rows.entries()) {
      const b = before.rows[i];
      for (const k of ['id', 'module', 'role', 'source', 'question', 'params'])
        assert.deepEqual(r[k], b[k], r.id);
      assert.notEqual(r.result, 'BLOCKED', r.id);
      assert.notEqual(b.result, 'BLOCKED', r.id);
      if (!additions.has(name))
        assert.deepEqual(
          r.lost.filter((k) => !b.lost.includes(k)),
          [],
          r.id,
        );
    }
    archive[name] = { before, after };
    beforeHashes.add(before.server);
    afterHashes.add(after.server);
  }
  assert.equal(beforeHashes.size, 1);
  assert.equal(afterHashes.size, 1);
  const before = [...beforeHashes][0],
    after = [...afterHashes][0];
  assert.notEqual(before, after);
  const total = Object.keys(archive).reduce((n, k) => n + sizes[k], 0);
  const rows = Object.values(archive).flatMap((d) => d.after.rows);
  assert.equal(new Set(rows.map((r) => r.id)).size, total);
  assert.equal(new Set(rows.map((r) => r.question)).size, total);
  const oldRows = Object.values(archive).flatMap((d) => d.before.rows);
  const byId = new Map(oldRows.map((r) => [r.id, r]));
  return { archive, rows, byId, before, after };
}
