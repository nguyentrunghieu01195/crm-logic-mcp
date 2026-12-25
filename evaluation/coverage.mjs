// Offline only. Never copy CRM source, raw diffs or client data into the public corpus.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { revision } from '../dist/src/mcp/reviewed-rules.js';
import { responseJsonSchema } from '../dist/src/mcp/structured-output.js';
import {
  getQuestionAnswers,
  getQaAnswerEvidence,
  getQaAnswerEvidenceRows,
  getPlaybookSections,
} from '../dist/src/mcp/loader.js';
import { normalizeVi } from '../dist/src/mcp/search.js';
const check = process.argv.includes('--check');
const read = (f) => JSON.parse(fs.readFileSync('knowledge/vi/' + f + '.json'));
const write = (name, data) => {
  if (!check) fs.writeFileSync('reports/' + name, data);
};
const manifest = read('manifest'),
  modules = read('modules'),
  qa = getQuestionAnswers();
const errors = [],
  changes = [],
  inventory = {};
for (const [side, root, prefixes] of [
  ['be', process.env.GETFLY_BE || '../crm-backend-master', ['core/Modules', 'app/Http/Controllers']],
  [
    'fe',
    process.env.GETFLY_FE || '../crm-frontend',
    ['src/components', 'src/components-v2', 'src/services', 'src/routers'],
  ],
]) {
  const rev = manifest[side].commitSha;
  if (rev !== revision[side]) errors.push(side + ' changed. Review source rules before publishing.');
  if (!fs.existsSync(root + '/.git')) {
    inventory[side] = null;
    continue;
  }
  const git = (...args) =>
    execFileSync('git', ['-C', root, ...args], {
      stdio: ['ignore', 'pipe', 'inherit'],
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    }).trim();
  const head = git('rev-parse', 'HEAD');
  const files = git('ls-files', '--recurse-submodules', '--', ...prefixes)
    .split('\n')
    .filter((x) => /\.(php|tsx?|jsx?)$/.test(x));
  const groups = {};
  for (const f of files) {
    const folder = f.split('/').slice(0, -1);
    const route = folder.slice(0, side === 'be' ? 5 : 4).join('/');
    groups[route] = (groups[route] || 0) + 1;
  }
  const touched = [
    ...new Set(
      [
        ...git('diff', '--name-only', rev, 'HEAD', '--', ...prefixes).split('\n'),
        ...git('diff', '--name-only', 'HEAD', '--', ...prefixes).split('\n'),
      ]
        .filter(Boolean)
        .map((x) => x.split('/').slice(0, 4).join('/')),
    ),
  ];
  if (touched.length || head !== rev) errors.push(side + ' checkout differs from manifest. Review required.');
  inventory[side] = { head, files: files.length, groups, touched };
}
if (process.env.REQUIRE_CRM === '1' && (!inventory.be || !inventory.fe)) errors.push('Missing CRM checkout');
const previousRef = process.env.KB_BASE;
const digest = (row) => createHash('sha256').update(JSON.stringify(row)).digest('hex');
if (previousRef) {
  const old = JSON.parse(
    execFileSync('git', ['show', previousRef + ':knowledge/vi/qa/qa-bank.json'], {
      stdio: ['ignore', 'pipe', 'inherit'],
      maxBuffer: 32000000,
    }),
  );
  const prior = new Map(old.map((x) => [x.id, x]));
  for (const row of qa) {
    const other = prior.get(row.id);
    if (!other || digest(other) !== digest(row))
      changes.push({ id: row.id, module: row.moduleNameVi, state: other ? 'changed' : 'new' });
    prior.delete(row.id);
  }
  for (const row of prior.values()) changes.push({ id: row.id, module: row.moduleNameVi, state: 'removed' });
  if (changes.length && !process.env.KB_REVIEWED) errors.push('Changed QA requires editorial and source review.');
}
if (getQaAnswerEvidenceRows().length !== getQaAnswerEvidence().length) errors.push('Stale annotations');
const ids = new Set(qa.map((r) => r.id));
for (const row of read('qa/evidence-relations'))
  if (row.qaIds.some((x) => !ids.has(x))) errors.push('Missing reference ' + row.id);
