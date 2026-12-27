import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as procedure from '../../dist/src/mcp/document-procedure.js';
import { connect } from '../../evaluation/client.mjs';
import { independent } from './independent.mjs';
import { score } from './score.mjs';
import { validateStructuredOutput } from '../../dist/src/mcp/structured-output.js';
const compile = (title, text) => procedure.documentProcedure('Phiếu thử', text, title).examples;
test('Derive observable workflow results from one document, preserving actors and scope', () => {
  for (const [title, text, condition, result] of [
    [
      'Chuyển hạng mục sang nhóm khác thì tổng nào thay đổi?',
      'Hệ thống tính lại tổng điểm của nhóm nguồn và nhóm đích.',
      /hạng mục/,
      /của nhóm nguồn và nhóm đích/,
    ],
    [
      'Đổi thời điểm xuất tệp có đổi mẫu in không?',
      'Đổi thời điểm xuất tệp không đồng nghĩa đổi mẫu in.',
      /thời điểm xuất/,
      /không đồng nghĩa đổi mẫu in/,
    ],
    [
      'Ai nhận cảnh báo vượt ngân sách?',
      'Khi số chi vượt ngân sách, hệ thống ưu tiên báo chủ quỹ; không có chủ quỹ thì xét trưởng nhóm.',
      /vượt ngân sách/,
      /ưu tiên báo chủ quỹ/,
    ],
    [
      'Tìm lại chứng từ từ đâu?',
      'Vào Tra cứu, nhập mã chứng từ. Với phiếu đã duyệt, trang tra cứu hiển thị số phiếu.',
      /đã duyệt/,
      /hiển thị số phiếu/,
    ],
    [
      'Bấm In lại thẻ có làm thay đổi trạng thái không?',
      'In lại ghi nhận lần in mới. Trạng thái ở bước Mới không tự chuyển sang Đã giao.',
      /In lại/i,
      /không tự chuyển sang Đã giao/,
    ],
    [
      'Tạo hồ sơ bị lỗi thiếu dữ liệu?',
      'Biểu mẫu cần mã số, tên và địa chỉ; khi cả ba đều thiếu, hệ thống báo lỗi dữ liệu.',
      /mã số.*địa chỉ/,
      /báo lỗi dữ liệu/,
    ],
  ]) {
    const a = compile(title, text);
    assert.ok(a.length, title);
    assert.match(a[0].input, condition);
    assert.match(a[0].expected, result);
    assert.ok(a[0].fail && a[0].fail !== a[0].expected && a[0].given !== a[0].expected);
  }
});
test('Do not convert guesses, unresolved references, ambiguous alternatives or question premises into outcomes', () => {
  for (const s of [
    'Có thể hệ thống tính lại tổng điểm của hai nhóm.',
    'Nếu được duyệt, hệ thống có thể hiển thị tổng.',
    'Khi cả ba đều thiếu, hệ thống báo lỗi.',
    'Với hồ sơ còn hiệu lực, trang tra cứu hiển thị số phiếu trừ khi bị khóa.',
    'Chưa xác minh. Hệ thống tính lại số điểm.',
    'Đổi tên có đồng nghĩa đổi mã không?',
    'Không đủ căn cứ để kết luận trạng thái sẽ chuyển.',
    'Khi phiếu mở, hệ thống ưu tiên báo người lập hoặc người duyệt.',
  ])
    assert.deepEqual(compile('Đổi dữ liệu thì hệ thống có duyệt không?', s), [], s);
});
const { client } = await connect();
const original = independent();
for (const c of original) {
  test('Former independent question ' + c.id, async () => {
    const response = await client.callTool({
      name: 'ask_universal_intelligence',
      arguments: { question: c.question, limit: 5, outputFormat: 'json' },
    });
    const p = JSON.parse(response.content[0].text);
    const out = score(
      c,
      p,
      validateStructuredOutput(p).valid && JSON.stringify(p) === JSON.stringify(response.structuredContent),
    );
    assert.equal(
      out.result,
      'PASS',
      JSON.stringify({
        id: c.id,
        source: out.actual,
        status: p.status,
        lost: out.lost,
        missing: p.missing_information,
      }),
    );
  });
}

