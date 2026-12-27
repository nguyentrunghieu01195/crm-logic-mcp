import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compileChain } from '../../dist/src/mcp/procedure-chain.js';
import { settingExperiment } from '../../dist/src/mcp/sequence-evidence.js';
const perform = 'Mở phiếu đối soát. Chọn nhóm in. Nhấn in biên nhận.';
const run = (condition, query, other, pre = 'ca đã mở') =>
  compileChain(
    (
      'Điều kiện: ' +
      pre +
      '. ' +
      perform +
      ' Nếu ' +
      condition +
      ', hệ thống chặn in. Nếu ' +
      other +
      ', biên nhận được tạo mới.'
    ).split(/(?<=\.) /),
    'Ca đã mở. ' + query + '. Tôi chọn nhóm in rồi nhấn in biên nhận.',
  );
for (const [condition, other] of [
  ['mã không còn hạn', 'mã còn hạn'],
  ['nhóm không có quyền in', 'nhóm có quyền in'],
  ['phiếu chưa duyệt', 'phiếu đã duyệt'],
  ['lô không hợp lệ', 'lô hợp lệ'],
  ['chưa đủ chữ ký', 'đủ chữ ký'],
  ['tài khoản bị khóa', 'tài khoản không bị khóa'],
]) {
  test('Predicate scoped to the correct subject ' + condition, () => {
    for (const [q, blocked] of [
      [condition, true],
      [other, false],
      ['không phải là ' + condition, false],
      ['không phải ' + other, true],
      ['không đúng là không phải ' + condition, true],
    ]) {
      const r = run(condition, q, other);
      assert.equal(r?.length, 1, q);
      assert.match(r[0].expected, blocked ? /chặn in/ : /tạo mới/, q);
      assert.doesNotMatch(r[0].expected, blocked ? /tạo mới/ : /chặn in/);
    }
    for (const q of [condition + ' nhưng ' + other, 'chưa rõ ' + condition, 'không chắc ' + other])
      assert.deepEqual(run(condition, q, other), [], q);
  });
}
test('The negation of a conjunction is not an assertion of either individual opposite', () => {
  const yes = 'tem còn hạn và sổ đã ký',
    no = 'không phải (tem còn hạn và sổ đã ký)';
  assert.match(run(no, 'tem không còn hạn và sổ đã ký', yes)[0]?.expected, /chặn in/);
  assert.match(run(no, 'tem còn hạn và sổ đã ký', yes)[0]?.expected, /tạo mới/);
  assert.deepEqual(run(no, 'tem còn hạn', yes), []);
  assert.deepEqual(run('tem còn hạn', 'không phải (tem còn hạn và sổ đã ký)', 'tem không còn hạn'), []);
});
test('A negative prerequisite cannot borrow a statement about a different subject', () => {
  const q = 'Tài khoản khác còn hạn. Phiếu đã duyệt. Mã không còn hạn';
  assert.match(run('mã không còn hạn', q, 'mã còn hạn', 'phiếu đã duyệt')[0]?.expected, /chặn in/);
  assert.deepEqual(
    run('mã không còn hạn', 'phiếu chưa duyệt và mã không còn hạn', 'mã còn hạn', 'phiếu đã duyệt'),
    [],
  );
});
test('A repeated label does not put the button before the actual action', () => {
  const body = 'Điều kiện: phiên còn mở. Mở sổ đặt lịch. Nhập địa điểm. Bấm đặt lịch. Lịch được tạo mới.';
  assert.equal(
    compileChain(body.split(/(?<=\.) /), 'Tại sổ đặt lịch tôi nhập địa điểm rồi bấm đặt lịch.').length,
    1,
  );
});
test('A setting can be a value or a selection, and a conflicting version must be refused', () => {
  const r = settingExperiment('Tôi đặt Độ dài số điện thoại là 8. Nhập số gồm 9 chữ số rồi rà giới hạn.');
  assert.match(r?.review.profile.examples[0].input, /8.*9/);
  assert.match(r.review.profile.examples[0].expected, /từ chối/);
  for (const q of [
    'Tôi tắt Kích hoạt Google Sheets v2 trên V99.',
    'Tôi chưa tắt Kích hoạt Google Sheets v2.',
    'Tôi không đặt Độ dài số điện thoại là 8.',
    'Tôi tắt Bán lẻ và bật Kích hoạt Google Sheets v2.',
    'Tôi không chắc đã tắt tùy chọn Bán lẻ.',
  ])
    assert.equal(settingExperiment(q), undefined, q);
});
test('Shared subject and negated disjunction are scoped to each fact', () => {
  const positive = 'thẻ còn hạn và máy không bị khóa',
    negative = 'thẻ không còn hạn hoặc máy bị khóa';
  assert.match(
    run(negative, 'Thẻ không phải là không còn hạn và máy không bị khóa', positive)[0]?.expected,
    /tạo mới/,
  );
  assert.match(
    run(negative, 'Không phải (thẻ không còn hạn hoặc máy bị khóa)', positive)[0]?.expected,
    /tạo mới/,
  );
  assert.match(run(negative, 'Thẻ không còn hạn và máy không bị khóa', positive)[0]?.expected, /chặn in/);
  assert.deepEqual(run(negative, 'Thẻ còn hạn và máy không bị khóa nhưng máy bị khóa', positive), []);
});
test('Short rules also reject uncertainty and keep the correct side of double negation', async () => {
  const { selectBranch } = await import('../../dist/src/mcp/process-branches.js');
  const docs = [
    'Nếu phiếu còn hạn, phần mềm ghi nhận dữ liệu.',
    'Nếu phiếu không còn hạn, phần mềm chặn thao tác.',
  ];
  assert.match(
    selectBranch(docs, 'Không phải là phiếu không còn hạn.')?.examples[0]?.expected,
    /ghi nhận dữ liệu/,
  );
  assert.deepEqual(selectBranch(docs, 'Tôi chưa rõ phiếu còn hạn.')?.examples, []);
});
test('Partial or contradictory values cannot establish a configured case', () => {
  for (const q of [
    'Tôi đặt Độ dài số điện thoại là 12. Nhập số gồm 9 chữ số.',
    'Tôi không muốn bật Bán lẻ.',
    'Tôi không phải là người đã tắt Bán lẻ.',
    'Tôi tắt Kích hoạt Google Sheets v2 và so sánh với bản cũ.',
    'Tôi tắt Bán lẻ trên một ứng dụng Mobile.',
  ])
    assert.equal(settingExperiment(q), undefined, q);
});
test('The condition that makes an alternative true must appear in the test data', () => {
  const r = run(
    'mã không còn hạn hoặc ca bị khóa',
    'mã không còn hạn và ca không bị khóa',
    'mã còn hạn và ca không bị khóa',
  );
  assert.match(r[0].given, /Đã xác định.*mã không còn hạn/i);
  assert.doesNotMatch(r[0].given, /Đã xác định.*ca bị khóa/i);
});
test('An explicitly reversed switch cannot establish a successful action', () => {
  const s =
    'Điều kiện: người thử có quyền. Mở cài đặt nhóm. Bật quyền gửi thư. Bấm lưu. Thông báo được gửi đến người thử.';
  assert.deepEqual(
    compileChain(s.split(/(?<=\.) /), 'Tôi mở cài đặt nhóm rồi tắt quyền gửi thư và bấm lưu.'),
    [],
  );
});
test('Switch instructions with a verb in their name remain executable steps', () => {
  const s =
    'Điều kiện: người thử có quyền. Mở cài đặt nhóm. Bật quyền gửi thư. Bấm lưu. Thông báo được gửi đến người thử.';
  const [r] = compileChain(s.split(/(?<=\.) /), 'Tôi mở cài đặt nhóm rồi bật quyền gửi thư và bấm lưu.');
  assert.match(r?.action, /Bật quyền gửi thư.*Bấm lưu/);
});
test('Zero as an explicit configuration value is distinct from a calculated result of zero', () => {
  for (const name of [
    'Cho phép đi muộn',
    'Cho phép về sớm',
    'Số ngày phép hàng tháng',
    'Cài đặt số tiền phạt đi muộn về sớm',
  ]) {
    const r = settingExperiment('Tôi đặt ' + name + ' bằng 0. Rà kết quả trong kỳ.')?.review.profile
      .examples[0];
    assert.match(r?.input, /bằng 0/, name);
    assert.match(r.expected, /(?:đặt|lưu) 0/, name);
  }
  assert.equal(settingExperiment('Tôi đặt Bảo hiểm doanh nghiệp trả bằng 0.'), undefined);
});
test('A named choice has to match the side specified by the reference', () => {
  for (const option of ['Chặn', 'Không chặn']) {
    const hit = settingExperiment(
      'Trong Giới hạn sàn và trần tỷ lệ hoàn thành KPI, tôi chọn ' + option + '. Tính lại tỷ lệ.',
    );
    assert.match(hit?.review.profile.examples[0].expected, new RegExp('^Chọn ' + option + ' để', 'i'));
  }
});
test('Vietnamese accents distinguish a card from an uncertain possibility', () => {
  const [r] = run('khách không có thẻ đỏ', 'khách không có thẻ đỏ', 'khách có thẻ đỏ');
  assert.match(r?.expected, /chặn in/);
  const s = 'Điều kiện: ca còn mở. Mở danh sách. Chọn thẻ. Nhấn in thẻ. Máy có thể tạo mã mới.';
  assert.deepEqual(compileChain(s.split(/(?<=\.) /), 'Tôi chọn thẻ rồi nhấn in thẻ.'), []);
});
test('A screen label and a state may both mention a later step by name', () => {
  const body =
    'Điều kiện: phiếu đã ký. Mở phiếu thay đổi bộ phận. Chọn nhóm nhận. Nhấn đổi bộ phận. Mã nhóm được cập nhật.';
  const [r] = compileChain(
    body.split(/(?<=\.) /),
    'Tôi ở phiếu thay đổi bộ phận. Sau bước chọn nhóm nhận, tôi muốn đổi bộ phận.',
  );
  assert.ok(r);
});
test('During a transfer a seat mentioned in the initial state is not a selection', () => {
  const text = 'Điều kiện: ghế chờ không bị khóa. Mở sổ khách. Chọn ghế chờ. Bấm nhận số. Số được tạo mới.';
  assert.ok(
    compileChain(
      text.split(/(?<=\.) /),
      'Ghế chờ không bị khóa. Tôi mở sổ khách rồi chọn ghế chờ và nhận số.',
    )[0],
  );
});
test('A positive predicate may precede the noun phản biện, distinct from a shareholding', () => {
  const [r] = run(
    'khối không có phản biện viên',
    'khối có phản biện viên',
    'không phải (khối không có phản biện viên hoặc phiên bị khóa)',
    'ca đã mở',
  );
  assert.equal(r, undefined);
  const [b] = run(
    'khối không có phản biện viên',
    'khối có phản biện viên và phiên không bị khóa',
    'không phải (khối không có phản biện viên hoặc phiên bị khóa)',
  );
  assert.ok(b);
});