const categories = [
  'Mục đích',
  'Điều kiện',
  'Hướng dẫn',
  'Quy tắc',
  'Validation',
  'Công thức',
  'Quyền',
  'Cấu hình',
  'Vòng đời',
  'Ngoại lệ',
  'Xử lý lỗi',
  'Liên phân hệ',
  'Nguồn',
  'Đồng bộ',
  'Chống trùng',
  'Giới hạn',
  'Audit log',
  'Lịch sử',
];
const evidence = new Map();
function add(module, key, ref) {
  if (!module) return;
  const id = normalizeVi(module);
  if (!evidence.has(id))
    evidence.set(
      id,
      categories.map(() => []),
    );
  evidence.get(id)[key].push(ref);
}
for (const [file, k] of [
  ['permissions/index', 6],
  ['settings/options', 7],
  ['lifecycles/index', 8],
  ['troubleshooting/errors', 10],
  ['flows/creation-flows', 12],
  ['features/automations', 11],
  ['features/screens', 2],
  ['rules/index', 3],
]) {
  for (const r of read(file)) {
    const label = r.moduleNameVi || r.featureGroupVi;
    add(label, k, r.id);
    if (k === 3) add(label, r.category === 'validation' ? 4 : 5, r.id);
  }
}
for (const flow of read('business-graph').flows) add(flow.moduleVi, 11, flow.id);
const lex = [
  /mục đích|dùng để|giúp gì/,
  /điều kiện|chỉ khi|yêu cầu/,
  /cách |bước |hướng dẫn/,
  /quy tắc/,
  /hợp lệ|bắt buộc/,
  /công thức|cách tính/,
  /phân quyền|có quyền/,
  /cấu hình|cài đặt/,
  /trạng thái/,
  /ngoại lệ|trừ khi/,
  /báo lỗi|xử lý lỗi/,
  /liên phân hệ|liên kết/,
  /nguồn|tạo từ/,
  /đồng bộ/,
  /trùng/,
  /giới hạn|tối đa/,
  /nhật ký truy cập|audit log/,
  /lịch sử/,
];
for (const row of qa) {
  const content = (row.questionType + ' ' + row.questionVi + ' ' + row.answerVi).toLowerCase();
  lex.forEach((re, k) => {
    if (re.test(content)) add(row.moduleNameVi, k, row.id);
  });
}
const table = (head, rows) =>
  [
    '| ' + head.join(' | ') + ' |',
    '|' + head.map(() => '---').join('|') + '|',
    ...rows.map((r) => '| ' + r.join(' | ') + ' |'),
  ].join('\n');
const matrix = modules.map((m) => {
  const refs = evidence.get(normalizeVi(m.nameVi)) ?? categories.map(() => []);
  return {
    module: m.nameVi,
    subfeatures: m.subFeaturesVi,
    refs,
    coverage: refs.map((a) => (a.length ? 'P' : '0')),
  };
});
const verified = [
  ['Quỹ', 'Đề nghị hủy phiếu hoàn thành và kỳ thanh toán', 'fund.receipt.request, fund.payment.request'],
  ['Kho', 'Trạng thái khi xác nhận hoặc từ chối yêu cầu hủy', 'stock.in.request, stock.out.request'],
  ['Lương web', 'Sáu ô công OT chỉ đọc', 'vi-9126, vi-9483'],
  ['Đơn bán', 'Quyền, trạng thái, kho và cập nhật công nợ', 'order.cancel.sale'],
  ['Đơn mua', 'Quyền và trạng thái. Nhập đủ cần review', 'order.cancel.purchase'],
  ['Khách hàng', 'Giao diện trường văn bản và lựa chọn', 'field.account.values'],
  ['KiotViet', 'Hóa đơn bán lẻ, không kết luận về mọi loại trả hàng', 'kiot.invoice.returns'],
];
const coverageText = [
  '# Độ phủ kiến thức',
  'Phạm vi KB gồm ' +
    modules.length +
    ' nhóm, ' +
    matrix.reduce((s, m) => s + m.subfeatures.length, 0) +
    ' mục con, ' +
    qa.length +
    ' hỏi đáp, ' +
    getPlaybookSections().length +
    ' phần cẩm nang.',
  'V là đã đối chiếu trong phạm vi ghi rõ. P là có dấu hiệu nhưng chưa kiểm đủ. 0 là chưa có dữ liệu gắn đúng nhãn trong phép đo. ? là chưa thể xác minh. N/A chỉ dùng khi có căn cứ không áp dụng. Không xem tên thư mục là tính năng đã nghiệm thu.',
  '## V · Phạm vi đã đối chiếu trực tiếp',
  table(['Phạm vi', 'Giới hạn', 'Mã'], verified),
  '## Ma trận theo đúng nhãn phân hệ',
  'Đối chiếu tên chuẩn hóa, ID quy tắc, quyền, màn hình, luồng, cấu hình và tín hiệu văn bản. Màn hình chỉ là chỉ dấu hướng dẫn. Một nhãn tổng hợp khác tên có thể không được tính. Không cộng điểm từ số câu hỏi.',
  table(
    ['Phân hệ', ...categories],
    matrix.map((m) => [m.module, ...m.coverage]),
  ),
  '## Kiểm kê mã nguồn',
  'Các nhóm dưới đây có trạng thái ? cho tới khi ánh xạ được sang từng chức năng. Chi tiết và ID bằng chứng ở coverage.json.',
  ...Object.entries(inventory).map(
    ([s, v]) =>
      s +
      ' — ' +
      (v
        ? v.files + ' tệp trong ' + Object.keys(v.groups).length + ' nhóm đường dẫn. Mốc ' + v.head + '.'
        : 'Không có checkout.'),
  ),
].join('\n\n');
write('KNOWLEDGE_COVERAGE.md', coverageText + '\n');
write('coverage.json', JSON.stringify({ inventory, categories, matrix, changes, errors }, null, 2) + '\n');
write('response.schema.json', JSON.stringify(responseJsonSchema, null, 2) + '\n');
console.log(JSON.stringify({ qa: qa.length, modules: modules.length, changes, errors }));
if (errors.length) process.exitCode = 1;