test('Rank the action and subject together without borrowing a condition from another source', async () => {
  const { focusedProcedure } = await import('../../dist/src/mcp/workflow-ranking.js');
  const { bank } = await import('../universal-eval/fixtures.mjs');
  const item = original.find((c) => c.kind === 'workflow' && /chuyển một việc con/.test(c.stem));
  const doc = bank.get(item.source);
  const candidates = [
    {
      type: 'qa_bank',
      titleVi: doc.questionVi,
      summaryVi: doc.answerVi,
      referenceId: item.source,
      score: 140,
      relatedOnly: true,
    },
  ];
  assert.equal(focusedProcedure(item.stem, candidates)?.referenceId, item.source);
  for (const tail of [
    ' trên mobile',
    ' trên phiên bản V99',
    ' rồi xóa tất cả các nhóm',
    ' hoặc xóa hạng mục',
    ' qua API',
  ]) {
    assert.equal(focusedProcedure(item.stem + tail, candidates), undefined);
  }
});
test('Preserve the explicit module when a broad permission article also matches', async () => {
  const q =
    'Thiết kế 2 kịch bản kiểm thử cho hai tài khoản cùng phạm vi dữ liệu, kiểm tra quyền khi xem tất cả lịch đi tuyến ở Lịch đi tuyến & Check-in điểm bán.';
  const r = await client.callTool({
    name: 'ask_universal_intelligence',
    arguments: { question: q, outputFormat: 'json' },
  });
  assert.equal(r.structuredContent.evidence[0].source_type, 'permission_rule');
});
test('Only explicit priority and fallback routes can generate two notification tests', () => {
  const title = 'Cảnh báo sắp đến hạn được gửi cho ai?';
  const text =
    'Khi chạm ngưỡng cảnh báo, hệ thống ưu tiên báo quản lý nhóm; không có quản lý nhóm thì xét người tạo.';
  const a = compile(title, text);
  assert.equal(a.length, 2);
  assert.match(a[0].expected, /ưu tiên báo quản lý nhóm/);
  assert.match(a[1].input, /không có quản lý nhóm/);
  assert.match(a[1].expected, /xét người tạo/);
  assert.doesNotMatch(a[1].expected, /chắc chắn|đã gửi|gửi thành công/);
  for (const s of [
    'Với phiếu đã duyệt, chọn lệnh in trên thanh công cụ.',
    'Khi không có, hệ thống hiển thị mẫu mặc định.',
    'Khi thiếu mã, hệ thống có thể báo trùng mã.',
    'Khi đã xóa, hệ thống tự tạo lại mã nếu được phép.',
  ])
    assert.equal(compile(title, s).length, 0, s);
});
test('An explicit second operation or contradictory condition stays unconfirmed', async () => {
  const { workflowObservation } = await import('../../dist/src/mcp/workflow-observation.js');
  for (const query of ['Hồ sơ bị khóa, tôi muốn hủy.', 'Khi chưa duyệt, có được chuyển bước không?']) {
    assert.equal(
      workflowObservation(
        'Hồ sơ hiện ở đâu?',
        'Với hồ sơ đã duyệt, trang tra cứu hiển thị bước tiếp theo.',
        query,
      ),
      undefined,
    );
  }
});

test.after(async () => client.close());
test('Visible and passive effects preserve their object and can be checked with a control record', () => {
  for (const [title, text, target] of [
    [
      'Trong báo cáo, dòng không có mã vùng vào nhóm nào?',
      'Dòng có mã vùng để trống được cộng vào nhóm Chưa phân loại của báo cáo.',
      /cộng vào nhóm Chưa phân loại/,
    ],
    [
      'Mở chi tiết báo giá thấy gì?',
      'Khung chi tiết hiển thị tên bên mua và mã đối tác.',
      /tên bên mua và mã đối tác/,
    ],
    [
      'Bấm đặt lại thì dữ liệu nào thay đổi?',
      'Đặt lại xóa các bộ lọc đang chọn và giữ lại tên người xem.',
      /xóa các bộ lọc/,
    ],
    [
      'Bộ lọc hồ sơ có kết hợp hai nhãn không?',
      'Khi chọn hai nhãn, kết quả là hồ sơ thuộc ít nhất một trong hai nhãn; bỏ chọn để xem lại toàn bộ.',
      /ít nhất một/,
    ],
  ]) {
    const xs = compile(title, text);
    assert.ok(xs.length, title);
    assert.match(xs[0].expected, target);
    assert.ok(xs[0].input && xs[0].fail !== xs[0].expected);
  }
  for (const text of [
    'Khung chi tiết có thể hiển thị tên bên mua.',
    'Khung chi tiết hiển thị tên bên mua nếu có quyền.',
    'Khung chi tiết không phải lúc nào cũng hiển thị tên bên mua.',
    'Khi chọn hai nhãn, kết quả là hồ sơ thuộc ít nhất một trong hai nhãn trừ khi bị ẩn.',
  ])
    assert.equal(compile('Trên khung có gì?', text).length, 0, text);
});
test('Do not use the first branch of a compound sentence as setup for the other', () => {
  const [t] = compile(
    'Bấm kiểm tra biểu mẫu có chuyển bước không?',
    'Trong màn tạo mẫu, nếu có lỗi thì dừng; nếu hợp lệ, màn hình tự chuyển bước và ghi nhận dữ liệu.',
  );
  if (t) assert.doesNotMatch(t.input, /có lỗi thì dừng/);
});

