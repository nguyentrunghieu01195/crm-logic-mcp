import { test } from 'node:test';
import assert from 'node:assert/strict';
import { match, score } from './score.mjs';
test('A plausible amount or a known right is insufficient if the direction is reversed', () => {
  const spec = { kind: 'field', field: 'Số ly', expected: 'Trường "Số ly": phải là số nguyên, tối thiểu 1' };
  const input = 'Trường "Số ly" = 0';
  assert(!match(spec, { input, then: 'Thỏa. ' + spec.expected }));
  assert(match(spec, { input, then: 'Không thỏa. ' + spec.expected }));
  const right = { kind: 'right', expected: 'Xem (Hồ sơ)' };
  assert(!match(right, { input: 'A có quyền Xem (Hồ sơ)', then: 'Không đạt quyền Xem (Hồ sơ)' }));
});
test('Formula oracle rejects the wrong value even with a relevant source', () => {
  const input = 'Số công việc hoàn thành = 2, Số công việc được giao = 8.';
  assert(!match({ kind: 'formula' }, { input, then: 'Tỷ lệ hoàn thành = 75%' }));
  assert(match({ kind: 'formula' }, { input, then: 'Tỷ lệ hoàn thành = 25%' }));
});
test('Empty acceptance and checklists without an independent failure result cannot pass', () => {
  const spec = { count: 1, kind: 'survey', role: 'UAT', source: 'sample' };
  const p = {
    status: 'ANSWER_FOUND',
    requested_count: 1,
    audience: 'IMPLEMENTATION_CONSULTANT',
    evidence: [{ evidence_id: 'sample' }],
    deliverable: { kind: 'uat', rows: [['Bàn giao']], acceptance: [] },
  };
  assert.notEqual(score(spec, p, true).result, 'PASS');
  const acceptance = {
    given: 'Đã đăng khảo sát',
    input: 'Một bình chọn',
    when: 'Thử thay đổi nội dung',
    then: 'Chặn thao tác',
    fail: 'Chặn thao tác',
    evidence_id: 'sample',
  };
  p.deliverable.acceptance.push(acceptance);
  assert.deepEqual(score(spec, p, true).lost, ['contract']);
  acceptance.fail = 'Thay đổi được ghi lại.';
  assert.equal(score(spec, p, true).result, 'PASS');
  assert.notEqual(score(spec, p, false).result, 'PASS');
});
test('The procedure oracle rejects missing prerequisites, reordered actions and the opposite branch', async () => {
  const { preservesDependencies } = await import('./dependencies.mjs');
  const spec = {
    conditions: ['còn hạn', 'đã ký'],
    actions: ['mở phiếu', 'chọn nhãn', 'bấm lưu'],
    forbidden: 'từ chối',
  };
  const row = { given: 'Còn hạn và đã ký.', when: 'Mở phiếu. Chọn nhãn. Bấm lưu.', then: 'Đã nhận.' };
  assert(preservesDependencies(spec, row));
  for (const delta of [
    { given: 'Còn hạn.' },
    { when: 'Chọn nhãn. Mở phiếu. Bấm lưu.' },
    { when: 'Mở phiếu. Chọn nhãn.' },
    { then: 'Đã nhận. Từ chối.' },
  ])
    assert(!preservesDependencies(spec, { ...row, ...delta }));
});
