import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conditionTruth, supportsState } from '../../dist/src/mcp/condition-truth.js';
import { compileChain } from '../../dist/src/mcp/procedure-chain.js';
import { selectBranch } from '../../dist/src/mcp/process-branches.js';

const block = 'mẫu bàn giao chưa duyệt hoặc sổ đã đóng hoặc trạm bị khóa';
const grant = 'không phải (' + block + ')';
const yes = 'người trực chỉ được phép xem số kiện';
const no = 'hệ thống từ chối yêu cầu xem số kiện';
const run = (facts, positive = grant, negative = block) => {
  const s =
    'Chuẩn bị: tổ đã nhận ca. Mở bàn chia hàng. Chọn kệ xanh. Bấm xem số kiện. Nếu ' +
    positive +
    ', ' +
    yes +
    '. Nếu ' +
    negative +
    ', ' +
    no +
    '.';
  return compileChain(
    s.split(/(?<=\.) /),
    'Tổ đã nhận ca. ' + facts + '. Tôi mở bàn chia hàng, chọn kệ xanh rồi bấm xem số kiện.',
  );
};
const all = 'Mẫu bàn giao đã duyệt. Sổ chưa đóng. Trạm không bị khóa';
test('All members of a negated disjunction must be cleared and attached to their subject', () => {
  assert.equal(conditionTruth(grant, all), 'true');
  assert(supportsState('Tổ đã nhận ca. ' + grant + '.', all, 'da duyet'));
  const [e] = run(all);
  assert.equal(e.type, 'positive');
  assert.equal(e.expected, yes + '.');
  assert.ok(e.given.includes(grant));
  for (const fact of all.split('. ')) assert.ok(e.given.toLowerCase().includes(fact.toLowerCase()), fact);
});
test('No missing, uncertain, contradictory or unrelated state can be used for clearance', () => {
  for (const q of [
    all.split('.')[0],
    all.replace('Sổ chưa đóng', 'Sổ khác chưa đóng'),
    all.replace('Trạm', 'Chưa rõ trạm'),
    all + '. Sổ đã đóng',
    all + '. Mẫu bàn giao chưa duyệt',
  ]) {
    assert.deepEqual(run(q), [], q);
    assert(!supportsState(grant, q, 'da duyet'), q);
  }
  assert(!supportsState(grant, all + '. Phiếu nhập đã duyệt', 'da duyet'));
  assert(!supportsState(grant, all, 'xoa'));
});
test('Scope includes only decisive leaves, even when one false conjunct is sufficient', () => {
  const mixed = 'không phải ((mẫu bàn giao chưa duyệt và sổ đã đóng) hoặc trạm bị khóa)';
  assert(supportsState(mixed, all, 'da duyet'));
  assert(supportsState(mixed, 'Mẫu bàn giao đã duyệt. Trạm không bị khóa', 'da duyet'));
  assert(!supportsState(mixed, 'Mẫu bàn giao chưa duyệt. Sổ chưa đóng. Trạm không bị khóa', 'chua duyet'));
  assert(!supportsState(mixed, 'Mẫu bàn giao đã duyệt. Trạm bị khóa', 'da duyet'));
  assert(
    !supportsState('không phải (phiếu chưa duyệt hoặc sổ đã đóng)', 'Phiếu đã duyệt. Sổ đã đóng', 'da duyet'),
  );
});
test('A simple conditional without step instructions uses the same signed branch', () => {
  const rules = ['Nếu ' + grant + ', ' + yes + '.', 'Nếu ' + block + ', ' + no + '.'];
  assert.equal(selectBranch(rules, all)?.examples[0]?.expected, yes + '.');
  assert.equal(selectBranch(rules, 'Sổ đã đóng.')?.examples[0]?.expected, no + '.');
  assert(!selectBranch(rules, 'Mẫu bàn giao đã duyệt.')?.examples.length);
});
test('Parenthesized nested statements in the request retain their logical scope', () => {
  const q = 'Không đúng là (mẫu bàn giao chưa duyệt hoặc (sổ đã đóng hoặc trạm bị khóa))';
  assert.equal(run(q)[0]?.expected, yes + '.');
  for (const bad of [
    'Không phải (mẫu bàn giao chưa duyệt và sổ đã đóng). Trạm không bị khóa',
    q.slice(0, -1),
    q + '. Sổ đã đóng',
    q + ' hoặc trạm khác bị khóa',
    'Chưa rõ ' + q,
  ])
    assert.deepEqual(run(bad), [], bad);
});
test('Negating an entire group cannot manufacture approval of a different record', () => {
  for (const [left, right, key] of [
    ['giấy mượn chưa duyệt', 'giấy mượn đã duyệt', 'da duyet'],
    ['hồ sơ đã chốt', 'hồ sơ chưa chốt', 'chua chot'],
    ['cổng bị khóa', 'cổng không bị khóa', 'bi khoa'],
    ['vé không còn hiệu lực', 'vé còn hiệu lực', 'con hieu luc'],
  ]) {
    const given = 'không phải rằng (' + left + ' hoặc kỳ đã đóng)';
    assert(supportsState(given, right + '. Kỳ chưa đóng', key), right);
    assert(!supportsState(given, right + '. Kỳ đã đóng', key));
  }
});
const terms = [
  ['giấy đề xuất chưa duyệt', 'giấy đề xuất đã duyệt'],
  ['kho bị khóa', 'kho không bị khóa'],
  ['mã không hợp lệ', 'mã hợp lệ'],
];
for (const [title, expr, ok] of [
  ['NOT (A OR B OR C)', 'A hoặc B hoặc C', (a, b, c) => !(a || b || c)],
  ['NOT (A AND B AND C)', 'A và B và C', (a, b, c) => !(a && b && c)],
  ['NOT ((A AND B) OR C)', '(A và B) hoặc C', (a, b, c) => !((a && b) || c)],
  ['NOT (A OR (B AND C))', 'A hoặc (B và C)', (a, b, c) => !(a || (b && c))],
  ['NOT (A OR NOT (B AND C))', 'A hoặc không phải (B và C)', (a, b, c) => !(a || !(b && c))],
]) {
  test('Truth table ' + title, () => {
    const group = expr.replace(/[ABC]/g, (s) => terms['ABC'.indexOf(s)][0]);
    for (let mask = 0; mask < 8; mask++) {
      const flags = terms.map((_, i) => Boolean(mask & (1 << i)));
      const q = terms.map((pair, i) => pair[flags[i] ? 0 : 1]).join('. ');
      const [e] = run(q, 'không phải (' + group + ')', group);
      assert.equal(e?.expected, (ok(...flags) ? yes : no) + '.', q);
    }
  });
}
test('An explanation line cannot grant scope to an extra subject', () => {
  const given = grant + '. Đã xác định trên A01 — Trạm không bị khóa và lệnh phụ chưa duyệt.';
  assert(!supportsState(given, all + '. Không phải là lệnh phụ đã duyệt', 'da duyet'));
});
test('Tight parentheses and parallel nested groups have the same scope', () => {
  assert.equal(
    run('Không phải(mẫu bàn giao chưa duyệt hoặc (sổ đã đóng hoặc trạm bị khóa))')[0]?.expected,
    yes + '.',
  );
  assert.equal(conditionTruth('không phải(mẫu bàn giao chưa duyệt hoặc trạm bị khóa)', all), 'true');
});
test('A short grouped rule is grounded in the same subject as the supplied state', () => {
  const rules = ['Nếu ' + grant + ', ' + yes + '.', 'Nếu ' + block + ', ' + no + '.'];
  const e = selectBranch(rules, all).examples[0];
  assert(supportsState(e.given, all, 'da duyet'));
  assert(!supportsState(e.given, all + '. Lô khác đã duyệt', 'da duyet'));
});
test('A noun following a presence predicate must not replace the predicate after accent folding', () => {
  for (const noun of ['cờ cảnh báo', 'cơ sở dự phòng', 'cổ đông mới', 'cờ kiểm tra']) {
    assert.equal(conditionTruth('lô có ' + noun, 'Lô không có ' + noun), 'false', noun);
    assert.equal(conditionTruth('lô không có ' + noun, 'Lô có ' + noun), 'false', noun);
  }
});
test('Mentioned non-decisive facts can be in scope without becoming reasons for rejection', async () => {
  const { establishedFacts } = await import('../../dist/src/mcp/condition-truth.js');
  const grouped = 'đơn vị chưa duyệt hoặc (ca bị khóa và tổ có mã)';
  const stated = 'Đơn vị đã duyệt. Ca bị khóa. Tổ có mã.';
  assert(supportsState(grouped, stated, 'da duyet'));
  assert(!supportsState(grouped, stated + ' Nhóm khác đã duyệt.', 'da duyet'));
  assert.deepEqual(establishedFacts(grouped, stated), ['Ca bị khóa', 'Tổ có mã']);
});
test('An actor title is distinct from the modal verb cần', async () => {
  const { permittedEffect } = await import('../../dist/src/mcp/observation.js');
  assert(permittedEffect('cán bộ chỉ được phép xem ngày trả'));
  assert(!permittedEffect('cán bộ cần được phép xem ngày trả'));
});
test('A common setup step cannot select a procedure with a different explicit button', () => {
  const source =
    'Chuẩn bị: ca đã mở. Mở sổ đặt hẹn. Chọn bản ghi mẫu. Chọn người hẹn. Bấm cấp số chờ. Nếu ca đã mở, vé được tạo mới.';
  const steps = source.split(/(?<=\.) /);
  assert.deepEqual(compileChain(steps, 'Ca đã mở. Tôi chọn bản ghi mẫu rồi bấm duyệt báo cáo.'), []);
  assert.equal(
    compileChain(steps, 'Ca đã mở. Tôi chọn bản ghi mẫu rồi nhấn cấp số chờ.')[0]?.expected,
    'vé được tạo mới.',
  );
});
test('A preceding sentence cannot negate an approval or hide a conflict', () => {
  const facts = 'Tôi chọn lịch sửa chữa. ' + all;
  assert.equal(conditionTruth(grant, facts), 'true');
  assert.equal(conditionTruth(grant, facts + '. Mẫu bàn giao chưa duyệt.'), 'conflict');
  assert.deepEqual(run(facts + '. Mẫu bàn giao chưa duyệt'), []);
  assert.equal(conditionTruth('bảng kê đã duyệt', 'Tôi chưa. Bảng kê đã duyệt.'), 'true');
  assert.equal(conditionTruth('bảng kê đã duyệt', 'Tôi chưa rõ bảng kê đã duyệt.'), 'conflict');
});
test('Scanning an item named for another action is an instruction', () => {
  const doc =
    'Điều kiện: bàn đã mở. Mở sổ vận tải, rồi quét thẻ gửi trả. Nhấn ghi mã thẻ. Nếu cổng hợp lệ, thẻ được gắn với chuyến xe.';
  const q = 'Bàn đã mở. Cổng hợp lệ. Tôi mở sổ vận tải rồi quét thẻ gửi trả và bấm ghi mã thẻ.';
  assert.equal(compileChain(doc.split(/(?<=\.) /), q)?.[0]?.expected, 'thẻ được gắn với chuyến xe.');
});
test('A named operation is not advice on general training or receivables', async () => {
  const { clarify } = await import('../../dist/src/mcp/semantic.js');
  const { presentation } = await import('../../dist/src/mcp/presentation.js');
  for (const action of [
    'Tôi điều chỉnh ca trực tại cổng nội bộ',
    'Tại trạm kiểm tra công đào tạo, tôi bấm nhận ca',
  ]) {
    const q = action + '. Viết một ca kiểm thử có kết quả mong đợi.';
    assert.equal(clarify(q, presentation(q)), undefined);
  }
  for (const q of ['Lập phương án điều chỉnh công nợ', 'Tôi cần đào tạo nhân viên kinh doanh mới'])
    assert.ok(clarify(q, presentation(q)));
});
