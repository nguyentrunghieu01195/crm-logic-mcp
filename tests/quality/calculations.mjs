// Independent executable specification of the full Fund repository recalculation.
// Integers represent the smallest currency unit. Dates below are ordered instants.
import assert from 'node:assert/strict';
import { reviewedRule } from '../../dist/src/mcp/reviewed-rules.js';
import { getBusinessRulesByModule, getBusinessRulesIndex } from '../../dist/src/mcp/loader.js';
function balance(opening, cutoff, items) {
  let total = cutoff === null ? 0 : opening;
  for (const [type, status, time, amount, invalid = false] of items) {
    if (cutoff !== null && time <= cutoff) continue;
    if (type.startsWith('transfer')) {
      if (status !== 'approved' || invalid) continue;
      total += type === 'transfer-in' ? amount : -amount;
    } else if (status === 'completed') total += type === 'receipt' ? amount : -amount;
  }
  return total;
}
const examples = [
  [50, null, [], 0],
  [50, 1, [], 50],
  [50, 1, [['receipt', 'completed', 1, 30]], 50],
  [50, 1, [['receipt', 'completed', 2, 30]], 80],
  [50, 1, [['payment', 'completed', 0, 15]], 50],
  [50, 1, [['payment', 'completed', 3, 75]], -25],
  [50, 1, [['receipt', 'cancelled', 2, 30]], 50],
  [50, 1, [['transfer-in', 'approved', 2, 10, true]], 50],
  [50, 1, [['transfer-out', 'pending', 2, 10]], 50],
  [
    50,
    1,
    [
      ['receipt', 'completed', 2, 15],
      ['payment', 'completed', 2, 10],
      ['transfer-in', 'approved', 2, 6],
      ['transfer-out', 'approved', 2, 2],
    ],
    59,
  ],
  [50, null, [['payment', 'completed', 1, 3]], -3],
  [0, 1, [['receipt', 'completed', 2, 0]], 0],
];
for (const [opening, cutoff, items, expected] of examples) assert.equal(balance(opening, cutoff, items), expected);
const text = reviewedRule('cong thuc tinh ton quy hien tai').summaryVi;
for (const term of ['cộng phiếu thu', 'trừ phiếu chi', 'cộng chuyển đến', 'trừ chuyển đi', 'lớn hơn', 'bằng 0'])
  assert.ok(text.includes(term));
// The period report uses six separate branches, not the current-balance filter.
function timeline(cut, start, end) {
  if (cut === null) return 1;
  if (cut < start) return 2;
  if (cut === start) return 3;
  if (cut < end) return 4;
  return cut === end ? 5 : 6;
}
const boundaries = [null, 3, 4, 5, 6, 7];
boundaries.forEach((cut, i) => assert.equal(timeline(cut, 4, 6), i + 1));
const rules = getBusinessRulesIndex()
  .filter((r) => r.category === 'calculation')
  .map((r) => getBusinessRulesByModule(r.moduleId).find((x) => x.id === r.id));
assert.equal(rules.length, 37);
const checks = {
  cutoff: /mốc|ngày chốt|đầu kỳ/i,
  rounding: /làm tròn|thập phân/i,
  unit: /đơn vị|phần trăm|%/i,
  zero: /\b0\b|bằng không/,
  null: /null|để trống|không có dữ liệu/i,
  cancel: /hủy|huỷ/i,
  state: /duyệt|hoàn thành|trạng thái/i,
  excluded: /loại trừ|không tính|bỏ qua/i,
};
const matrix = rules.map((r) => {
  assert.ok(r.formulaVi.length || r.rulesVi.length, r.id);
  const source = [...r.formulaVi, ...r.rulesVi, ...(r.notesVi ?? [])].join(' ');
  return {
    id: r.id,
    title: r.titleVi,
    formula: r.formulaVi,
    procedural: r.formulaVi.length ? undefined : r.rulesVi,
    mentions: Object.fromEntries(Object.entries(checks).map(([k, re]) => [k, re.test(source)])),
  };
});
console.log(
  JSON.stringify({
    arithmetic: examples.length,
    timeline: boundaries.length,
    rules: matrix,
    scope: 'offline reconstruction of one reviewed formula, not live CRM',
  }),
);
