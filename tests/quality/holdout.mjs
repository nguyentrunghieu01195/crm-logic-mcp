// Single release sample written after development. Future use is regression only.
import { connect } from '../../evaluation/client.mjs';
import { roles, fold, fixtures } from './fixtures.mjs';
import { readFileSync } from 'node:fs';
const bank = JSON.parse(readFileSync('knowledge/vi/qa/qa-bank.json'));
const normalize = (q) =>
  fold(q)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const known = new Set(
  [
    ...bank.flatMap((r) => [r.questionVi, ...(r.alternativeQuestionsVi ?? [])]),
    ...fixtures().map((r) => r.query),
  ].map(normalize),
);
const A = 'ANSWER_FOUND',
  P = 'PARTIAL_ANSWER',
  C = 'CONFLICTING_EVIDENCE';
const samples = [
  [
    'Tôi là khách hàng, phiếu chuyển kho đã hoàn thành rồi mà bấm từ chối tiếp có được không?',
    A,
    /không thể duyệt hoặc từ chối/i,
    'inventory.transfer.lifecycle',
  ],
  [
    'Tôi là khách hàng, cần nhập ngày sinh khách hàng vào hồ sơ, có chỗ lưu không?',
    A,
    /lưu ngày sinh/i,
    'account.birthday',
  ],
  [
    'Tôi là CSKH, người tạo phiếu thu báo hủy không được dù đã hoàn thành, có liên quan kỳ thanh toán không?',
    A,
    /gắn kỳ thanh toán/i,
    'fund.receipt.request',
  ],
  [
    'Tôi là CSKH, bên mua muốn hủy đơn mua khi kho mới nhập một phần, vướng gì?',
    A,
    /nhập một phần/i,
    'order.cancel.purchase',
  ],
  [
    'Tôi là BA, cứ duyệt xuất là phiếu chuyển kho hoàn tất luôn hay phải chờ nhập?',
    A,
    /chờ nhập/i,
    'inventory.transfer.lifecycle',
  ],
  [
    'Tôi là BA, khâu sửa đơn mua khi tắt module kho sẽ xử lý giá trị kho mới ra sao?',
    P,
    /kho cũ/i,
    'order.edit.disabled-warehouse',
  ],
  ['Tôi là QA, tồn quỹ hiện tại tính ra sao nếu phiếu đến đúng lúc chốt?', A, /lớn hơn/i, 'fund.current.balance'],
  [
    'Tôi là QA, đơn mua đã nhập đủ thì quy tắc hủy đơn mua có chắc chắn không?',
    C,
    /nhập/i,
    'order.cancel.purchase',
  ],
  [
    'Tôi là Developer, đối chiếu trạng thái cho phép từ chối phiếu chuyển kho sau khi hủy.',
    A,
    /đã hủy/i,
    'inventory.transfer.lifecycle',
  ],
  [
    'Tôi là Developer, cần xác nhận cách tính tồn quỹ hiện tại khi thiếu mốc chốt và có chuyển đi.',
    A,
    /bằng 0/i,
    'fund.current.balance',
  ],
  [
    'Tôi là PO, nếu có yêu cầu hủy đơn bán đang giao hàng thì hiện có chặn không?',
    A,
    /đang giao hàng/i,
    'order.cancel.sale',
  ],
  [
    'Tôi là PO, luồng KiotViet bán lẻ khi có hàng trả cần lưu ý giới hạn nào?',
    P,
    /nhập trả/i,
    'kiot.invoice.returns',
  ],
  [
    'Tôi là quản trị hệ thống, ai có thể báo hủy phiếu chi khi phiếu đã hoàn thành?',
    P,
    /người lập/i,
    'fund.payment.request',
  ],
  [
    'Tôi là quản trị hệ thống, ai xác nhận yêu cầu hủy phiếu nhập kho và lúc nào?',
    P,
    /trạng thái yêu cầu hủy/i,
    'stock.in.request',
  ],
  [
    'Tôi là Presales, khách hàng có thể lưu phân hạng bằng trường tùy chỉnh kiểu danh sách có sẵn chứ?',
    A,
    /danh sách/i,
    'field.account.values',
  ],
  [
    'Tôi là Presales, mô tả cách tính tồn quỹ hiện tại cho người đang nhập số đầu kỳ.',
    A,
    /chuyển đi/i,
    'fund.current.balance',
  ],
  [
    'Tôi là tư vấn triển khai, người dùng có thể gửi yêu cầu hủy phiếu xuất kho ở bước nào?',
    P,
    /lý do hủy/i,
    'stock.out.request',
  ],
  [
    'Tôi là tư vấn triển khai, nếu sửa đơn bán trong lúc tắt kho thì giữ giá trị nào?',
    P,
    /kho cũ/i,
    'order.edit.disabled-warehouse',
  ],
  [
    'Tôi là CEO, việc hủy đơn bán sau khi thu một phần có làm biến động báo cáo không?',
    P,
    /công nợ/i,
    'order.cancel.sale',
  ],
  [
    'Tôi là CEO, KiotViet trả hàng có đảm bảo tăng tồn trên Getfly ngay lập tức?',
    P,
    /nhập trả/i,
    'kiot.invoice.returns',
  ],
  [
    'AI Agent cần JSON về việc hủy đơn mua đã nhập một phần trong kỳ trước.',
    A,
    /nhập một phần/i,
    'order.cancel.purchase',
  ],
  [
    'AI Agent cần JSON về điều kiện từ chối phiếu chuyển kho đã hủy từ tuần trước.',
    A,
    /không thể duyệt hoặc từ chối/i,
    'inventory.transfer.lifecycle',
  ],
];
const { client } = await connect();
const out = [];
for (const [i, [question, expected, term, source]] of samples.entries()) {
  if (known.has(normalize(question))) throw Error('Repeated question');
  const [role, , kind] = roles[Math.floor(i / 2)];
  const data = await client.callTool({
    name: 'ask_universal_intelligence',
    arguments: { question, outputFormat: 'json' },
  });
  const p = JSON.parse(data.content[0].text);
  const checks = {
    status: p.status === expected,
    content: term.test(p.answer.summary),
    source: p.evidence.some((e) => e.evidence_id === source),
    role: p.audience === role,
    format: p.deliverable?.kind === kind && !!data.structuredContent,
  };
  out.push({
    question,
    role,
    expected,
    term: term.source,
    source,
    actual: p.status,
    summary: p.answer.summary,
    checks,
    result: Object.values(checks).every(Boolean) ? 'PASS' : 'FAIL',
  });
}
console.log(JSON.stringify(out));
await client.close();
