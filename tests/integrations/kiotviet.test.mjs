import test from 'node:test';
import assert from 'node:assert/strict';
import { integrationFact } from '../../src/mcp/integration-facts.ts';
import { getQuestionAnswers } from '../../src/mcp/loader.ts';

const references = new Map(getQuestionAnswers().map((row) => [row.id, row]));
function fact(question, id, evidence) {
  const result = integrationFact(question);
  assert.ok(result, question);
  assert.equal(result.id, id);
  assert.ok(result.evidenceIds.includes(evidence));
  assert.equal(result.evidenceIds.length, new Set(result.evidenceIds).size);
  for (const ref of result.evidenceIds) {
    assert.ok(references.has(ref), 'Missing public evidence ' + ref);
    assert.notEqual(result.id, ref);
  }
  assert.doesNotMatch(JSON.stringify(result), /\.php|\.tsx|\/home\/|token|secret/i);
  return result;
}
const content = (item) => [item.summary, ...item.details].join(' ');

test('Retail goods returns and invoice cancellation have different postconditions', () => {
  for (const label of ['một phần', 'toàn bộ']) {
    const item = fact(
      'Khách trả hàng ' + label + ' ở Kiot Viet thì tồn kho và công nợ thay đổi thế nào?',
      'kiot.invoice.returns',
      'vi-5206',
    );
    assert.ok(item.summary.includes(label));
    assert.match(item.summary, /hóa đơn hủy|hủy hóa đơn/i);
    assert.match(content(item), /phiếu nhập trả/i);
    assert.match(content(item), /đã xuất.*đã nhập trả/i);
    assert.match(item.missing.join(' '), /công nợ/i);
    assert.match(item.missing.join(' '), /nhập trả|nhập kho/i);
    assert.ok(!item.missing.join(' ').includes('hoàn tiền'));
    assert.doesNotMatch(content(item), /Salon/i);
  }
});

test('Paraphrasing, role or format does not widen the verified scope', () => {
  const roles = [
    'người dùng',
    'CSKH',
    'BA',
    'QA',
    'Dev',
    'PO',
    'quản trị viên',
    'Presales',
    'triển khai',
    'CEO',
    'AI Agent',
  ];
  for (const role of roles) {
    const item = fact(
      'Tôi là ' + role + ', cho JSON về KiotViet bán lẻ khi có hàng trả lại',
      'kiot.invoice.returns',
      'vi-5206',
    );
    assert.ok(item.missing.length);
    assert.doesNotMatch(item.missing.join(' '), /công nợ|hoàn tiền|phiên bản/i);
  }
  for (const wording of [
    'hoan tra mot phan',
    'tra lai mot phan hang',
    'hoan hang mot phan',
    'tra mot phan don hang',
  ]) {
    const item = fact('Kiot Viet ' + wording + ' co tu hoan tien?', 'kiot.invoice.returns', 'vi-5206');
    assert.match(item.summary, /một phần/i);
    assert.match(item.missing.join(' '), /hoàn tiền/i);
  }
});

test('Invoice cancellation is conditional and does not stand in for an order-cancel event', () => {
  const invoice = fact(
    'Hóa đơn KiotViet bị hủy khi đơn đã xuất kho thì sao?',
    'kiot.invoice.cancel',
    'vi-1323',
  );
  assert.deepEqual(invoice.missing, []);
  assert.match(content(invoice), /không (tạo|lập).*đơn hủy/i);
  assert.match(content(invoice), /Đang giao.*Đã hoàn thành/i);
  assert.match(content(invoice), /lượng đã xuất và nhập trả/i);
  assert.match(content(invoice), /thất bại/i);
  const order = fact('Hủy đơn hàng trên KiotViet có hoàn tiền không?', 'kiot.invoice.cancel', 'vi-5220');
  assert.match(order.missing.join(' '), /hủy đơn hàng/i);
  assert.match(content(order), /không thấy bước hủy phiếu thu/i);
});

test('Salon never inherits retail cancellation, delivery or payment mapping', () => {
  for (const question of [
    'KiotViet Salon có tự thực hiện nhập trả hàng?',
    'Hủy hóa đơn KiotVietSalon có hoàn tiền?',
    'Khi Kiot Viet Salon nhận hàng trả toàn bộ có giảm công nợ chưa?',
  ]) {
    const salon = fact(question, 'kiot.salon.invoice.changes', 'vi-8330');
    assert.ok(salon.missing.length);
    assert.doesNotMatch(content(salon), /bán lẻ|chi nhánh|Đồng bộ ngay|thử hủy/i);
    assert.ok(salon.evidenceIds.every((id) => /Salon/i.test(references.get(id).questionVi)));
  }
});

test('Sequential duplicate checks do not imply exactly-once delivery', () => {
  const item = fact(
    'KiotViet gửi trùng hóa đơn, Getfly cập nhật đơn cũ không?',
    'kiot.invoice.duplicate',
    'vi-5014',
  );
  assert.match(content(item), /chi nhánh/i);
  assert.match(content(item), /không cập nhật/i);
  assert.deepEqual(item.missing, []);
  const concurrent = fact(
    'Hai webhook KiotViet đến cùng lúc có bị trùng đơn?',
    'kiot.invoice.duplicate',
    'vi-5202',
  );
  assert.match(concurrent.missing.join(' '), /đồng thời/i);
});

test('Customer, product and invoice counts remain separate', () => {
  const customer = fact(
    'KiotViet đối chiếu trùng khách hàng bằng mã hay điện thoại?',
    'kiot.customer.match',
    'vi-1322',
  );
  assert.match(content(customer), /mã khách.*điện thoại/i);
  const product = fact(
    'KiotViet có đồng bộ toàn bộ danh mục sản phẩm không?',
    'kiot.invoice.products',
    'vi-5001',
  );
  assert.match(content(product), /mã.*dòng/i);
  const count = fact(
    'Số hóa đơn KiotViet đã xử lý có bằng số đơn mới được tạo?',
    'kiot.invoice.processed',
    'vi-5031',
  );
  assert.match(content(count), /bỏ qua|trùng/i);
  const retry = fact(
    'KiotViet đồng bộ lại sau khi lỗi ở một trang thì xử lý thế nào?',
    'kiot.invoice.retry',
    'vi-5207',
  );
  assert.match(content(retry), /ngày mua/i);
  assert.match(content(retry), /đầu khoảng/i);
});

test('Unrelated channels, versions, providers and similar words cannot inject a retail rule', () => {
  for (const question of [
    'Shopee trả hàng một phần',
    'KiotViet Salon khác KiotViet bán lẻ ra sao?',
    'KiotViet v9 trả hàng',
    'KiotViet phiên bản 3 hủy hóa đơn',
    'KiotViet trả về lỗi đăng nhập',
    'KiotViet có trả tiền bằng thẻ không?',
    'Trả JSON công thức chiết khấu KiotViet',
    'KiotViet Salon có sửa sản phẩm đã có?',
    'Đơn trả hàng Shopee, không tính KiotViet',
    'So sánh trả hàng KiotViet với Haravan',
    'Tự động hóa trả hàng trên mobile KiotViet',
  ])
    assert.equal(integrationFact(question), undefined, question);
});

test('Configuration labels are not evidence that invoice ingestion handles an event', () => {
  for (const label of ['danh sách webhook', 'tên sự kiện', 'mục đăng ký thông báo']) {
    assert.equal(
      integrationFact('KiotViet có đồng bộ danh mục sản phẩm khi chỉ thấy ' + label + ' không?'),
      undefined,
    );
  }
});
