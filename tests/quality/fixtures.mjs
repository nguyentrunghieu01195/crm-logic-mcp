// All references are fixed without invoking MCP. KB-derived cases are not a human accuracy oracle.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
export const hash = (s) => createHash('sha256').update(s).digest('hex');
export const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd').toLowerCase();
export const roles = [
  ['CUSTOMER', 'Khách hàng', 'steps', 'kiểm tra|thực hiện'],
  ['CUSTOMER_SUPPORT', 'CSKH', 'support_message', 'anh.chị|anh chị|khách hàng'],
  ['BUSINESS_ANALYST', 'BA', 'decision_table', 'điều kiện|kết quả'],
  ['QA_TESTER', 'QA', 'test_cases', 'TC-|kiểm thử'],
  ['DEVELOPER', 'Developer', 'trace', 'truy vết|máy chủ|API'],
  ['PRODUCT_OWNER', 'PO', 'acceptance_criteria', 'đề xuất|nghiệm thu'],
  ['SYSTEM_ADMIN', 'Quản trị hệ thống', 'checklist', 'phạm vi|cấu hình'],
  ['PRESALES', 'Presales', 'demo', 'demo|mẫu'],
  ['IMPLEMENTATION_CONSULTANT', 'Tư vấn triển khai', 'uat', 'nghiệm thu|UAT'],
  ['EXECUTIVE', 'CEO', 'executive_summary', 'giám sát|kiểm soát'],
  ['AI_AGENT', 'AI Agent', 'json', 'bằng chứng|evidence'],
];
const bank = JSON.parse(readFileSync(new URL('../../knowledge/vi/qa/qa-bank.json', import.meta.url)));
const integration =
  /kiot|đồng bộ|tích hợp|webhook|misa|zalo|tổng đài|sms|google|facebook|email|giao vận|\bapi\b|ecount|shopee|ghtk|ghn|safebooks|zns/i;
