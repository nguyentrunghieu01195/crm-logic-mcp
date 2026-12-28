import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compileChain } from '../../dist/src/mcp/procedure-chain.js';
import { selectBranch } from '../../dist/src/mcp/process-branches.js';

import { analyzeBusinessQuery } from '../../dist/src/mcp/query-pipeline.js';
import { getQuestionAnswers } from '../../dist/src/mcp/loader.js';

const act = 'mở sổ điều vận';
const run = (
  item,
  facts = 'lệnh đi đã duyệt. Trạm không bị khóa',
  outcome = 'nhân viên được phép nhận xe',
  request,
  ask,
) => {
  const text =
    'Điều kiện: ca đã mở. Mở sổ điều vận. Chọn ' +
    item +
    '. Nhấn nhận xe dự phòng. Nếu không phải (lệnh đi chưa duyệt hoặc trạm bị khóa), ' +
    outcome +
    '. Khi lệnh đi chưa duyệt hoặc trạm bị khóa, hệ thống từ chối thao tác nhận xe dự phòng.';
  const query =
    request ?? 'Ca đã mở. ' + facts + '. Tôi ' + act + ', chọn ' + item + ' rồi bấm nhận xe dự phòng.';
  return compileChain(text.split(/(?<=\.) /u), query, ask);
};
for (const name of [
  'tổ cơ khí',
  'máy nén khí',
  'những lô vừa đến',
  'khu chứa khí nén',
  'khí cụ điện',
  'máy lọc không khí'.normalize('NFD'),
]) {
  test('Noun in a named step does not open a new clause — ' + name, () => {
    const [e] = run(name);
    assert.equal(e?.expected, 'nhân viên được phép nhận xe.');
    assert.equal(e?.type, 'positive');
    assert.equal(run(name, 'lệnh đi chưa duyệt. Trạm không bị khóa')[0]?.type, 'negative');
    assert.deepEqual(run(name, 'Trạm không bị khóa'), []);
  });
}
for (const effect of [
  'tổ cơ khí được phép nhận xe',
  'nhóm cân được quyền đọc phiếu',
  'mã cảm biến được gắn với xe',
  'chân máy được chuyển sang xe mới',
  'thẻ kho được gắn với hộp khí',
]) {
  test('Preserve the documented observation and polarity — ' + effect, () => {
    const [e] = run('xe dự bị', undefined, effect);
    assert.equal(e?.expected, effect + '.');
    assert.equal(e.type, 'positive');
  });
}
test('Short rules and procedures agree on accented permission phrases', () => {
  const e = selectBranch(
    ['Nếu thẻ đi còn hạn, nhân viên được phép xem mã bình khí.'],
    'Thẻ đi còn hạn. Tôi kiểm tra xem mã bình khí.',
  )?.examples[0];
  assert.equal(e?.expected, 'nhân viên được phép xem mã bình khí.');
});
test('Do not swallow a real condition, uncertainty or prohibition', () => {
  for (const outcome of [
    'nhân viên được phép nhận xe khi ca còn mở',
    'nhân viên cần được phép nhận xe',
    'hệ thống cho phép nhận xe nếu trạm mở',
    'hệ thống có thể tiếp nhận xe',
    'thẻ được gắn với xe nhưng chưa rõ số lượng',
    'hệ thống cho phép nhận xe khi chưa chốt',
    'hệ thống cho phép nhận xe neu ca mo',
  ])
    assert.deepEqual(run('xe giao hàng', undefined, outcome), [], outcome);
  assert.equal(run('xe giao hàng', undefined, 'hệ thống chặn ghi nhận xe')[0]?.type, 'negative');
});
test('Ask about the missing or inconsistent condition in the identified workflow', () => {
  for (const facts of ['Trạm không bị khóa', 'Lệnh đi đã duyệt. Lệnh đi chưa duyệt. Trạm không bị khóa']) {
    let note;
    assert.deepEqual(
      run('xe dự bị', facts, undefined, undefined, (s) => (note = s)),
      [],
    );
    assert.match(note, /lệnh đi chưa duyệt/i);
    assert.match(note, /nhận xe dự phòng/i);
    assert.doesNotMatch(note, /trạm bị khóa/i);
  }
});
test('A different process, unresolved alternatives and a decisive refusal must not trigger an unrelated question', () => {
  for (const q of [
    'Tôi mở sổ khác rồi bấm nhận xe dự phòng.',
    'Tôi mở sổ điều vận và bấm trả xe.',
    'Tôi mở sổ điều vận rồi bấm nhận xe dự phòng. Trạm bị khóa.',
    'Tôi mở sổ điều vận rồi bấm nhận xe dự phòng hoặc đổi lịch.',
  ]) {
    let note;
    run('xe dự bị', undefined, undefined, q, (s) => (note = s));
    assert.equal(note, undefined, q);
  }
});

test('An external term may name a documented selection but cannot change the requested task', () => {
  const bank = getQuestionAnswers();
  const subject = 'Mở lịch mời đối tác, sau đó chọn nhóm bán bánh mì. Nhấn chia danh sách khách.';
  const question = subject + ' Viết ca kiểm thử.';
  const outside = (q) => analyzeBusinessQuery(q, { testDesign: /kiểm thử|UAT/.test(q) }).isOutOfScope;
  // Only the in-memory collection in this test process is extended.
  bank.push({ ...bank[0], id: 'test-selection', questionType: 'Quy trình', answerVi: subject });
  try {
    assert.equal(analyzeBusinessQuery(question).isOutOfScope, true);
    assert.equal(outside(question), false);
    assert.equal(outside(subject + ' Soạn một tình huống UAT.'), false);
    for (const q of [
      subject + ' Làm bánh mì thế nào?',
      question + ' Hướng dẫn cài Ubuntu.',
      question + ' Cách làm bánh mì?',
      question.replace('chia danh sách khách', 'cách trồng cây'),
      question.replace('lịch mời đối tác', 'hộp thư mới'),
      question.replace('chọn nhóm bán', 'Cách làm'),
      'Soạn UAT về bánh mì.',
      'Getfly v5. ' + question,
    ])
      assert(outside(q), q);
  } finally {
    bank.pop();
  }
});
