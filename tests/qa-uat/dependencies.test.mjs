import assert from 'node:assert/strict';
import { test } from 'node:test';
import { connect } from '../../evaluation/client.mjs';
import { unseen } from './unseen.mjs';
import { score } from './score.mjs';
import { documentProcedure } from '../../dist/src/mcp/document-procedure.js';
import { validateStructuredOutput } from '../../dist/src/mcp/structured-output.js';
const compile = (text, query) =>
  documentProcedure('Điều phối', text, 'Xác nhận điều phối hồ sơ cần làm gì?', query).examples;
const source =
  'Điều kiện: hồ sơ còn hiệu lực và người lập đã ký. Mở phiếu điều phối. Chọn nhóm tiếp nhận. Bấm xác nhận điều phối. Sau đó, mã bàn giao được ghi nhận trên phiếu.';
test('Preserve conjunctive prerequisites and the order of the procedure in a single case', () => {
  const [e] = compile(
    source,
    'Tôi mở phiếu điều phối, chọn nhóm tiếp nhận rồi bấm xác nhận điều phối để kiểm tra mã bàn giao.',
  );
  assert.ok(e);
  assert.match(e.given, /hồ sơ còn hiệu lực.*người lập đã ký/i);
  assert.match(e.action, /Mở phiếu.*Chọn nhóm.*Bấm xác nhận/i);
  assert.match(e.expected, /mã bàn giao được ghi nhận/i);
  assert.doesNotMatch(e.expected, /mở phiếu/i);
});
test('Contradiction, unrelated actions, ambiguous branches and unresolved outcomes do not confirm a success', () => {
  for (const q of [
    'Người lập chưa ký. Tôi bấm xác nhận điều phối.',
    'Hồ sơ không còn hiệu lực. Tôi bấm xác nhận điều phối.',
    'Tôi chỉ xóa nhãn trong danh mục.',
    'Tôi không bấm xác nhận điều phối.',
  ])
    assert.deepEqual(compile(source, q), [], q);
  for (const s of [
    'Kết quả có thể thay đổi.',
    'Mã bàn giao có thể được lưu trên phiếu.',
    'Nếu được cấp phép, mã bàn giao được ghi nhận trên phiếu. Nếu không, bỏ qua.',
    'Mã bàn giao được ghi nhận trên phiếu trừ khi hết thời gian chờ.',
  ])
    assert.deepEqual(
      compile('Mở phiếu điều phối. Bấm xác nhận điều phối. ' + s, 'Tôi bấm xác nhận điều phối.'),
      [],
      s,
    );
});
test('Same operation with a missing prerequisite chooses only its documented negative branch', () => {
  const s =
    'Mở phiếu điều phối. Chọn nhóm tiếp nhận. Nếu thiếu chữ ký, hệ thống chặn xác nhận điều phối. Nếu đủ chữ ký, mã bàn giao được lưu vào hồ sơ.';
  const [e] = compile(
    s,
    'Tôi mở phiếu điều phối, chọn nhóm tiếp nhận nhưng thiếu chữ ký. Thử xác nhận điều phối.',
  );
  assert.ok(e);
  assert.match(e.input, /thiếu chữ ký/);
  assert.match(e.action, /Mở phiếu.*Chọn nhóm/);
  assert.match(e.expected, /chặn xác nhận/);
  assert.doesNotMatch(e.expected, /được lưu/);
});
test('Link an explicit operation to its following observation, including a second operation', () => {
  const [e] = compile(
    'Thao tác đóng đợt phân bổ có kết quả như sau. Mã đợt được khóa.',
    'Tôi đóng đợt phân bổ và kiểm tra mã đợt.',
  );
  assert.ok(e);
  assert.match(e.input, /đóng đợt phân bổ/);
  assert.match(e.expected, /Mã đợt được khóa/i);
});
test('A zero denominator must not imply a zero result', () => {
  const [e] = compile(
    'Chỉ xét các đơn đã thanh toán. Khi số đơn bằng 0, phần mềm không thực hiện phép chia.',
    'Trong tháng số đơn bằng 0, tôi đang kiểm tra tỷ lệ.',
  );
  assert.ok(e);
  assert.match(e.expected, /không thực hiện phép chia/);
  assert.doesNotMatch(e.expected, /kết quả bằng 0/);
});
const { client } = await connect();
test.after(async () => client.close());
for (const c of unseen())
  test('Previous independent request ' + c.id, async () => {
    const raw = await client.callTool({
      name: 'ask_universal_intelligence',
      arguments: { question: c.question, limit: 5, outputFormat: 'json' },
    });
    const p = JSON.parse(raw.content[0].text);
    const r = score(
      c,
      p,
      validateStructuredOutput(p).valid && JSON.stringify(p) === JSON.stringify(raw.structuredContent),
    );
    assert.equal(
      r.result,
      'PASS',
      JSON.stringify([r.actual, p.status, r.lost, p.missing_information, r.rows[0]?.input]),
    );
  });
