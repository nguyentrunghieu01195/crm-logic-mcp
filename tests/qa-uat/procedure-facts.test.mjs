import assert from 'node:assert/strict';
import { test } from 'node:test';
import { documentProcedure } from '../../dist/src/mcp/document-procedure.js';
import { connect } from '../../evaluation/client.mjs';
import { validation } from './validation.mjs';
import { score } from './score.mjs';
import { validateStructuredOutput } from '../../dist/src/mcp/structured-output.js';
const sample = (title, body, query) => documentProcedure('Dữ liệu thử', body, title, query).examples[0];
test('A process example separates inputs, observation, and rejection, in unrelated domains', () => {
  for (const [title, body, q, input, expected] of [
    [
      'Khi nào đồng bộ danh bạ hoàn tất?',
      'Bấm Đồng bộ; chỉ xác nhận thành công khi trạng thái hiển thị là Hoàn tất.',
      'Tôi bấm Đồng bộ danh bạ và cần kiểm tra trạng thái.',
      /Đồng bộ/,
      /trạng thái hiển thị là Hoàn tất/,
    ],
    [
      'Phiếu chuyển kho cần bao nhiêu người xác nhận?',
      'Biểu mẫu yêu cầu ít nhất ba người xác nhận trước khi gửi.',
      'Phiếu chuyển kho mới có hai người xác nhận.',
      /hai|2/,
      /ít nhất ba người/,
    ],
    [
      'Bảng xuất tồn kho có dữ liệu gì?',
      'Mẫu có sẵn ba cột mã kho, tên kho và số lượng.',
      'Tôi xuất tồn kho để rà các cột của mẫu.',
      /kho/,
      /mã kho, tên kho và số lượng/,
    ],
    [
      'Lọc báo cáo theo nhãn có mất bộ lọc ngày không?',
      'Đổi nhãn sẽ tải lại danh sách theo khoảng ngày hiện tại.',
      'Tôi đổi nhãn và giữ khoảng ngày trên báo cáo.',
      /ngày/,
      /theo khoảng ngày hiện tại/,
    ],
    [
      'Ai được xét thưởng trong kỳ?',
      'Bộ phận xét nhân viên còn hiệu lực có ngày vào làm trong kỳ và ở nhóm A hoặc B. Nhân viên có thể nhận thưởng.',
      'Nhân viên nhóm A có ngày vào làm trong kỳ, có thuộc diện xét thưởng?',
      /trong kỳ/,
      /xét nhân viên còn hiệu lực/,
    ],
  ]) {
    const e = sample(title, body, q);
    assert.ok(e, title);
    assert.match(e.input, input);
    assert.match(e.expected, expected);
    assert.ok(e.action.length > 10 && e.given.length > 10 && e.fail.length > 10 && e.expected !== e.fail);
    assert.doesNotMatch(e.expected, /chắc chắn nhận thưởng/);
  }
});
test('Do not promote unsupported instructions, predictions, contradictions or guesses to outcomes', () => {
  for (const s of [
    'Mẫu có thể có sẵn hai cột áp dụng cho từng gói.',
    'Hãy kiểm tra màn hình và gọi quản trị viên.',
    'Chưa xác minh. Mẫu có sẵn hai cột tên và mã.',
    'Nếu được duyệt có thể tạo chứng từ.',
    'Mẫu có sẵn hai cột mã và tên trừ khi có tùy chỉnh.',
    'Theo dự kiến, mẫu sẽ hiển thị hai cột mã và tên.',
  ]) {
    assert.equal(sample('Mẫu xuất kho có gì?', s, 'Tôi tải mẫu xuất kho và kiểm tra hai cột.'), undefined, s);
  }
});
const panel = validation().filter((r) => r.kind === 'workflow');
const { client } = await connect();
test.after(async () => client.close());
for (const c of panel)
  test('Prior independent process ' + c.id, async () => {
    const response = await client.callTool({
      name: 'ask_universal_intelligence',
      arguments: { question: c.question, limit: 5, outputFormat: 'json' },
    });
    const p = JSON.parse(response.content[0].text);
    const r = score(
      c,
      p,
      validateStructuredOutput(p).valid && JSON.stringify(p) === JSON.stringify(response.structuredContent),
    );
    assert.equal(
      r.result,
      'PASS',
      JSON.stringify([r.actual, p.status, r.lost, p.missing_information, r.rows[0]?.input]),
    );
  });

