import { test } from 'node:test';
import assert from 'node:assert/strict';
import { connect } from '../../evaluation/client.mjs';
import { validateStructuredOutput } from '../../dist/src/mcp/structured-output.js';
import { planRequest } from '../../dist/src/mcp/request-plan.js';
import { validationExamples } from '../../dist/src/mcp/outcomes.js';

test('A delivery instruction is removable, but the business action and state survive', () => {
  const q = 'Phiếu đã xuất kho có thể hủy không?';
  assert.equal(
    planRequest(q + ' Phân tích tác động nếu thay đổi quy tắc, nêu rủi ro và tiêu chí nghiệm thu.', {})
      .question,
    q,
  );
  assert.match(planRequest(q + ' Nếu đã trả hàng thì sao?', {}).question, /trả hàng/);
  assert.notEqual(planRequest('Tôi cần cấu hình gửi email theo chiến dịch.', {}).audience, 'CUSTOMER_SUPPORT');
});
test('Both numeric limits are tested without making claims about saving a record', () => {
  const examples = validationExamples('Hàng', 'Cập nhật', [
    'Số lượng: phải là số nguyên, tối thiểu 2, tối đa 6',
  ]);
  assert.deepEqual(
    examples.filter((x) => x.type === 'boundary').map((x) => x.input),
    [1, 2, 3, 5, 6, 7].map((n) => 'Số lượng = ' + n),
  );
  assert.match(examples[0].expected, /Không thỏa/);
  assert.match(examples[1].expected, /Thỏa ràng buộc/);
});
test('Allow, block, evidence, failure and requested counts stay separate', async () => {
  const { client, call } = await connect();
  try {
    const p = JSON.parse(
      await call({ query: 'UAT hủy đơn bán đã xuất kho một phần.', response_format: 'json' }),
    );
    assert.equal(p.status, 'ANSWER_FOUND');
    for (const mutate of [
      (o) => (o.condition_details[0].evidence_ids = ['invented']),
      (o) => (o.condition_details[0].type = 'ALLOW'),
      (o) => (o.condition_availability.required_conditions = 'UNKNOWN'),
      (o) => (o.deliverable.acceptance[0].then = o.deliverable.acceptance[0].given),
      (o) => o.allow_conditions.push(o.blocking_conditions[0]),
      (o) => o.subgoals.push({ label: 'Missing', status: 'MISSING_EVIDENCE', evidence_ids: [] }),
    ]) {
      const copy = structuredClone(p);
      mutate(copy);
      assert.equal(validateStructuredOutput(copy).valid, false, mutate.toString());
    }
  } finally {
    await client.close();
  }
});
test('Generic comparisons preserve unknown columns and scoped evidence', async () => {
  const { client, call } = await connect();
  try {
    const p = JSON.parse(
      await call({ query: 'So sánh doanh số và doanh thu trên đơn bán.', response_format: 'json' }),
    );
    assert.equal(p.deliverable.kind, 'comparison');
    assert.match(p.deliverable.rows[0][1], /đơn giá/);
    assert.match(p.deliverable.rows[0][2], /chiết khấu/);
    const unknown = JSON.parse(
      await call({ query: 'So sánh Google Sheets V1, V2 và V9 về tạo cơ hội.', response_format: 'json' }),
    );
    assert.equal(unknown.status, 'PARTIAL_ANSWER');
    assert.equal(unknown.deliverable.columns.length, 4);
    assert.equal(unknown.deliverable.rows[0][3], 'Chưa xác minh');
  } finally {
    await client.close();
  }
});
test('Switching API to UI must not reuse the other screen or default', async () => {
  const { client, call } = await connect();
  try {
    const p = JSON.parse(
      await call({
        question: 'Tạo công việc qua API bỏ trường người thực hiện thì ai làm?',
        outputFormat: 'json',
      }),
    );
    assert.match(p.answer.summary, /gán người tạo/);
    assert.doesNotMatch(JSON.stringify(p), /Kanban|ngăn kéo/i);
    const other = JSON.parse(
      await call({
        question: 'Còn trên Kanban thì sao?',
        context: 'Tạo công việc qua API bỏ trường người thực hiện thì ai làm?',
        outputFormat: 'json',
      }),
    );
    assert.match(other.answer.summary, /Kanban.*không hiển thị/);
    assert.doesNotMatch(other.answer.summary, /gán người tạo/);
  } finally {
    await client.close();
  }
});
test('Version ranges and unrelated quantities stay distinct', async () => {
  const { requestScope } = await import('../../dist/src/mcp/requirements.js');
  assert.deepEqual(requestScope('So sánh phiên bản 1 và 2').version, ['V1', 'V2']);
  assert.deepEqual(requestScope('Dùng V2 và 3 dòng mẫu').version, ['V2']);
});
test('Only explicit conditions with observable outcomes become scenarios', async () => {
  const { documentProcedure } = await import('../../dist/src/mcp/document-procedure.js');
  const p = documentProcedure(
    'Đăng phản hồi',
    'Khi bài có ít nhất một bình chọn, hệ thống chặn sửa bài. Nếu cần, liên hệ hỗ trợ.',
  );
  assert.equal(p.examples.length, 1);
  assert.match(p.examples[0].expected, /chặn sửa bài/);
  assert.deepEqual(
    documentProcedure('Đổi số điện thoại', 'Cần kiểm tra quyền truy cập. Chưa xác minh kết quả.').examples,
    [],
  );
});
test('Module-qualified lookups need a matching catalog subject and a whole question', async () => {
  const { moduleDocument } = await import('../../dist/src/mcp/semantic.js');
  const { qaById } = await import('../../dist/src/mcp/fact-catalog.js');
  const doc = qaById('vi-656');
  assert.equal(moduleDocument(doc.moduleNameVi + ' • ' + doc.questionVi)?.referenceId, doc.id);
  assert.equal(moduleDocument('Bảng lương: ' + doc.questionVi), undefined);
  assert.equal(
    moduleDocument(doc.moduleNameVi + ' — ' + doc.questionVi + ' Sau đó có hoàn tiền không?'),
    undefined,
  );
  assert.notEqual(
    planRequest('Trong trình soạn mẫu email, cách chèn tên khách hàng?', {}).audience,
    'CUSTOMER_SUPPORT',
  );
});
test('Sensitive log contents and permission to open the log are different facts', async () => {
  const { client, call } = await connect();
  try {
    const answer = async (question) => JSON.parse(await call({ question, outputFormat: 'json' }));
    const value = await answer('Mở nhật ký truy cập dữ liệu nhạy cảm nhân sự có xem được giá trị gốc không?');
    assert.equal(value.evidence[0]?.evidence_id, 'vi-1930');
    const access = await answer('Quyền mở nhật ký truy cập dữ liệu nhạy cảm nhân sự là gì?');
    assert.equal(access.evidence[0]?.evidence_id, 'vi-1929');
  } finally {
    await client.close();
  }
});
test('A risk hypothesis does not verify the actual impact of cancelling an issued order', async () => {
  const { client, call } = await connect();
  try {
    const p = JSON.parse(
      await call({
        question: 'Tôi là CEO, hãy phân tích rủi ro khi hủy đơn đã xuất kho.',
        outputFormat: 'json',
      }),
    );
    assert.equal(p.status, 'PARTIAL_ANSWER');
    assert.ok(p.missing_information.length);
  } finally {
    await client.close();
  }
});
test('A user reference must distinguish non-existent and valid accounts without asserting a save', () => {
  const rows = validationExamples('Phiếu', 'Giao phiếu', ['Trường "Nhân viên": phải là người dùng hợp lệ']);
  assert.deepEqual(
    rows.map((x) => x.type),
    ['negative', 'positive'],
  );
  assert.match(rows[0].input, /không tồn tại/);
  assert.doesNotMatch(rows[1].expected, /lưu thành công/i);
});
test('Role comparison, integration UAT and customer debt demo contain usable evidence', async () => {
  const { client, call } = await connect();
  try {
    const ask = async (question) => JSON.parse(await call({ question, outputFormat: 'json' }));
    const r = await ask('Lập bảng so sánh người giao việc và người thực hiện.');
    assert.equal(r.deliverable.kind, 'comparison');
    assert.ok(
      r.deliverable.rows.some((row) => /người tạo việc/i.test(row[1]) && /người nhận việc/i.test(row[2])),
    );
    const u = await ask('Checklist nghiệm thu tích hợp Google Sheets.');
    assert.ok(u.deliverable.acceptance.length >= 2);
    const d = await ask('Demo công nợ khách bán lẻ.');
    assert.match(JSON.stringify(d.deliverable), /KH-01/);
  } finally {
    await client.close();
  }
});
test('A named access prerequisite is scoped to its operation. Indirect or uncertain wording grants nothing', async () => {
  const { documentProcedure } = await import('../../dist/src/mcp/document-procedure.js');
  const proof = documentProcedure('Phê duyệt', 'Hệ thống kiểm tra quyền Duyệt phiếu khi xác nhận phiếu.');
  assert.deepEqual(
    proof.examples.map((e) => e.type),
    ['negative', 'positive'],
  );
  for (const e of proof.examples) {
    assert.match(e.action, /xác nhận phiếu/);
    assert.doesNotMatch(e.expected, /lưu thành công|được phép duyệt/i);
  }
  for (const q of [
    'Nếu cần quyền Duyệt phiếu, hãy liên hệ hỗ trợ.',
    'Có thể cần quyền Duyệt phiếu.',
    'Không cần quyền Duyệt phiếu.',
    'Cần quyền Duyệt phiếu hoặc quyền Quản trị.',
    'Cần quyền Duyệt phiếu nếu là trưởng nhóm.',
    'Kiểm tra quyền Duyệt phiếu khi chưa rõ.',
  ])
    assert.deepEqual(documentProcedure('Phê duyệt', q).examples, [], q);
});
test('A published state change and its failure are both observable. Do not invent its converse', async () => {
  const { documentProcedure } = await import('../../dist/src/mcp/document-procedure.js');
  const p = documentProcedure(
    'Yêu cầu',
    'Khi lưu sửa phiếu đã từ chối, phiếu trở lại chờ duyệt từ bước đầu; thông tin người từ chối được xóa.',
  );
  assert.equal(p.examples.length, 1);
  assert.match(p.examples[0].expected, /từ bước đầu.*được xóa/);
  assert.match(p.examples[0].fail, /không|vẫn/i);
  assert.ok(p.steps.length >= 2);
  for (const text of [
    'Khi lưu sửa phiếu đã từ chối, phiếu có thể trở lại chờ duyệt.',
    'Nếu dữ liệu hợp lệ, hệ thống tạo phiếu trừ khi hồ sơ bị khóa.',
    'Khi lưu sửa phiếu đã từ chối, hệ thống tạo phiếu. Tuy nhiên, chưa xác minh quy tắc.',
  ])
    assert.equal(documentProcedure('Phiếu', text).examples.length, 0);
});
test('Report time is not proof of an actual clock-out. UAT and QA must agree on the same postconditions', async () => {
  const { client, call } = await connect();
  try {
    const query =
      'Đơn về sớm đã duyệt, ca không có giờ nghỉ trưa. Giờ ra trên bảng công quản lý có phải lúc chấm ra không?';
    const ask = async (extra) =>
      JSON.parse(await call({ question: query + ' ' + extra, outputFormat: 'json' }));
    const qa = await ask('Lập 2 ca kiểm thử.'),
      uat = await ask('Soạn checklist UAT.');
    assert.equal(qa.deliverable.cases.length, 2);
    assert.deepEqual(
      qa.deliverable.cases.map((c) => c.expected_results[0]),
      uat.deliverable.acceptance.map((a) => a.then),
    );
    assert.match(JSON.stringify(qa.deliverable), /không (?:có nghĩa|chứng minh|suy)/i);
    assert.match(JSON.stringify(uat.deliverable), /ký nhận/);
    for (const a of uat.deliverable.acceptance) assert.notEqual(a.fail, a.then);
    const more = await ask('Lập 4 ca kiểm thử.');
    assert.equal(more.status, 'PARTIAL_ANSWER');
    assert.equal(more.deliverable.cases.length, 2);
  } finally {
    await client.close();
  }
});
test('Closing the current period depends on shift configuration. A validation error has its own scope', async () => {
  const { client, call } = await connect();
  try {
    const ask = async (question) => JSON.parse(await call({ question, outputFormat: 'json' }));
    const now = await ask('Chốt công tháng hiện tại có bị chặn theo ngày cấu hình của ca không?');
    assert.match(now.answer.summary, /từ ngày đã chọn/);
    assert.ok(now.evidence.some((e) => e.evidence_id === 'vi-4761'));
    assert.doesNotMatch(now.answer.summary, /nhỏ hơn tháng hiện tại/);
    const err = await ask('Gặp lỗi Tháng chốt công phải là nhỏ hơn tháng hiện tại thì chọn lại thế nào?');
    assert.match(err.answer.summary, /trước tháng hiện tại/);
    assert.doesNotMatch(err.answer.summary, /từ ngày đã chọn/);
  } finally {
    await client.close();
  }
});
test('Count limits are local to the validated field, never a storage or display promise', async () => {
  const { documentProcedure } = await import('../../dist/src/mcp/document-procedure.js');
  for (const [unit, n] of [
    ['gian hàng', 7],
    ['bản ghi', 2],
    ['tệp', 31],
  ]) {
    const proof = documentProcedure('Kết nối', 'Cấu hình kết nối chỉ chấp nhận tối đa ' + n + ' ' + unit + '.');
    assert.deepEqual(
      proof.examples.map((e) => e.type),
      ['boundary', 'negative'],
    );
    assert.deepEqual(
      proof.examples.map((e) => e.input),
      [n + ' ' + unit, n + 1 + ' ' + unit],
    );
    assert.doesNotMatch(proof.examples[0].expected, /lưu được|đã tạo|thành công/);
  }
  for (const text of [
    'Mỗi trang chỉ hiển thị tối đa 10 dòng.',
    'Cấu hình không giới hạn tối đa 5 dòng.',
    'Cấu hình có thể chấp nhận tối đa 2 tệp.',
    'Ví dụ chỉ chấp nhận tối đa 3 gian hàng.',
    'Cấu hình chỉ chấp nhận tối đa 2 tệp nếu chưa nâng gói.',
  ])
    assert.equal(documentProcedure('Thử', text).examples.length, 0, text);
});
test('Explicit prerequisites do not silently grant a privileged action or an alternative role', async () => {
  const { documentProcedure } = await import('../../dist/src/mcp/document-procedure.js');
  const result = documentProcedure(
    'Tiêu chí',
    'Khôi phục tiêu chí dùng quyền Truy cập (chỉ tiêu hiệu suất), đồng thời tiêu chí phải không phải mặc định và đang đã xóa.',
  );
  assert.equal(result.examples.length, 2);
  for (const e of result.examples) {
    assert.match(e.given, /đang đã xóa/);
    assert.match(e.action, /Khôi phục tiêu chí/);
    assert.doesNotMatch(e.expected, /được khôi phục|đã khôi phục/);
  }
  const either = documentProcedure('Quỹ', 'Sửa quỹ đòi quyền sửa quỹ và là người tạo hoặc người quản lý.');
  assert.equal(either.examples.length, 0);
});
test('Distinguish a shift cutoff from the separate month validation even when both sources are relevant', async () => {
  const { client, call } = await connect();
  try {
    const ask = async (question) => JSON.parse(await call({ question, outputFormat: 'json' }));
    const p = await ask('Chốt công tháng này có được chưa hay phải chọn kỳ trước?');
    assert.equal(p.status, 'PARTIAL_ANSWER');
    assert.ok(p.evidence.some((e) => e.evidence_id === 'vi-4848'));
    assert.match(p.answer.details.join(' '), /nếu.*thông báo.{0,100}nhỏ hơn tháng hiện tại/i);
    assert.doesNotMatch(p.answer.summary, /phải là nhỏ hơn/);
    assert.ok(p.missing_information.some((s) => /ngày.*ca.*quyền/.test(s)));
    const specific = await ask('Chốt công tháng hiện tại theo mốc cấu hình ca thì xét quyền ra sao?');
    assert.ok(!specific.evidence.some((e) => e.evidence_id === 'vi-4848'));
  } finally {
    await client.close();
  }
});
test('A different action, provider, error or unsupported channel must not use the attendance shortcut', async () => {
  const { operationalEvidence } = await import('../../dist/src/mcp/operational-models.js');
  for (const q of [
    'Chốt công nợ tháng trước được chưa?',
    'Có thể chốt công việc cuối tháng trên Kanban không?',
    'Ngày nào trong tháng được chốt công trên app di động?',
    'Xóa ca rồi khôi phục, danh sách nhân viên có gửi sang MISA?',
    'Có thể chốt công tháng này rồi xuất hóa đơn không?',
    'Báo cáo bảo hiểm mẫu mới so sánh Tham gia và Đang làm việc có lấy thêm số người nghỉ thai sản không?',
  ])
    assert.equal(operationalEvidence(q), undefined, q);
});
test('Advice about state changes and requests to investigate are not expected product outcomes', async () => {
  const { documentProcedure } = await import('../../dist/src/mcp/document-procedure.js');
  for (const text of [
    'Khi tài khoản còn liên quan, quản trị nên chuyển sang trạng thái ngừng hoạt động thay vì xóa.',
    'Khi chưa thấy đơn đã tạo, đối chiếu quyền xem chính đơn và xác nhận đơn đã được ghi nhận.',
    'Khi lưu phiếu thử, hệ thống kiểm tra để trừ số thưởng từng được ghi nhận.',
  ])
    assert.deepEqual(documentProcedure('Kiểm tra', text).examples, []);
});
test('QA, UAT and the JSON fact all retain a documented field limit', async () => {
  const { client, call } = await connect();
  try {
    const { qaById } = await import('../../dist/src/mcp/fact-catalog.js');
    const q = qaById('vi-656').questionVi;
    const ask = async (extra) => JSON.parse(await call({ question: q + ' ' + extra, outputFormat: 'json' }));
    const qa = await ask('Lập 2 ca kiểm thử.'),
      uat = await ask('Soạn checklist UAT.');
    assert.deepEqual(
      qa.deliverable.cases.map((t) => t.test_data.value),
      ['10 gian hàng', '11 gian hàng'],
    );
    const outcomes = uat.deliverable.acceptance.map((a) => a.then);
    assert.deepEqual(
      qa.deliverable.cases.map((t) => t.expected_results[0]),
      outcomes,
    );
    assert.deepEqual(qa.business_facts.expected_results, outcomes);
  } finally {
    await client.close();
  }
});
test('An explicit how-to retains the comparison inside the steps, while BA keeps the comparison table', async () => {
  const { client, call } = await connect();
  try {
    const query = 'So sánh chứng từ liên quan của lượt đi tuyến với hồ sơ cùng khách, gồm đơn hàng và báo giá.';
    const ask = async (audience, suffix) =>
      JSON.parse(await call({ question: query + suffix, audience, outputFormat: 'json' }));
    const user = await ask('CUSTOMER', ' Hướng dẫn từng bước.');
    const analyst = await ask('BUSINESS_ANALYST', ' Lập bảng so sánh.');
    assert.equal(user.deliverable.kind, 'steps');
    assert.equal(analyst.deliverable.kind, 'comparison');
    assert.deepEqual(user.answer.summary, analyst.answer.summary);
    assert.match(JSON.stringify(user.deliverable), /cùng khách không đủ/);
  } finally {
    await client.close();
  }
});
test('A valid outcome for the wrong input is rejected in both QA and acceptance criteria', async () => {
  const { client, call } = await connect();
  try {
    const { qaById } = await import('../../dist/src/mcp/fact-catalog.js');
    const q = qaById('vi-656').questionVi;
    for (const suffix of ['Lập 2 ca kiểm thử.', 'Soạn checklist UAT.']) {
      const data = JSON.parse(await call({ question: q + ' ' + suffix, outputFormat: 'json' }));
      const d = data.deliverable;
      assert.ok(validateStructuredOutput(data).valid);
      if (d.cases) d.cases[0].expected_results = d.cases[1].expected_results;
      else d.acceptance[0].then = d.acceptance[1].then;
      assert.equal(validateStructuredOutput(data).valid, false);
    }
  } finally {
    await client.close();
  }
});
test('A QA export preserves the rule and caveats separately from the observed result', async () => {
  const { client, call } = await connect();
  try {
    const { qaById } = await import('../../dist/src/mcp/fact-catalog.js');
    const source = qaById('vi-4485');
    const p = JSON.parse(
      await call({ question: source.questionVi, audience: 'QA_TESTER', outputFormat: 'json' }),
    );
    const d = p.deliverable;
    assert.equal(d.cases.length, 2);
    assert.match(d.columns.at(-1), /Căn cứ/);
    assert.ok(d.rows.every((row) => row.length === d.columns.length && row.at(-1).includes(source.answerVi)));
    for (const c of d.cases) assert.ok(!c.expected_results.includes(source.answerVi));
  } finally {
    await client.close();
  }
});
