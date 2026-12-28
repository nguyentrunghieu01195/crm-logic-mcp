import { test } from 'node:test';
import assert from 'node:assert/strict';
import { workflowObservation } from '../../dist/src/mcp/workflow-observations.js';

test('Match the documented condition and the operation in one source', () => {
  for (const [query, input, expected] of [
    ['Xóa trực tiếp kỳ thanh toán của hợp đồng đã trả tiền', /kỳ.*thanh toán/i, /không cho xóa trực tiếp/i],
    ['Gắn đơn mua đã hủy vào yêu cầu chi phí đúng nhà cung cấp', /đơn.*đã hủy/i, /chặn đơn đã hủy/i],
    [
      'Hợp đồng bị từ chối ở bước duyệt thứ hai, kiểm tra bước tiếp theo',
      /từ chối/i,
      /không chọn bước duyệt tiếp theo/i,
    ],
    [
      'Xem biểu đồ doanh thu mã hàng theo tỉnh khi tỉnh khách để trống',
      /tỉnh.*để trống/i,
      /nhóm Không xác định/i,
    ],
    ['Kéo thẻ ticket trong cùng một cột Kanban hỗ trợ', /cùng một trạng thái/i, /dừng thao tác/i],
    ['Trên Kanban, thả ticket hỗ trợ về cột cũ', /cùng một trạng thái/i, /dừng thao tác/i],
    ['Đóng biểu mẫu chọn người xem mối quan hệ khi chưa cập nhật', /chưa lưu/i, /bỏ thay đổi chưa lưu/i],
    ['Lọc tài liệu theo hai khoảng dung lượng có cả tệp và thư mục', /hai khoảng/i, /ít nhất một trong hai/i],
  ]) {
    const hit = workflowObservation(query);
    const example = hit?.review?.profile?.examples[0];
    assert.ok(example, query);
    assert.match(example.input, input);
    assert.match(example.expected, expected);
    assert.match(hit.summaryVi, expected);
    assert.equal(hit.review.verified, false);
    assert.ok(example.fail && example.fail !== example.expected);
  }
});

test('Do not substitute a nearby operation, contradictory state, or another channel', () => {
  for (const query of [
    'Xóa hợp đồng đã thanh toán một kỳ thanh toán',
    'Bước duyệt báo giá bị từ chối, có chuyển tiếp không?',
    'Kéo thẻ công việc về cùng một cột Kanban',
    'Gắn đơn mua đã hủy vào phiếu nhập kho',
    'Đóng biểu mẫu chưa cập nhật hồ sơ nhân viên',
    'Khi để trống mã khách, biểu đồ doanh thu mã hàng theo tỉnh ra sao?',
    'Bước duyệt thứ hai chưa bị từ chối, hợp đồng chuyển tiếp thế nào?',
    'Lọc tệp theo hai khoảng thời gian và thư mục tại màn hình tài liệu',
    'Đối chiếu kỳ thanh toán trên hợp đồng',
    'Xóa kỳ thanh toán chưa trả tiền',
    'Kéo ticket sang cột khác trong Kanban hỗ trợ',
    'Đã cập nhật rồi đóng biểu mẫu chọn người xem mối quan hệ',
    'Từ chối ở bước duyệt thứ hai, kiểm tra bước tiếp theo',
    'Gắn đơn mua chưa hủy vào yêu cầu chi phí đúng nhà cung cấp',
    'Kéo ticket trong cùng một cột Kanban hỗ trợ rồi xóa ticket',
    'Xóa kỳ thanh toán hợp đồng đã trả tiền qua API',
    'Gắn đơn mua đã hủy vào yêu cầu chi phí rồi khôi phục đơn',
    'Lọc tài liệu theo hai khoảng dung lượng hoặc xóa thư mục',
  ])
    assert.equal(workflowObservation(query), undefined, query);
});
