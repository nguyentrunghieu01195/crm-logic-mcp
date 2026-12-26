// Check all 11 views for every shared document. Fail on silent truncation, missing or duplicate rows.
import { readFileSync } from 'node:fs';
import { fixtures, roles } from './fixtures.mjs';
import assert from 'node:assert/strict';
const results = readFileSync(process.argv[2] ?? 0, 'utf8')
  .trim()
  .split('\n')
  .map((s) => JSON.parse(s));
const byId = new Map(results.map((r) => [r.id, r]));
const groups = Map.groupBy(
  fixtures().filter((c) => c.category === 'audience'),
  (c) => c.reference_source,
);
assert.equal(groups.size, 400);
assert.equal(byId.size, 400 * roles.length);
assert.equal(results.length, byId.size);
for (const [source, rows] of groups) {
  const views = rows.map((c) => byId.get(c.id));
  assert.ok(
    views.every((v) => v?.result === 'PASS' && v.signature && v.roleSignal),
    source,
  );
  assert.equal(new Set(views.map((v) => v.role)).size, roles.length, source);
  assert.equal(new Set(views.map((v) => v.roleSignal)).size, roles.length, source);
  assert.equal(new Set(views.map((v) => v.signature)).size, 1, source);
}
console.log(groups.size + ' sources, ' + results.length + ' role checks passed.');
