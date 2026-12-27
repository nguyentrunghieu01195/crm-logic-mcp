import { test } from 'node:test';
import assert from 'node:assert/strict';
import { connect } from '../../evaluation/client.mjs';
import { planRequest } from '../../dist/src/mcp/request-plan.js';
import { documentProcedure } from '../../dist/src/mcp/document-procedure.js';
import { validateStructuredOutput } from '../../dist/src/mcp/structured-output.js';
const { client, call } = await connect();
const ask = async (question, opts = {}) => JSON.parse(await call({ question, outputFormat: 'json', ...opts }));
test('UAT counts acceptance cases, not headings and handover', async () => {
  const p = await ask('Soạn 2 ca UAT cho quyền chỉnh sửa phòng ban.');
  assert.equal(p.requested_count, 2);
  assert.equal(p.deliverable.acceptance.length, 2);
  assert.equal(p.status, 'ANSWER_FOUND');
  assert.ok(validateStructuredOutput(p).valid);
  const q = await ask('Soạn 7 ca UAT cho quyền chỉnh sửa phòng ban.');
  assert.equal(q.status, 'PARTIAL_ANSWER');
  assert.equal(q.deliverable.acceptance.length, 2);
  assert.match(q.missing_information.join(' '), /2\/7/);
});
test('No implicit grant from one role, permission or validation', async () => {
  const p = await ask('Lập 4 ca kiểm thử cho quyền chỉnh sửa quỹ.');
  const a = p.deliverable.cases;
  assert.equal(a.length, 4);
  assert.ok(a.some((t) => t.type === 'positive'));
  assert.ok(a.some((t) => /không còn hiệu lực/.test(t.test_data.value)));
  assert.ok(a.some((t) => /không.*người tạo.*người quản lý/i.test(t.test_data.value)));
  assert.doesNotMatch(JSON.stringify(a), /lưu thành công|cho phép sửa quỹ/i);
});
test('The named field takes priority over unrelated fields and keeps the same source across roles', async () => {
  const q = 'Khi cập nhật quỹ, kiểm tra dữ liệu trường “Số dư đầu kỳ” thế nào?';
  const a = await ask(q, { response_format: 'test_cases', requested_count: 2 });
  const b = await ask(q, { response_format: 'uat_checklist', requested_count: 2 });
  assert.equal(a.deliverable.cases.length, 2);
  assert.equal(b.deliverable.acceptance.length, 2);
  assert.deepEqual(
    a.deliverable.cases.map((t) => t.expected_results[0]),
    b.deliverable.acceptance.map((t) => t.then),
  );
  for (const t of a.deliverable.cases) {
    assert.match(t.test_data.value, /Số dư đầu kỳ/);
    assert.match(t.expected_results[0], /phải là số/);
  }
  assert.ok(a.deliverable.cases.some((t) => t.type === 'positive'));
  assert.ok(a.deliverable.cases.some((t) => t.type === 'negative'));
});
test('Structured test requests in Vietnamese avoid dropping the actor or the condition', () => {
  for (const q of [
    'Viết giúp tôi 3 ca nghiệm thu khi mở hồ sơ.',
    'Cần ba tình huống UAT cho việc mở hồ sơ.',
    'Lập checklist UAT gồm 3 trường hợp khi mở hồ sơ.',
  ]) {
    const p = planRequest(q, {});
    assert.equal(p.audience, 'IMPLEMENTATION_CONSULTANT', q);
    assert.equal(p.constraints.requested, 3, q);
    assert.match(p.question, /mở hồ sơ/i);
  }
  assert.equal(
    planRequest('Thiết kế 2 kịch bản kiểm thử khi tài khoản thiếu quyền.', {}).audience,
    'QA_TESTER',
  );
});
test('Independent switches and explicit branches are not inverted into a grant', () => {
  const x = documentProcedure(
    'Đăng ký',
    'Trên màn cấu hình, Gửi bản sao và Lưu lịch sử là hai lựa chọn độc lập.',
  );
  assert.equal(x.examples.length, 2);
  assert.equal(new Set(x.examples.map((e) => e.input)).size, 2);
  for (const e of x.examples) {
    assert.match(e.expected, /không tự|độc lập/);
    assert.notEqual(e.expected, e.fail);
  }
  const y = documentProcedure(
    'Lưu phiếu',
    'Khi chọn mẫu, nếu dùng nguồn A thì lấy tên của nhóm A, nếu dùng nguồn B thì lấy tên của nhóm B.',
  );
  assert.equal(y.examples.length, 2);
  assert.match(y.examples[0].expected, /nhóm A/);
  assert.doesNotMatch(y.examples[0].expected, /nhóm B/);
  for (const s of [
    'Hai lựa chọn có thể độc lập.',
    'Chưa xác minh. Kênh A và Kênh B là hai lựa chọn độc lập.',
    'Nếu dùng X thì có thể lấy mã mới, nếu dùng Y thì cần kiểm tra.',
  ])
    assert.equal(documentProcedure('Thử', s).examples.length, 0);
});
test('Unsupported field or platform cannot silently inherit the nearest usable QA result', async () => {
  const p = await ask('Lập 2 ca kiểm thử kiểm tra dữ liệu trường “Mã sao Hỏa” khi cập nhật quỹ.');
  assert.notEqual(p.status, 'ANSWER_FOUND');
  assert.equal(p.deliverable?.cases?.length ?? 0, 0);
  const v = await ask('Soạn 2 ca UAT về quyền chỉnh sửa phòng ban trên phiên bản V99.');
  assert.notEqual(v.status, 'ANSWER_FOUND');
});
test('Necessary conditions, format limits and UI navigation produce scoped cases without a save claim', () => {
  for (const text of [
    'Tab Lịch nghỉ chỉ hiển thị khi tính năng Nghỉ phép được bật.',
    'Mẫu tải yêu cầu mã gồm chữ cái không dấu, chữ số, gạch dưới hoặc gạch ngang.',
    'Mở màn hình Thử nghiệm. Dùng Danh sách để xem bản ghi, dùng Cài đặt để xem quy tắc của kênh.',
    'Không áp dụng thao tác duyệt cho phiếu đã hủy hoặc đã khóa.',
  ]) {
    const result = documentProcedure('Phiếu thử', text);
    assert.equal(result.examples.length, 2, text);
    assert.equal(new Set(result.examples.map((e) => e.input)).size, 2);
    for (const e of result.examples) {
      assert.ok(e.fail && e.fail !== e.expected);
      assert.doesNotMatch(e.expected, /lưu thành công|chắc chắn hiển thị/);
    }
  }
  assert.equal(
    documentProcedure('Phiếu', 'Nút Sửa chỉ hiển thị khi được bật và tài khoản có quyền.').examples.length,
    0,
  );
});
test('A renamed action with a mentioned domain still resolves to a single real rule', async () => {
  const q = await ask('Phòng ban & Sơ đồ tổ chức. Soạn hai ca UAT về phân quyền khi cập nhật phòng ban.');
  assert.equal(q.deliverable?.acceptance?.length, 2);
  assert.ok(
    q.deliverable.acceptance.every(
      (e) => e.evidence_id.startsWith('quyen-') && /Quản lý phòng ban/i.test(e.then),
    ),
  );
});
test('No silent fallback to a documentation comparison for an expressly requested experiment', async () => {
  const p = await ask('Quyền chỉnh sửa phòng ban', { response_format: 'uat_checklist', requested_count: 1 });
  const d = p.deliverable;
  assert.equal(d.acceptance.length, 1);
  const invalid = structuredClone(p);
  invalid.deliverable.acceptance[0].then = 'Đã tự động thanh toán thành công.';
  assert.equal(validateStructuredOutput(invalid).valid, false);
});
test('Formula tests use independent sample arithmetic and never invent division by zero behavior', async () => {
  const { formulaExperiments } = await import('../../dist/src/mcp/formula-experiments.js');
  for (const [formula, op] of [
    ['Điểm = Phần đầu + Phần sau.', (a, b) => a + b],
    ['Tỷ lệ = Số đạt ÷ Số được xét × 100%.', (a, b) => (a / b) * 100],
    ['Thành tiền = Số lượng × Đơn giá.', (a, b) => a * b],
  ]) {
    const items = formulaExperiments(formula);
    assert.equal(items.length, 2);
    for (const e of items) {
      const [a, b] = [...e.input.matchAll(/= (\d+)/g)].map((x) => Number(x[1]));
      assert.ok(b > 0);
      assert.ok(e.expected.includes('= ' + op(a, b)), e.expected);
    }
  }
  for (const formula of [
    'Lương = nếu đủ ngày thì A + B.',
    'Giá = max(0, A − B).',
    'Điểm = A / B + C.',
    'Tổng = A + B khi còn hiệu lực.',
  ])
    assert.deepEqual(formulaExperiments(formula), []);
});
test('A changed state and a different right must not be reduced to a permission lookup', async () => {
  const { experimentCatalog } = await import('../../dist/src/mcp/fact-catalog.js');
  for (const q of [
    'Đã có quyền sửa, xóa quỹ được chưa?',
    'Có quyền thêm, tôi được xóa phòng ban không?',
    'Muốn xóa dự án khi đã khóa và có quyền sửa có được không?',
  ])
    assert.equal(experimentCatalog(q), undefined);
});
test('Incomplete field coverage is visible and two requested fields share the budget', async () => {
  const askFields = async (s) =>
    ask('Kiểm tra dữ liệu khi cập nhật quỹ cho trường “Mã quỹ” và trường “' + s + '”.', {
      response_format: 'uat_checklist',
      requested_count: 2,
    });
  const a = await askFields('Số dư đầu kỳ');
  assert.equal(a.status, 'ANSWER_FOUND');
  assert.ok(a.deliverable.acceptance.some((t) => t.input.includes('Số dư đầu kỳ')));
  const b = await askFields('Khu vực lạ');
  assert.equal(b.status, 'PARTIAL_ANSWER');
  assert.match(b.missing_information.join(' '), /Khu vực lạ/);
  assert.ok(b.deliverable.acceptance.every((t) => !t.input.includes('Khu vực lạ')));
});
test('Format-only requests still require an observable result', () => {
  for (const [format, objective] of [
    ['uat_checklist', 'IMPLEMENTATION_CONSULTANT'],
    ['test_cases', 'QA_TESTER'],
  ]) {
    assert.equal(
      planRequest('Cho tôi biết về hồ sơ.', { response_format: format }).constraints.objective,
      objective,
    );
  }
});
test('Lookup distinguishes opening a record from changing it and rejects competing operations', async () => {
  const { accessOperation } = await import('../../dist/src/mcp/fact-catalog.js');
  const candidates = [
    { type: 'qa_bank', summaryVi: 'Để mở đơn mẫu, kiểm tra quyền “Truy cập (Đơn mẫu)”.' },
    { type: 'qa_bank', summaryVi: 'Để xóa đơn mẫu, kiểm tra quyền “Xóa (Đơn mẫu)”.' },
  ];
  assert.equal(accessOperation('Muốn vào xem đơn mẫu, kiểm tra quyền nào?', candidates), candidates[0]);
  assert.equal(
    accessOperation('Muốn vào xem đơn mẫu rồi xóa đơn mẫu, kiểm tra quyền nào?', candidates),
    undefined,
  );
  assert.equal(accessOperation('Thiếu quyền gì trên đơn mẫu?', candidates), undefined);
});
test('Field formatting is distinct from a state and an object name is not a requested field', async () => {
  const q = await ask('Nghiệm thu định dạng trường “Tên quỹ” khi cập nhật quỹ.', {
    requested_count: 2,
    response_format: 'uat_checklist',
  });
  assert.equal(q.deliverable?.acceptance?.length, 2);
  const p = await ask('Muốn tạo mới học vấn cấp, cần kiểm tra ràng buộc dữ liệu nào?', {
    audience: 'QA_TESTER',
  });
  assert.ok(p.deliverable.cases.some((c) => c.test_data.value.includes('Mô tả')));
  const x = await ask('Soạn 2 ca UAT cho quyền chỉnh sửa kho trong Kho hàng & Xuất nhập tồn.');
  assert.equal(x.deliverable?.acceptance?.length, 2);
});
test('Alternative roles retain the mandatory state in the preconditions', async () => {
  const p = await ask('Muốn cập nhật ngày dự kiến hoàn thành, cần kiểm tra quyền nào?', {
    audience: 'QA_TESTER',
  });
  assert.ok(p.deliverable.cases.some((c) => c.preconditions.some((s) => s.includes('dự án chứa công việc'))));
});
test('Named fields outrank a general article and cannot refer to a different action or platform', async () => {
  const { namedFieldEvidence } = await import('../../dist/src/mcp/fact-catalog.js');
  const q = 'Thử trường “quỹ mô tả” lúc cập nhật quỹ';
  assert.equal(namedFieldEvidence(q)?.review?.scope, 'quỹ');
  for (const tail of [
    ' trên mobile',
    ' sau khi xóa quỹ',
    ' hoặc khôi phục quỹ',
    ' của người khác',
    ' qua API',
    ' khi đã khóa',
    ' trên phiên bản V88',
  ]) {
    assert.equal(namedFieldEvidence(q + tail), undefined, tail);
  }
  for (const text of [
    'Cần hai ca kiểm thử khi ' + q,
    'Cần hai ca kiểm thử về trường “nhật ký loại” khi tạo mới nhân sự nhạy cảm dữ liệu nhật ký.',
  ]) {
    const p = await ask(text);
    assert.equal(p.evidence[0]?.source_type, 'business_rule');
    assert.equal(p.deliverable?.cases?.length, 2);
  }
});
test('A short verb needs a unique module, alternative access paths remain alternatives', async () => {
  const scope = 'Bảo mật thông tin khách hàng và dữ liệu nhạy cảm';
  for (const action of ['Xem', 'Chỉnh sửa']) {
    const p = await ask('Soạn 3 ca UAT về quyền ' + action + ' trong phân hệ ' + scope + '.');
    assert.equal(p.evidence[0]?.source_type, 'permission_rule');
    const items = p.deliverable.acceptance;
    assert.ok(items.some((t) => /không đáp ứng bất kỳ/.test(t.input)));
    assert.ok(items.some((t) => /phụ trách/.test(t.input) && /Đạt riêng/.test(t.then)));
    assert.ok(!items.some((t) => /thiếu quyền.*nhạy cảm/i.test(t.input)));
  }
  const q = await ask('Lập 2 ca kiểm thử về quyền Xem.');
  assert.notEqual(q.status, 'ANSWER_FOUND');
});
test('Presentation-only suffixes do not obscure the business question or drop new conditions', () => {
  for (const tail of [
    'Soạn 2 ca UAT để người dùng đối chiếu.',
    'Viết 1 ca kiểm thử, kèm dữ liệu và kết quả mong đợi.',
    'Lập hai ca nghiệm thu.',
  ]) {
    const p = planRequest('Nhân viên bấm lưu phiếu. ' + tail, {});
    assert.equal(p.question, 'Nhân viên bấm lưu phiếu.');
  }
  for (const tail of [
    'Viết 1 ca kiểm thử khi phiếu đã duyệt.',
    'Soạn 2 ca UAT cho thao tác sửa trên mobile.',
  ]) {
    assert.match(planRequest('Nhân viên bấm lưu phiếu. ' + tail, {}).question, /đã duyệt|mobile/);
  }
});
test('An explicit forbidden action is observable, but no reverse grant is inferred', () => {
  const a = documentProcedure('Hóa đơn', 'Hóa đơn đã phát hành không cho xóa trực tiếp.');
  assert.equal(a.examples.length, 1);
  assert.match(a.examples[0].input, /đã phát hành/);
  assert.match(a.examples[0].action, /xóa trực tiếp/);
  for (const text of [
    'Chưa rõ. Hóa đơn đã phát hành không cho xóa trực tiếp.',
    'Hóa đơn có thể không cho xóa trực tiếp.',
    'Hóa đơn đã phát hành không cho xóa trừ khi có quyền.',
  ])
    assert.equal(documentProcedure('Kiểm tra', text).examples.length, 0);
});
test('A narrative around a named access operation resolves to two comparable accounts', async () => {
  const a = await ask(
    'Tôi chuẩn bị chia nhóm người sử dụng, cần kiểm tra quyền khi mở trang đích với hai tài khoản thử. Soạn 2 ca UAT.',
  );
  assert.equal(a.deliverable?.acceptance?.length, 2);
  for (const t of a.deliverable.acceptance) assert.match(t.then, /Truy cập \(trang đích\)/);
});
test.after(async () => client.close());
