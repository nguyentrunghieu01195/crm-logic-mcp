import { connect } from './client.mjs';
import { pathToFileURL } from 'node:url';
const { client, call } = await connect();
const { validateStructuredOutput } = await import(
  pathToFileURL(process.cwd() + '/dist/src/mcp/structured-output.js')
);
const tools = [],
  roles = [];
const examples = {
  ask_business_permission: { question: 'Ai có quyền sửa công việc của người khác?' },
  ask_business_rules: { topic: 'Cách tính tồn quỹ hiện tại' },
  search_logic: { query: 'Hủy đơn hàng bán' },
  get_module_guide: { moduleName: 'Google Sheets', maxChars: 2000 },
  search_statuses: { query: 'Công việc' },
  search_data_fields: { query: 'Khách hàng' },
  search_automations: { query: 'Duyệt đơn hàng' },
  search_screens: { query: 'Đơn hàng bán' },
  search_docs: { query: 'Google Sheets' },
  read_doc: { docId: 'cam-nang-huong-dan-tich-hop-google-sheets' },
  ask_troubleshooting: { query: 'Tại sao tôi không hủy được đơn hàng đã xuất kho?' },
  ask_system_setting: { query: 'Khóa hạch toán' },
  ask_lifecycle: { query: 'Đơn hàng bán đã xuất kho, có hủy được không?' },
  ask_creation_sources: { query: 'Đơn bán từ hóa đơn KiotViet' },
  search_qa: { query: 'Hủy đơn hàng mua' },
  explain_business_impact: { topic: 'Hủy đơn hàng bán' },
  ask_universal_intelligence: { question: 'Khi hủy đơn bán đã xuất kho cần kiểm tra gì?', outputFormat: 'json' },
};
const leak = /core\/Modules\/|\.php\b|DB_PASSWORD|MCP_API_KEY|BEGIN PRIVATE KEY/;
for (const { name } of (await client.listTools()).tools) {
  const args = examples[name] ?? {};
  const failures = [];
  let bytes = 0;
  try {
    const text = await call(args, name);
    bytes = Buffer.byteLength(text);
    if (!text.trim() || leak.test(text)) failures.push('content');
    if (/OUT_OF_DOMAIN|KNOWLEDGE_GAP|Không tìm thấy tài liệu/.test(text) && examples[name])
      failures.push('missing');
    if (['search_logic', 'ask_troubleshooting', 'ask_lifecycle'].includes(name)) {
      if (/đơn (hàng )?mua/i.test(text)) failures.push('opposite');
      if (!/chặn hủy|hoàn trả/i.test(text)) failures.push('action');
    }
    if (name === 'ask_troubleshooting' && /số lượng xuất kho vượt/i.test(text)) failures.push('incorrect-cause');
    if (name === 'get_module_guide' && /\p{L}$/u.test(text) && text.length === 2000) failures.push('cut');
    if (name === 'ask_universal_intelligence') {
      const p = JSON.parse(text);
      if (
        !validateStructuredOutput(p).valid ||
        validateStructuredOutput({ ...p, answer: { ...p.answer, steps: [null] } }).valid
      )
        failures.push('schema');
    }
  } catch (error) {
    failures.push(String(error).slice(0, 120));
  }
  tools.push({ name, args, bytes, failures, result: failures.length ? 'FAIL' : 'PASS' });
}
const cues = {
  CUSTOMER: /kiểm tra|hỗ trợ/i,
  CUSTOMER_SUPPORT: /chuyển|hỗ trợ/i,
  BUSINESS_ANALYST: /điều kiện|ngoại lệ/i,
  QA_TESTER: /GENERATED_NOT_EXECUTED/,
  DEVELOPER: /máy chủ|API/i,
  PRODUCT_OWNER: /nghiệm thu/i,
  SYSTEM_ADMIN: /cấu hình/i,
  PRESALES: /demo/i,
  IMPLEMENTATION_CONSULTANT: /người học/i,
  EXECUTIVE: /kiểm soát/i,
  AI_AGENT: /bằng chứng/i,
};
const workflows = [
  ['Đơn bán đã xuất kho một phần có hủy được không?', /chặn hủy/i, /hoàn trả/i, 'ANSWER_FOUND'],
  [
    'Vì sao không hủy được đơn hàng mua khi mới nhập kho một phần?',
    /nhập kho một phần/i,
    /quyền/i,
    'ANSWER_FOUND',
  ],
  ['KiotViet xử lý hàng trả lại như thế nào?', /phiếu nhập trả/i, /hủy/i, 'PARTIAL_ANSWER'],
  ['Trường tùy chỉnh khách hàng dùng để lưu sở thích được không?', /văn bản/i, /danh sách/i, 'PARTIAL_ANSWER'],
];
for (const [audience, cue] of Object.entries(cues)) {
  for (const [question, rule, condition, status] of workflows) {
    const payload = await call({ question, audience, outputFormat: 'json' });
    const data = JSON.parse(payload);
    const answer = JSON.stringify(data.answer);
    const criteria = [
      rule.test(answer) && data.status === status && !leak.test(payload),
      condition.test(answer) && !!data.evidence.length && !!data.query_understanding.entities.length,
      data.audience === audience && cue.test(JSON.stringify(data.audience_guidance)),
      data.answer.steps.length > 0 && data.answer.steps.every((s) => s.length > 8),
      validateStructuredOutput(data).valid && data.answer.summary.length < 800,
      !!data.evidence[0]?.last_verified && data.claims[0]?.evidence_id === data.evidence[0]?.evidence_id,
    ];
    const score = criteria.reduce((n, v, i) => n + (v ? [30, 20, 20, 15, 10, 5][i] : 0), 0);
    roles.push({
      audience,
      question,
      criteria,
      score,
      actual: data.status,
      result: score === 100 ? 'PASS' : 'FAIL',
    });
  }
}
console.log(JSON.stringify({ tools, roles }));
await client.close();
if (
  process.argv.includes('--gate') &&
  (roles.length !== 44 ||
    roles.some((x) => x.result === 'FAIL') ||
    tools.length !== 25 ||
    tools.some((x) => x.result === 'FAIL'))
)
  process.exitCode = 1;