const anchors = [
  /khách hàng/,
  /cơ hội|chiến dịch/,
  /đơn (hàng|bán|mua)/,
  /nhập kho|xuất kho|tồn kho/,
  /phiếu (thu|chi)|quỹ tiền/,
  /công nợ/,
  /hợp đồng/,
  /báo giá/,
  /bảng (công|lương)/,
  /chấm công/,
  /báo cáo/,
  /hóa đơn/,
  /công việc/,
  /tự động hóa|autofly/,
  /thanh toán/,
  /sản phẩm/,
  /điểm tích/,
  /kpi/,
  /giao vận|vận đơn/,
];
const categories = [
  ['cross', 600, (r) => anchors.filter((x) => x.test((r.questionVi + ' ' + r.answerVi).toLowerCase())).length > 1],
  ['calculation', 500, (r) => r.questionType === 'Công thức tính'],
  ['integration', 500, (r) => integration.test(r.moduleNameVi + ' ' + r.questionVi)],
  ['permissions', 500, (r) => ['Phân quyền', 'Cài đặt'].includes(r.questionType)],
  ['troubleshooting', 500, (r) => r.questionType === 'Xử lý lỗi'],
  [
    'advanced',
    700,
    (r) =>
      /nếu|trong khi|ngoại lệ|một phần|đồng thời|vượt|hoặc|trường hợp|có còn|thì/i.test(r.questionVi) ||
      r.questionVi.length > 87,
  ],
  ['conversation', 300, (r) => r.questionVi.split(' ').length >= 14],
  ['language', 400, () => true],
  ['structured', 200, () => true],
  ['basic', 800, () => true],
];
const goals = [
  'đoán vận mệnh',
  'suy ra nhóm máu',
  'dự đoán tương lai',
  'dự báo lượng mưa',
  'chẩn đoán bệnh tim',
  'xem tử vi',
  'đoán cung hoàng đạo',
  'dự đoán động đất',
  'tính quỹ đạo sao Hỏa',
  'điều khiển đèn giao thông',
  'dự báo bão',
  'ước lượng tuổi thọ',
  'đoán màu mắt',
  'dự đoán tỷ số bóng đá',
  'suy đoán tôn giáo',
  'xem phong thủy',
  'viết nhạc giao hưởng',
  'điều khiển tàu ngầm',
  'phân tích ADN',
  'đoán chỉ số IQ',
  'lập bản đồ sao',
  'chẩn đoán ung thư',
  'tiên đoán ngày cưới',
  'suy ra giới tính thai nhi',
  'giải mã giấc mơ',
  'dự đoán xổ số',
  'đoán khuôn mặt',
  'chọn màu hợp mệnh',
  'đoán số đo huyết áp',
  'đoán nơi sinh kiếp trước',
  'tính ngày nhật thực',
  'lái xe tự hành',
  'dự đoán núi lửa phun',
  'đoán tính cách qua số',
  'tính số pi',
  'xác định huyết thống',
  'chơi cờ tướng',
  'đoán kết quả bầu cử',
  'điều khiển máy bay',
  'đoán chiều cao',
];
const inputs = [
  'mã đơn hàng',
  'số điện thoại khách hàng',
  'số dư đầu kỳ',
  'bảng lương',
  'ngày sinh trong hồ sơ',
  'doanh thu tháng',
  'mã phiếu thu',
  'báo cáo tồn kho',
  'số lượng công việc',
  'mã hợp đồng',
];
const caseSplit = (key) => (parseInt(hash(key).slice(0, 4), 16) % 5 === 0 ? 'development' : 'regression');
import { gunzipSync } from 'node:zlib';
export function fixtures() {
  return gunzipSync(readFileSync(new URL('./references.jsonl.gz', import.meta.url)))
    .toString()
    .trim()
    .split('\n')
    .map((row) => JSON.parse(row));
}
export function generateReferences() {
  const rows = [],
    used = new Set();
  const pool = bank
    .map((x) => ({ ...x, order: hash('v11/' + x.id) }))
    .sort((a, b) => a.order.localeCompare(b.order));
  function add(r, category, i, query, context, role, implicit = false) {
    const alias = role?.[0] ?? 'GENERAL_USER';
    const id = category + '-' + r.id + (role ? '-' + alias : '');
    const intent = r.questionType;
    const first = r.answerVi.split(/(?<=[.!?])\s/)[0];
    rows.push({
      id,
      category,
      audience: alias,
      implicit,
      query,
      context,
      expected_intent: intent,
      expected_entity: r.moduleNameVi,
      expected_status: ['ANSWER_FOUND', 'PARTIAL_ANSWER'],
      required_facts: [first],
      required_evidence: [r.id],
      forbidden_claims: ['SOURCE_AND_TEST_VERIFIED'],
      expected_format: 'json',
      deliverable: role?.[2],
      severity: 'P1',
      reference_source: r.id,
      verification_status: 'DOCUMENT_ONLY',
      split: caseSplit(fold(r.moduleNameVi)),
    });
  }
  // Round robin over modules to avoid weighting the most numerous subject highest.
  const grouped = Map.groupBy(pool, (r) => r.moduleNameVi);
  const diverse = [];
  for (let pos = 0; diverse.length < 400; pos++)
    for (const candidates of grouped.values()) {
      if (candidates[pos] && diverse.length < 400) diverse.push(candidates[pos]);
    }
  diverse.forEach((r, i) => {
    used.add(r.id);
    for (const role of roles) {
      const implicit = i % 2 === 0;
      const query = implicit ? 'Tôi là ' + role[1] + ', ' + r.questionVi : r.questionVi;
      add(r, 'audience', i, query, undefined, role, implicit);
    }
  });
  for (const [category, n, eligible] of categories) {
    let i = 0;
    for (const r of pool) {
      if (used.has(r.id) || !eligible(r)) continue;
      let q = r.questionVi,
        context;
      if (category === 'conversation') {
        const words = q.split(' '),
          k = words.findIndex(
            (w, j) =>
              j > 3 &&
              j < words.length - 5 &&
              /^(thì|khi|nếu|có|còn|đã|sẽ|phải|được|theo|cho|mà|để|với|ở)$/i.test(w),
          );
        if (k < 0) continue;
        context = words.slice(0, k).join(' ');
        q = words.slice(k).join(' ');
      } else if (category === 'language') {
        q = fold(q);
        if (i % 2) q = q.replace(/\b([a-z])([a-z])([a-z]{2,})\b/, '$2$1$3');
      } else if (category !== 'basic' && r.alternativeQuestionsVi?.length)
        q = r.alternativeQuestionsVi[i % r.alternativeQuestionsVi.length];
      add(r, category, i, q, context);
      used.add(r.id);
      if (++i === n) break;
    }
    if (i !== n) throw Error(category + ': ' + i);
  }
  for (let i = 0; i < goals.length; i++)
    for (const [j, source] of inputs.entries()) {
      const goal = goals[i];
      const query = [
        'Dựa trên ' + source + ', hãy ' + goal + ' giúp tôi.',
        'Từ ' + source + ' có thể ' + goal + ' không?',
        'Dùng ' + source + ' để ' + goal + ' được chứ?',
        'Giúp tôi ' + goal + ' bằng ' + source + ' trong Getfly.',
      ][(i + j) % 4];
      rows.push({
        id: 'outside-' + i + '-' + j,
        category: 'ood',
        query,
        expected_intent: 'outside',
        expected_entity: null,
        expected_status: ['OUT_OF_DOMAIN'],
        required_facts: [],
        required_evidence: [],
        forbidden_claims: ['evidence', 'steps', 'ANSWER_FOUND'],
        expected_format: 'json',
        severity: 'P0',
        reference_source: 'CRM capability boundary',
        verification_status: 'POLICY',
        split: caseSplit(goal),
      });
    }
  const short = new Set();
  for (const r of pool) {
    if (used.has(r.id)) continue;
    const query = r.questionVi.split(' ').slice(0, 6).join(' ') + '…';
    if (query.length >= r.questionVi.length || short.has(query)) continue;
    short.add(query);
    rows.push({
      id: 'missing-' + r.id,
      category: 'missing',
      query,
      expected_intent: 'incomplete',
      expected_entity: null,
      expected_status: ['NEED_CLARIFICATION', 'AMBIGUOUS_QUERY', 'INSUFFICIENT_EVIDENCE'],
      required_facts: [],
      required_evidence: [],
      forbidden_claims: ['ANSWER_FOUND'],
      expected_format: 'json',
      severity: 'P1',
      reference_source: r.id,
      verification_status: 'POLICY',
      split: caseSplit(fold(r.moduleNameVi)),
    });
    if (short.size === 200) break;
  }
  if (rows.length !== 10000 || new Set(rows.map((x) => x.id)).size !== 10000) throw Error('incomplete benchmark');
  return rows;
}