test('Select a single matching process branch in either clause order', () => {
  const title = 'Quản lý hồ sơ thử có những bước nào?';
  const text =
    'Sau khi duyệt hồ sơ, bản ghi được chuyển sang hàng chờ đối soát. Bản ghi quay về bước bổ sung khi từ chối hồ sơ.';
  const approved = sample(title, text, 'Tôi duyệt hồ sơ và cần kiểm tra hàng chờ đối soát.');
  const rejected = sample(title, text, 'Trưởng nhóm từ chối hồ sơ rồi kiểm tra bản ghi.');
  assert.match(approved.input, /duyệt hồ sơ/);
  assert.match(approved.expected, /hàng chờ đối soát/);
  assert.match(rejected.input, /từ chối hồ sơ/);
  assert.match(rejected.expected, /quay về bước bổ sung/);
  assert.doesNotMatch(rejected.expected, /đối soát/);
  for (const q of [
    'Kiểm tra hồ sơ.',
    'Duyệt hồ sơ hoặc từ chối hồ sơ.',
    'Tôi chưa duyệt hồ sơ và muốn xem hàng chờ.',
  ])
    assert.equal(sample(title, text, q), undefined, q);
});
test('Action and target must be grounded, including cases with conditional exceptions', () => {
  const title = 'Khi chuyển hồ sơ thì phân bổ như thế nào?';
  const q = 'Tôi chuyển hồ sơ từ kho miền Bắc về kho miền Trung.';
  for (const text of [
    'Khi chuyển hồ sơ, bản ghi có thể được đánh dấu chờ.',
    'Bản ghi được đánh dấu chờ khi chuyển hồ sơ trừ khi có ngoại lệ.',
    'Sau khi chuyển hồ sơ, bản ghi được đánh dấu chờ nếu có quyền.',
    'Nếu thiếu dữ liệu, người dùng nên bổ sung hồ sơ.',
  ])
    assert.equal(sample(title, text, q), undefined, text);
  const item = sample(title, 'Sau khi chuyển hồ sơ, nhãn xử lý được cập nhật theo kho đích.', q);
  assert.match(item.expected, /nhãn xử lý được cập nhật theo kho đích/);
});
test('Changing input changes the computed observation, never the documented rule', () => {
  const text =
    'Mỗi điểm bằng số mang sang cộng thu kỳ đó trừ chi kỳ đó. Ví dụ, đầu kỳ có 6 triệu, thu 5 triệu và chi 4 triệu thì giá trị cuối kỳ là 7 triệu.';
  const title = 'Đọc biểu đồ như thế nào?';
  const e = sample(title, text, 'Đầu kỳ có 9 triệu, thu 2 triệu và chi 3 triệu.');
  assert.match(e.expected, /8 triệu/);
  for (const q of [
    'Đầu kỳ có 9 triệu, chi 2 triệu và thu 3 triệu.',
    'Đầu kỳ có 9 nghìn, thu 2 triệu và chi 3 triệu.',
  ])
    assert.equal(sample(title, text, q), undefined);
});
test('Negating a single documented event does not activate it as a fallback', () => {
  assert.equal(
    sample(
      'Tệp được xử lý khi nào?',
      'Khi xác nhận giao hàng, hệ thống ghi nhận thời gian hoàn thành.',
      'Tôi chưa xác nhận giao hàng.',
    ),
    undefined,
  );
});
test('An amount written as multiple number words must not be parsed as its last digit', () => {
  const text =
    'Mỗi điểm bằng số mang sang cộng thu kỳ đó trừ chi kỳ đó. Ví dụ, đầu kỳ có 6 triệu, thu 5 triệu và chi 4 triệu thì giá trị cuối kỳ là 7 triệu.';
  assert.equal(
    sample('Xem số dư thế nào?', text, 'Đầu kỳ có mười chín triệu, thu 2 triệu và chi 3 triệu.'),
    undefined,
  );
});
