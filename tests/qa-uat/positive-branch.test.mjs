import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compileChain } from '../../dist/src/mcp/procedure-chain.js';
import { settingExperiment } from '../../dist/src/mcp/sequence-evidence.js';
import { conditionTruth } from '../../dist/src/mcp/condition-truth.js';
const compile = (effect, condition = 'giấy phép hợp lệ', query = condition) => {
  const doc =
    'Điều kiện: ca đã mở. Mở danh sách nhận. Chọn đội trực. Nhấn giao hồ sơ. Nếu ' +
    condition +
    ', ' +
    effect +
    '. Nếu không phải (' +
    condition +
    '), hệ thống chặn thao tác giao hồ sơ.';
  return compileChain(
    doc.split(/(?<=\.) /),
    'Ca đã mở, ' + query + '. Tôi mở danh sách nhận rồi chọn đội trực và nhấn giao hồ sơ.',
  );
};
for (const effect of [
  'hồ sơ được chuyển tới người trực',
  'nhãn được gắn với bản chính',
  'nhóm nhận được liên kết với hồ sơ',
  'hệ thống cho phép tiếp tục đối soát',
  'người dùng được phép in bản xem trước',
  'hồ sơ được chuyển qua bước kiểm tra',
  'lệnh được tiếp nhận tại trạm',
]) {
  test('Positive observation is scoped to the documented outcome — ' + effect, () => {
    const [e] = compile(effect);
    assert.equal(e?.expected, effect + '.');
    assert.equal(e.type, 'positive');
    assert.doesNotMatch(e.expected, /lưu thành công|tự duyệt/);
    assert.match(compile(effect, 'giấy phép hợp lệ', 'giấy phép không hợp lệ')[0]?.expected, /chặn thao tác/);
  });
}
test('Nouns containing folded predicate words do not change the subject', () => {
  for (const noun of [
    'mẫu bao bì',
    'tuyến xe đa điểm',
    'thiết bị nhận',
    'chữ ký số',
    'mã cơ sở',
    'hồ sơ công ty con',
  ]) {
    assert.equal(conditionTruth(noun + ' hợp lệ', 'Không phải là ' + noun + ' không hợp lệ.'), 'true', noun);
    assert.equal(conditionTruth(noun + ' hợp lệ', noun + ' không hợp lệ.'), 'false', noun);
  }
});
test('A local grant is not completion, and an uncertain operation is not an outcome', () => {
  for (const effect of [
    'có thể được chuyển tới nhóm mới',
    'kiểm tra xem có được phép in',
    'thử gắn với hồ sơ',
    'phải được chuyển tới bộ phận khác',
    'người dùng cần được phép in',
  ])
    assert.deepEqual(compile(effect), [], effect);
  assert.deepEqual(
    compile(
      'hồ sơ được chuyển tới người trực',
      'giấy phép hợp lệ',
      'giấy phép hợp lệ nhưng giấy phép không hợp lệ',
    ),
    [],
  );
});
test('Empty selections are symmetric and do not apply across negation or other fields', () => {
  const name = 'Cài đặt thuộc tính chi tiết đơn hàng';
  for (const q of [
    'Để trống ' + name + '.',
    'Tôi bỏ trống mục ' + name + '.',
    'Tôi mở ' + name + ' và để trống danh sách.',
  ]) {
    const e = settingExperiment(q)?.review.profile.examples[0];
    assert.match(e?.input, /để trống/i, q);
    assert.match(e.expected, /không có mục/i);
  }
  for (const q of [
    'Tôi không để trống ' + name + '.',
    'Tôi chưa bỏ trống mục ' + name + '.',
    'Tôi mở ' + name + '. Tôi để trống một trường khác.',
  ])
    assert.equal(settingExperiment(q), undefined, q);
});
test('Clock settings preserve time and reject invalid, missing and ambiguous values', () => {
  const name = 'Thời điểm bắt buộc xác thực hai lớp';
  for (const [time, expected] of [
    ['09:15', '09:15'],
    ['21 giờ', '21:00'],
    ['0 giờ 30 phút', '00:30'],
  ]) {
    const e = settingExperiment('Tôi đặt ' + name + ' là ' + time + '.')?.review.profile.examples[0];
    assert.ok(e?.input.includes(expected), time);
    assert.match(e.expected, /giờ đã đặt/);
  }
  for (const time of ['24:15', '10:80', '-1 giờ', '14 hoặc 15 giờ'])
    assert.equal(settingExperiment('Tôi đặt ' + name + ' là ' + time + '.'), undefined, time);
});
test('Numeric widths keep the sample and the documented scale', () => {
  const name = 'Độ rộng hiển thị của cột';
  const e = settingExperiment('Đặt ' + name + ' bằng 4 cho cột tên.')?.review.profile.examples[0];
  assert.match(e?.input, /bằng 4/);
  assert.match(e.expected, /400 điểm ảnh/);
  for (const value of ['-2', '3,5', '0'])
    assert.equal(settingExperiment('Đặt ' + name + ' bằng ' + value + '.'), undefined);
});
test('A missing state can only be grounded by a negated counterpart for the same subject', async () => {
  const { supportsState } = await import('../../dist/src/mcp/condition-truth.js');
  const given = 'Ca đã mở. Hạng mục đã duyệt và tài khoản còn hiệu lực.';
  assert(supportsState(given, 'Không phải là hạng mục chưa duyệt.', 'chua duyet'));
  assert(supportsState(given, 'Không đúng là tài khoản không còn hiệu lực.', 'khong con hieu luc'));
  for (const q of [
    'Không phải là phiếu khác chưa duyệt.',
    'Không chắc hạng mục chưa duyệt.',
    'Hạng mục chưa duyệt.',
    'Không phải là hạng mục chưa duyệt. Phiếu khác chưa duyệt.',
  ])
    assert(!supportsState(given, q, 'chua duyet'), q);
});
test('A cleared blocker is positive only within its documented scope', () => {
  for (const text of [
    'hồ sơ không bị chặn bởi bước soát mã',
    'hệ thống không từ chối ghi nhận',
    'hệ thống cho phép chuyển sang bước sau',
  ]) {
    const [e] = compile(text);
    assert.equal(e?.type, 'positive', text);
    assert.equal(e.expected, text + '.');
  }
  for (const text of ['hệ thống không cho phép chuyển sang bước sau', 'hồ sơ bị từ chối', 'hệ thống chặn in'])
    assert.equal(compile(text)[0]?.type, 'negative');
});
test('Conditional permission does not imply a completed operation in simple rules', async () => {
  const { selectBranch } = await import('../../dist/src/mcp/process-branches.js');
  const choices = [
    'Nếu phiếu giao đã ký, người nhận được phép tải bản sao.',
    'Nếu phiếu giao chưa ký, hệ thống chặn việc tải bản sao.',
  ];
  const e = selectBranch(choices, 'Phiếu giao đã ký. Kiểm tra tải bản sao.')?.examples[0];
  assert.equal(e?.expected, 'người nhận được phép tải bản sao.');
  assert.equal(e.type, 'positive');
  assert.match(
    selectBranch(choices, 'Phiếu giao chưa ký. Kiểm tra tải bản sao.')?.examples[0].expected,
    /chặn/,
  );
});
test('An unsupported operation or a negated instruction cannot yield a positive outcome', () => {
  const s =
    'Điều kiện: ca đã mở. Mở phiếu đăng ký. Chọn địa điểm. Bấm tiếp nhận. Nếu đội có mã, hệ thống cho phép in phiếu.';
  for (const query of [
    'Tôi mở phiếu đăng ký. Đội có mã nhưng tôi không bấm tiếp nhận.',
    'Tôi mở phiếu đăng ký. Đội chưa có mã.',
    'Tôi mở phiếu đăng ký. Chưa rõ đội có mã.',
  ])
    assert.deepEqual(compileChain(s.split(/(?<=\.) /), query), [], query);
});
test('Preserve entered units only when supported by the control or effect', () => {
  for (const [name, amount] of [
    ['Cho phép đi muộn', '7 phút'],
    ['Cài đặt số tiền phạt đi muộn về sớm', '50000 đồng'],
    ['Cài đặt phần trăm lương P3', '15%'],
  ]) {
    const e = settingExperiment('Tôi đặt ' + name + ' bằng ' + amount + '.')?.review.profile.examples[0];
    assert.ok(e?.input.includes(amount), name);
  }
  for (const q of [
    'Tôi đặt Cho phép đi muộn bằng 2 mét.',
    'Tôi đặt Số ngày phép hàng tháng là 50%.',
    'Tôi đặt Độ rộng hiển thị của cột bằng 4 ngày.',
  ])
    assert.equal(settingExperiment(q), undefined);
});
test('A denial may name a command that itself grants permission', () => {
  for (const effect of [
    'hệ thống từ chối thao tác cho phép xem sổ',
    'hệ thống chặn yêu cầu cho phép gửi mẫu',
  ]) {
    const [e] = compile(effect);
    assert.equal(e?.type, 'negative');
    assert.equal(e.expected, effect + '.');
  }
});
test('An actor heading a sentence is not a field request', async () => {
  const { analyzeQuerySemantics: parse } = await import('../../dist/src/mcp/query-semantics.js');
  for (const noun of ['Người thực hiện', 'Người phụ trách', 'Người giao việc']) {
    assert.deepEqual(
      parse('Đơn đã kiểm tra. ' + noun + ' mở phiếu xác nhận rồi bấm trình ký.').requestedFields,
      [],
    );
    assert.equal(parse(noun + ' mở phiếu rồi sửa trường người phụ trách.').requestedFields.length, 1);
    assert.equal(parse('Tìm trường ' + noun + ' trên phiếu.').requestedFields.length, 1);
  }
});
test('Permission can be limited or expressed as a right', () => {
  for (const text of [
    'trưởng đoàn được quyền xem ảnh',
    'giao diện chỉ cho phép đọc ghi chú',
    'thành viên được thêm vào nhóm',
  ]) {
    assert.equal(compile(text)[0]?.expected, text + '.');
  }
  for (const text of ['cần được quyền tải tệp', 'người dùng muốn được quyền xem ảnh', 'nên được quyền tra cứu'])
    assert.deepEqual(compile(text), []);
});
test('Retain long currency amounts and reject excessive or malformed input', () => {
  const q = 'Tôi đặt Giảm trừ người phụ thuộc bằng ';
  assert.match(settingExperiment(q + '3710000 đồng.')?.review.profile.examples[0].input, /3710000 đồng/);
  for (const n of ['-2570000', '23,25', '1250000000000000000'])
    assert.equal(settingExperiment(q + n + ' đồng.'), undefined);
});
test('Coverage must be absent for the relevant control and time span', () => {
  const monthly = 'Bảo hiểm doanh nghiệp trả',
    tax = 'Thuế khấu trừ vãng lai';
  const effect = (q) => settingExperiment(q)?.review.profile.examples[0].expected;
  assert.match(effect('Không có bản ' + monthly + ' phủ đủ tháng.'), /bằng 0/);
  assert.match(effect('Tất cả các bản ' + tax + ' đều hết hiệu lực trước đầu kỳ.'), /mặc định/);
  for (const q of [
    'Một bản ' + tax + ' hết hiệu lực trước đầu kỳ.',
    'Tất cả các bản ' + tax + ' đều hết hiệu lực sau đầu kỳ.',
    'Chưa rõ có bản ' + monthly + ' phủ đủ tháng.',
    'Không có bản ' + monthly + ' phủ đủ tuần.',
    'Không có bản ' + monthly + ' phủ đủ tháng nhưng vừa bổ sung bản thay thế.',
  ])
    assert.equal(effect(q), undefined, q);
});
test('A negated source condition can be grounded by an affirmative fact with two negations', async () => {
  const { supportsState } = await import('../../dist/src/mcp/condition-truth.js');
  const given = 'Không phải là phiếu gia hạn chưa duyệt.';
  assert(supportsState(given, 'Không đúng là không phải phiếu gia hạn đã duyệt.', 'da duyet'));
  assert(!supportsState(given, 'Không đúng là không phải hồ sơ khác đã duyệt.', 'da duyet'));
  assert(!supportsState(given, 'Không phải phiếu gia hạn đã duyệt.', 'da duyet'));
});
