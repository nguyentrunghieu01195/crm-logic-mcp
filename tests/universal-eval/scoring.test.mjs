import { test } from 'node:test';
import assert from 'node:assert/strict';
import { score, summarize, rubric } from './scoring.mjs';
import { development, bank, verifySource, panels } from './fixtures.mjs';

test('The role rubric is complete, with 100 possible points per role', () => {
  assert.equal(rubric.length, 11);
  for (const criteria of rubric)
    assert.equal(
      criteria.reduce((n, [, w]) => n + w, 0),
      100,
    );
});
test('All 20 common problems have 11 distinct requests. Each expectation is supported by the target KB', () => {
  const rows = development();
  assert.equal(rows.filter((c) => c.split === 'regression').length, 220);
  assert.equal(new Set(rows.map((c) => c.id)).size, rows.length);
  assert.equal(new Set(rows.map((c) => [c.query, c.format].join('|'))).size, rows.length);
  const bad = rows.filter((c) => !verifySource(c));
  assert.deepEqual(
    bad.map((r) => r.id),
    [],
  );
});
test('A citation cannot validate a different answer. An expected condition is not an acceptance outcome', () => {
  const c = panels()[0];
  const row = development().find((x) => x.topic === c.topic && x.role === 'IMPLEMENTATION_CONSULTANT');
  const ref = bank.get(row.source);
  const payload = {
    status: 'ANSWER_FOUND',
    audience: row.role,
    answer: { summary: 'Bạn phải luôn giao việc cho ai đó.' },
    claims: [{ evidence_id: row.source, statement_vi: ref.answerVi }],
    evidence: [{ evidence_id: row.source }],
    deliverable: { kind: 'uat', source_id: row.source, rows: [['Đạt khi', 'Có quyền tạo công việc.']] },
  };
  const check = () => score(row, payload, { schema: true, native: true, safe: true });
  assert.equal(check().result, 'FAIL');
  payload.answer.summary = ref.answerVi;
  assert.notEqual(check().result, 'PASS');
  assert.equal(check().criteria[5], false);
});
test('Missing, blocked or skipped tests do not earn credit', () => {
  assert.equal(summarize([]).score, null);
  const r = summarize(
    ['PASS', 'FAIL', 'UNVERIFIED', 'BLOCKED', 'SKIPPED'].map((result) => ({
      result,
      points: result === 'PASS' ? 100 : 0,
    })),
  );
  assert.equal(r.score, 20);
  assert.equal(r.PASS, 1);
  assert.equal(
    summarize(Array.from({ length: 405 }, (_, i) => ({ points: i ? 100 : 99, result: i ? 'PASS' : 'PARTIAL' })))
      .score,
    99.99,
  );
});