test('The selected setting and polarity must agree with the documented effect', async () => {
  const { settingExperiment } = await import('../../dist/src/mcp/sequence-evidence.js');
  const off = settingExperiment('Tôi tắt tùy chọn “Bán lẻ” và thử tạo đơn bán lẻ tại quầy.');
  assert.ok(off);
  assert.match(off.review.profile.examples[0].expected, /không cho tạo đơn bán lẻ/i);
  assert.doesNotMatch(off.review.profile.examples[0].expected, /Cho phép sử dụng luồng/);
  for (const q of [
    'Tôi chưa tắt tùy chọn Bán lẻ.',
    'Bật rồi tắt tùy chọn Bán lẻ.',
    'Tôi tắt tùy chọn Bán lẻ trên mobile V99.',
    'Tôi không bật tùy chọn Bán lẻ.',
  ])
    assert.equal(settingExperiment(q), undefined);
});
test('An instruction ending in before checking is not a state transition', async () => {
  const { selectBranch } = await import('../../dist/src/mcp/process-branches.js');
  const got = selectBranch(
    ['Kiểm tra phiếu đã được ghi nhận trước khi đối chiếu.'],
    'Tôi muốn đối chiếu số tiền.',
  );
  assert.equal(got?.examples?.length ?? 0, 0);
});
test('Earlier prerequisites propagate to intermediate steps and explicit final effects only', () => {
  const text =
    'Điều kiện: tài khoản còn hiệu lực và hồ sơ đã duyệt. Mở phân công. Chọn người xử lý. Bấm lưu. Hệ thống ghi nhận người xử lý. Sau đó, thông báo được gửi cho trưởng nhóm.';
  const [e] = compile(text, 'Tôi mở phân công và chọn người xử lý. Tôi bấm lưu để rà thông báo.');
  assert.ok(e);
  assert.match(e.expected, /ghi nhận.*thông báo được gửi/i);
  assert.deepEqual(compile(text, 'Tài khoản không còn hiệu lực. Tôi mở phân công rồi bấm lưu.'), []);
  assert.deepEqual(compile(text, 'Hồ sơ chưa duyệt. Tôi mở phân công rồi bấm lưu.'), []);
});
test('A second step cannot be confirmed when the question explicitly skips the first', () => {
  const body =
    'Điều kiện: tệp đã kiểm tra. Mở danh sách chờ. Chọn người duyệt. Nhấn hoàn tất. Mã bàn giao được tạo mới.';
  assert.deepEqual(compile(body, 'Tôi bỏ qua bước chọn người duyệt rồi nhấn hoàn tất.'), []);
});
test('Ordered instructions support actors, sequencing markers and multiple actions in one sentence', () => {
  const body =
    'Điều kiện: lịch còn mở và trưởng nhóm đã ký. Trước hết, người dùng mở phiếu phân tuyến, sau đó chọn tổ phụ trách. Kế tiếp, nhân viên bấm phát hành phiếu. Mã tiếp nhận được tạo mới.';
  const [e] = compile(body, 'Tôi mở phiếu phân tuyến, chọn tổ phụ trách rồi bấm phát hành phiếu.');
  assert.ok(e);
  assert.deepEqual(e.sequence.slice(0, 3), [
    'Mở phiếu phân tuyến.',
    'Chọn tổ phụ trách.',
    'Bấm phát hành phiếu.',
  ]);
  assert.match(e.expected, /mã tiếp nhận được tạo/i);
});
test('An inverted procedure or isolated generic save cannot establish a sequence', () => {
  const body =
    'Điều kiện: hồ sơ còn hiệu lực. Mở danh sách hẹn. Chọn nhân sự. Bấm lưu. Lịch hẹn được ghi nhận.';
  for (const q of [
    'Tôi chọn nhân sự rồi mới mở danh sách hẹn và bấm lưu.',
    'Tôi chỉ bấm lưu trong màn hình khác.',
  ])
    assert.deepEqual(compile(body, q), [], q);
});
test('Button text containing an observation verb remains a step, never an outcome', () => {
  for (const entry of [
    'Điều kiện: kho còn mở và thủ kho đã ký. Mở sổ vật tư.',
    'Khi kho còn mở và thủ kho đã ký, mở sổ vật tư.',
    'Kho còn mở. Thủ kho đã ký. Mở sổ vật tư.',
  ]) {
    const body = entry + ' Chọn bộ phận. Nhấn ghi nhận đề nghị. Số phiếu được tạo mới.';
    const [e] = compile(
      body,
      'Kho còn mở, thủ kho đã ký. Tôi mở sổ vật tư, chọn bộ phận và nhấn ghi nhận đề nghị.',
    );
    assert.ok(e, entry);
    assert.match(e.given, /kho còn mở.*thủ kho đã ký/i);
    assert.match(e.action, /mở sổ vật tư.*chọn bộ phận.*nhấn ghi nhận đề nghị/i);
    assert.equal(e.expected, 'Số phiếu được tạo mới.');
  }
});
test('A question introducing an objective first is distinct from reversed execution', () => {
  const [e] = compile(
    source,
    'Tôi cần kiểm tra thao tác xác nhận điều phối. Tôi đã mở phiếu điều phối rồi chọn nhóm tiếp nhận.',
  );
  assert.ok(e);
  assert.match(e.action, /Mở phiếu.*Chọn nhóm.*Bấm xác nhận/i);
});
test('Do not accept a click or action as proof of its own success', () => {
  assert.deepEqual(
    compile(
      'Điều kiện: ca còn mở. Mở phân công. Chọn ca chiều. Nhấn cập nhật phân công.',
      'Tôi chọn ca chiều rồi nhấn cập nhật phân công.',
    ),
    [],
  );
});
