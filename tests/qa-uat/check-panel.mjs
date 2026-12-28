import assert from 'node:assert/strict';

// Keep the staging, polarity checks and QA/UAT pairing on the same panels.
export const signedPanels = new Set([
  'allowed',
  'grants',
  'grouped',
  'clearance',
  'eligibility',
  'lexical',
  'handoff',
]);
export const pairedPanels = new Set(['nested', 'polarity', ...signedPanels]);

// Share the same checks between publication of a measurement and CI replay.
export function checkPanel(panel, { panelHash, rows }, reference, total) {
  assert.equal(panelHash, reference.panelHash, 'Changed questions or references need review');
  assert.equal(rows.length, total);
  assert.equal(rows.length, reference.rows.length);
  const byId = new Map(rows.map((r) => [r.id, r]));
  assert.equal(byId.size, rows.length);
  for (const old of reference.rows) {
    const row = byId.get(old.id);
    assert(row, old.id);
    for (const key of ['question', 'params', 'role', 'module', 'source'])
      assert.deepEqual(row[key], old[key], old.id);
    assert.notEqual(row.result, 'BLOCKED', old.id);
    const losses = row.lost.filter((k) => !old.lost.includes(k));
    assert.deepEqual(losses, [], old.id + ' lost ' + losses.join(', '));
    if (row.role === 'QA' && row.result === 'PASS') {
      const uat = byId.get(row.id.replace(/-QA$/, '-UAT'));
      assert(uat);
      const pairs = (r) => r.rows.map((t) => [t.input, t.then, t.evidence_id]);
      if (uat.result === 'PASS') assert.deepEqual(pairs(row), pairs(uat), row.id + ' conflicting outcomes');
    }
  }

  if (pairedPanels.has(panel)) {
    const groups = Map.groupBy(rows, (r) => r.source);
    assert.equal(groups.size, 52);
    for (const group of groups.values()) {
      assert.equal(group.length, 4);
      for (const role of ['QA', 'UAT']) {
        const pair = group.filter((r) => r.role === role);
        assert.equal(pair.length, 2);
        if (pair.every((r) => r.result === 'PASS')) {
          assert.notEqual(pair[0].rows[0].given, pair[1].rows[0].given, pair[0].id);
          assert.notEqual(pair[0].rows[0].then, pair[1].rows[0].then, pair[0].id);
        }
      }
    }
  }
}

// Keep guardrail results separate from positive generation rates.
export function checkControls(rows, reference) {
  assert.equal(rows.length, 208);
  assert.equal(reference.length, rows.length);
  assert.equal(new Set(rows.map((r) => r.question)).size, rows.length);
  for (const [i, row] of rows.entries()) {
    const old = reference[i];
    for (const key of ['id', 'module', 'role', 'key', 'question']) assert.equal(row[key], old[key], row.id);
    if (old.requiredFact) {
      assert.equal(row.status, 'NEED_CLARIFICATION', row.id);
      assert(
        row.clarification.some((note) => note.toLowerCase().includes(old.requiredFact)),
        row.id,
      );
    }
    if (old.withheld) assert(row.withheld, row.id);
    if (old.roleMatches) assert(row.roleMatches, row.id);
    if (old.status !== 'ANSWER_FOUND' && !old.observations.length) {
      assert.notEqual(row.status, 'ANSWER_FOUND', row.id);
      assert.equal(row.observations.length, 0, row.id);
    }
  }
}