test('An ongoing test is distinct from a record in an ongoing state', async () => {
  const { namedFieldEvidence } = await import('../../dist/src/mcp/fact-catalog.js');
  const { matrix } = await import('./panel.mjs');
  const f = matrix().find((r) => r.kind === 'field');
  for (const actor of ['Tôi đang kiểm thử', 'Chuyên viên đang thử', 'Người dùng đang kiểm tra']) {
    const text = actor + ' ' + f.action + ' tại ' + f.module + ' với trường “' + f.field + '”';
    assert.equal(namedFieldEvidence(text)?.referenceId, f.source);
    for (const condition of [
      'đang chờ phê duyệt',
      'đang xử lý',
      'đã khóa',
      'chưa được duyệt',
      'ngoài phạm vi',
    ]) {
      assert.equal(namedFieldEvidence(text + ' trên bản ghi ' + condition), undefined);
    }
  }
});
test('Use actual source fields for prefills and distinguish a required permission from successful submission', () => {
  const [entry] = compile(
    'Mở biểu mẫu mới lấy thông tin nào?',
    'Biểu mẫu lấy họ tên, địa chỉ và mã nhóm từ hồ sơ khách hàng.',
  );
  assert.match(entry.input, /họ tên.*địa chỉ/);
  assert.match(entry.expected, /từ hồ sơ khách hàng/);
  const [check] = compile(
    'Khi nhập dữ liệu cần quyền nào?',
    'Khi nhập tệp, hệ thống vẫn kiểm tra người nhập có quyền tạo hồ sơ. Quyền xem không thay quyền này.',
  );
  assert.match(check.input, /thiếu quyền tạo hồ sơ/);
  assert.match(check.expected, /kiểm tra.*quyền tạo hồ sơ/);
  assert.doesNotMatch(check.expected, /lưu thành công|nhập thành công/);
  for (const s of [
    'Biểu mẫu lấy số đơn từ hợp đồng nếu còn hiệu lực.',
    'Khi nhập tệp, hệ thống vẫn kiểm tra người nhập có quyền tạo hồ sơ hoặc chỉnh sửa hồ sơ.',
    'Biểu mẫu có thể lấy tên từ đối tác.',
  ])
    assert.equal(compile('Mở biểu mẫu lấy gì?', s).length, 0);
});

test('Separate a missing member of a collection and a pending transition from outright failure', () => {
  const [bad] = compile(
    'Nhập đồng thời nhiều nhãn thế nào?',
    'Bước kiểm tra đối chiếu nhiều giá trị trong một ô và báo phần tử không tồn tại.',
  );
  assert.match(bad.input, /hợp lệ.*không tồn tại/);
  assert.match(bad.expected, /báo phần tử không tồn tại/);
  const [pending] = compile(
    'Bật quy trình duyệt thay đổi ngân sách thế nào?',
    'Khi bật duyệt dự toán, phiếu phải qua hai bước phê duyệt; ngân sách chỉ thay đổi khi phiếu hoàn tất duyệt.',
  );
  assert.match(pending.input, /chờ.*duyệt/);
  assert.match(pending.expected, /ngân sách chỉ thay đổi khi phiếu hoàn tất duyệt/);
  assert.doesNotMatch(pending.expected, /tự động.*duyệt/);
  for (const s of [
    'Khi bật duyệt, phiếu phải chờ; số dư có thể chỉ thay đổi khi phiếu hoàn tất duyệt.',
    'Khi bật duyệt, phiếu phải chờ; số dư chỉ thay đổi khi phiếu hoàn tất duyệt trừ khi có điều chỉnh.',
  ])
    assert.equal(compile('Bật duyệt có thay đổi số dư không?', s).length, 0);
});
