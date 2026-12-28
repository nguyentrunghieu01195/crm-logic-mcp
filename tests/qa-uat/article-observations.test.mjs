import { test } from 'node:test';
import assert from 'node:assert/strict';
import { documentCheck } from '../../dist/src/mcp/document-checks.js';

test('An exclusive role test keeps the additional checks and rejects a mixed role', () => {
  const check = (q) =>
    documentCheck(
      'Người quan sát nhưng không phải người gửi hay người nhận có đổi trực tiếp độ ưu tiên được không?',
      'Không. Thao tác sửa độ ưu tiên trực tiếp dành cho người gửi hoặc nhận, và cần qua kiểm tra trạng thái.',
      q,
    );
  const row = check('Tôi chỉ là người quan sát và thử sửa trực tiếp độ ưu tiên.');
  assert.equal(row?.type, 'negative');
  assert.match(row.expected, /người gửi hoặc nhận.*trạng thái/);
  assert.equal(check('Tôi là người quan sát và người gửi, thử sửa trực tiếp độ ưu tiên.'), undefined);
});

test('The creator test requires a different manager and an explicit insufficiency statement', () => {
  const question = 'Duyệt kế hoạch yêu cầu là người tạo hay người quản lý?';
  const answer =
    'Người quản lý kế hoạch được xét để duyệt, và kế hoạch phải ở trạng thái chưa duyệt. Chỉ tạo kế hoạch không đủ.';
  const q = 'Tôi tạo kế hoạch do người khác quản lý, muốn tự duyệt kế hoạch.';
  const row = documentCheck(question, answer, q);
  assert.match(row?.input ?? '', /người tạo/);
  assert.match(row.expected, /không đủ/);
  assert.equal(documentCheck(question, answer, q.replace('người khác', 'tôi')), undefined);
  assert.equal(documentCheck(question, answer.split(' Chỉ')[0], q), undefined);
});

test('Repeated lookup keys test the documented result, never a write or a rejected duplicate', () => {
  const title = 'Cách cấu hình trạm đối chiếu?';
  const text =
    'Khi đã cấu hình cặp mã vùng và mã trạm, hệ thống dùng cặp đó để trả các tuyến giao hàng tương ứng, bỏ kết quả trùng.';
  const q = 'Cấu hình trạm đối chiếu với hai cặp mã vùng và mã trạm trùng nhau rồi tra tuyến giao hàng.';
  assert.match(documentCheck(title, text, q)?.expected ?? '', /bỏ kết quả trùng/);
  assert.equal(documentCheck(title, text, q.replace('trùng nhau', 'khác nhau')), undefined);
  assert.equal(documentCheck(title, text.replace('bỏ', 'có thể bỏ'), q), undefined);
});

test('Dependent selection requires the same filter and the same document kind', () => {
  const title = 'Trong bộ lọc phiếu cấp, ô Người nhận bị khóa khi chưa chọn trạm, phải làm gì?';
  const text =
    'Chọn trạm trước. Danh sách người nhận được tải riêng theo trạm và loại phiếu cấp hoặc thu đang xem.';
  const q = 'Đổi từ trạm A sang trạm B trên bộ lọc phiếu cấp. Đối chiếu danh sách người nhận.';
  assert.match(documentCheck(title, text, q)?.expected ?? '', /theo trạm và loại phiếu cấp/);
  assert.equal(documentCheck(title, text, q.replace('phiếu cấp', 'phiếu sửa')), undefined);
  assert.equal(
    documentCheck(title, text, q.replace('Đổi từ trạm A sang trạm B', 'Chưa chọn trạm')),
    undefined,
  );
});

test('One matching field is insufficient to claim the contents of a different tab', () => {
  const title = 'Cột nào hiển thị trong nhật ký giao nhận?';
  const text = 'Tab Giao nhận hiển thị tên người giao, mã kiện và giờ nhận.';
  const q = 'Mở tab Giao nhận xem tên người giao và mã kiện.';
  assert.match(documentCheck(title, text, q)?.expected ?? '', /mã kiện và giờ nhận/);
  assert.equal(documentCheck(title, text, q.replace('Giao nhận', 'Lịch trực')), undefined);
});

test('Vote and view-only paraphrases preserve the source check and do not reverse conditions', async () => {
  const { articleEvidence } = await import('../../dist/src/mcp/article-evidence.js');
  const vote = 'Viết ca kiểm thử chỉnh lại bài khảo sát đã nhận phiếu bầu.';
  const read = 'Người nhập chỉ có quyền xem đơn bán, kiểm tra bước chạy nhập tệp thanh toán đơn bán.';
  const example = (q) => articleEvidence(q)?.review?.profile?.examples?.[0];
  assert.match(example(vote)?.expected ?? '', /chặn/);
  assert.match(example(read)?.expected ?? '', /quyền lập khoản thanh toán/);
  assert.equal(example(vote.replace('đã nhận', 'chưa nhận')), undefined);
  assert.equal(example(read.replace('chỉ có quyền xem', 'có đủ quyền sửa')), undefined);
});

test('Do not substitute another operation or opposite state when expanding aliases', async () => {
  const { articleEvidence } = await import('../../dist/src/mcp/article-evidence.js');
  for (const q of [
    'Chỉnh lại bài khảo sát đã nhận phiếu bầu và xóa bài.',
    'Chỉnh lại bài đăng khảo sát chưa ghi nhận phiếu bầu.',
    'Tôi không chỉ có quyền xem đơn bán, khi chạy nhập tệp thanh toán đơn bán cần kiểm tra gì?',
    'Chỉ có quyền xem đơn bán. Chạy nhập tệp thanh toán đơn mua.',
    'Nhân viên chỉ có quyền xem đơn bán, chưa chạy nhập tệp thanh toán đơn bán.',
  ])
    assert.equal(articleEvidence(q), undefined, q);
});
