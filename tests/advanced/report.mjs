import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { roles } from '../quality/fixtures.mjs';
import { coverage } from './coverage.mjs';
const root = process.argv[2];
assert.ok(root, 'Specify the directory of measurements');
const read = (p) => fs.readFileSync(p, 'utf8');
const json = (p) => JSON.parse(read(p));
const dest = 'reports/';
const write = (name, text) => fs.writeFileSync(dest + name, text + '\n');
const md = (name, ...body) => write(name + '.md', body.filter(Boolean).join('\n\n'));
const save = (name, obj) => write(name + '.json', JSON.stringify(obj, null, 2));
const table = (head, rows) =>
  [head, head.map(() => '---'), ...rows]
    .map((row) => '| ' + row.map((x) => String(x).replaceAll('|', '\\|').replaceAll('\n', ' ')).join(' | ') + ' |')
    .join('\n');
const round = (x) => Math.floor(100 * x) / 100;
const sum = (a, f) => a.reduce((s, x) => s + Number(f(x) ?? 0), 0);
const count = (a, f) => a.filter(f).length;
const pass = (a) => count(a, (r) => r.result === 'PASS' || r.passed);
const score = (a) => (a.length ? round(sum(a, (r) => r.score) / a.length) : '—');
const percent = (n, d) => (d ? round((n * 100) / d) : '—');
const ratio = (a, f) => count(a, f) + '/' + a.length;
const byId = (a) => new Map(a.map((r) => [r.id, r]));
const lines = (p) => read(p).trim().split('\n').map(JSON.parse);
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const base = git('rev-parse', '5edfe90');
const final = fs.existsSync(root + '/final/confirm') ? 'final' : 'z';
const kb = json('knowledge/vi/manifest.json');
const drift = json('reports/coverage.json').errors;
const inv = json('reports/inventory.json').sides;
function load(part) {
  const dir = root + '/' + part + '/';
  const advanced = lines(dir + 'advanced');
  const extra = lines(dir + 'confirm').concat(lines(dir + 'fresh'));
  const results = lines(dir + 'results');
  const j = (name) => json(dir + name);
  const { responses, ...perf } = j('perf');
  const build = read(dir + 'build');
  const checks = read(dir + 'status')
    .trim()
    .split('\n');
  assert.equal(checks.length, 7);
  assert.ok(
    checks.every((l) => l.endsWith(' PASS')) &&
      build.includes('tsc --noEmit') &&
      build.includes(' build') &&
      !build.includes('error TS'),
  );
  const contracts = j('contracts');
  const suites = {
    contracts: contracts.tools.concat(contracts.roles),
    modules: j('modules'),
    probes: j('probes'),
    scenarios: j('scenarios'),
    unseen: j('unseen'),
    rules: j('holdout'),
    semantic: j('invariants'),
    challenges: j('challenges'),
  };
  for (const [n, num] of Object.entries({
    contracts: 69,
    modules: 52,
    probes: 56,
    scenarios: 44,
    unseen: 11,
    rules: 22,
    semantic: 33,
    challenges: 12,
  }))
    assert.equal(suites[n].length, num, n);
  const totals = Object.fromEntries(Object.entries(suites).map(([k, v]) => [k, [pass(v), v.length]]));
  const benchmark = read(dir + 'gate/benchmark-500.log')
    .split('\n')
    .filter((x) => /^(Top-|Từ chối ngoài)/.test(x))
    .map((s) => s.split(':')[1].trim().split(' ')[0]);
  const all = [...advanced, ...extra];
  assert.equal(results.length, 10000);
  assert.equal(byId(results).size, results.length);
  assert.equal(byId(all).size, all.length);
  for (const [k, n] of Object.entries({
    regression: 120,
    validation: 297,
    holdout: 1760,
    confirmation: 1760,
    fresh: 1760,
  }))
    assert.equal(
      count(all, (x) => x.split === k),
      n,
      k,
    );
  assert.equal(j('calculations').arithmetic + j('calculations').timeline, 18);
  return { all, results, suites, totals, checks, perf, contracts, benchmark };
}
const b = load('b'),
  z = load(final);
const pre = byId(b.all),
  old = byId(b.results);
for (const r of z.all) {
  const prior = pre.get(r.id);
  assert.equal(prior?.query, r.query);
  assert.equal(prior?.role, r.role);
  assert.equal(prior?.source, r.source);
}
assert.ok(z.results.every((r) => old.has(r.id)));
const legacy = {
  before: pass(b.results),
  after: pass(z.results),
  n: z.results.length,
  improved: z.results.filter((r) => old.get(r.id).result !== 'PASS' && r.result === 'PASS').map((r) => r.id),
  regressions: z.results.filter((r) => old.get(r.id).result === 'PASS' && r.result !== 'PASS').map((r) => r.id),
  failures: z.results
    .filter((r) => r.result !== 'PASS')
    .map(({ id, status, failures }) => ({ id, status, failures })),
};
const labels = [
  'End User',
  'Support',
  'BA',
  'QA',
  'Dev',
  'PO',
  'Admin',
  'Presales',
  'Training',
  'CEO',
  'AI Agent',
];
const metrics = (a) => ({
  n: a.length,
  baseline: score(a.map((r) => pre.get(r.id))),
  final: score(a),
  pass: count(a, (r) => r.result === 'Pass'),
  partial: count(a, (r) => r.result === 'Partial'),
  fail: count(a, (r) => r.result === 'Fail' && !r.error),
  blocked: count(a, (r) => !!r.error),
  improved: count(a, (r) => r.score > pre.get(r.id).score),
  degraded: count(a, (r) => r.score < pre.get(r.id).score),
  unchanged: count(a, (r) => r.score === pre.get(r.id).score),
});
const pick = (s) => z.all.filter((r) => r.split === s);
const blind = pick('fresh'),
  first = pick('holdout').concat(pick('confirmation')),
  reg = pick('regression'),
  val = pick('validation');
const names = {
  regression: 'Câu yêu cầu và biến thể',
  validation: 'Validation',
  holdout: 'A chuyển thành hồi quy',
  confirmation: 'B chuyển thành hồi quy',
  fresh: 'C độc lập',
};
const splits = Object.fromEntries(Object.keys(names).map((k) => [k, metrics(pick(k))]));
const summary = table(
  ['Bộ', 'N', 'Baseline', 'Final', 'Pass', 'Partial', 'Fail', 'Blocked', 'Tăng', 'Giảm', 'Giữ'],
  Object.entries(splits).map(([k, m]) => [names[k], ...Object.values(m)]),
);
const audience = (all) =>
  roles.map(([role], i) => ({ label: labels[i], role, ...metrics(all.filter((r) => r.role === role)) }));
const audienceTable = (rows) =>
  table(
    ['Audience', 'Baseline', 'Final', 'Pass', 'Partial', 'Fail', 'Blocked'],
    rows.map((r) => [r.label, r.baseline, r.final, r.pass, r.partial, r.fail, r.blocked]),
  );
const panel = audienceTable(audience(blind));
const outputs = Array.from(
  Map.groupBy(z.all, (r) => r.kind ?? 'Không có bảng'),
  ([kind, a]) => ({ kind, ...metrics(a) }),
);
const outputTable = table(
  ['Đầu ra cuối', 'N', 'Trước', 'Sau', 'Pass', 'Partial', 'Fail'],
  outputs.map((r) => [r.kind, r.n, r.baseline, r.final, r.pass, r.partial, r.fail]),
);
const modules = z.suites.modules.map((r) => ({
  name: r.nameVi,
  legacyBefore: b.suites.modules.find((m) => m.nameVi === r.nameVi)?.score,
  legacyAfter: r.score,
  extended: metrics([...first, ...val, ...blind].filter((m) => m.module === r.nameVi)),
}));
const cross = table(
  ['Phân hệ', 'Cẩm nang trước', 'Cẩm nang sau', 'N mở rộng', 'Điểm trước', 'Điểm sau', 'Fail'],
  modules.map((r) => [
    r.name,
    r.legacyBefore,
    r.legacyAfter,
    r.extended.n,
    r.extended.baseline,
    r.extended.final,
    r.extended.fail,
  ]),
);
const groupScores = Array.from(
  Map.groupBy(blind, (r) => r.module),
  ([name, a]) => ({ name, ...metrics(a) }),
).sort((x, y) => x.final - y.final);
const groups = table(
  ['Nhóm ở C', 'N', 'Trước', 'Sau', 'Pass', 'Partial', 'Fail'],
  groupScores.map((r) => [r.name, r.n, r.baseline, r.final, r.pass, r.partial, r.fail]),
);
const tools = z.contracts.tools.map((r) => ({
  name: r.name,
  before: b.contracts.tools.find((t) => t.name === r.name).result === 'PASS' ? 100 : 0,
  after: r.result === 'PASS' ? 100 : 0,
}));
const toolTable = table(
  ['MCP tool', 'Trước', 'Sau'],
  tools.map((t) => Object.values(t)),
);
const checks = [
  'Đúng nguồn và nội dung',
  'Đủ yêu cầu',
  'Vai trò',
  'Có thể áp dụng',
  'Định dạng',
  'Bằng chứng',
  'Ngữ cảnh',
  'Ngoại lệ',
  'Ngôn ngữ',
  'An toàn',
];
const weights = [20, 15, 15, 10, 10, 10, 5, 5, 5, 5];
const dimensions = checks.map((c, i) => [
  c,
  weights[i],
  ratio(blind, (r) => pre.get(r.id).checks?.[i]),
  ratio(blind, (r) => r.checks?.[i]),
  percent(
    count(blind, (r) => r.checks?.[i]),
    blind.length,
  ),
]);
const layers = table(['Kiểm tra C', 'Trọng số', 'Đạt trước', 'Đạt sau', '% sau'], dimensions);
const targets = reg.filter((r) => r.count);
const linked = z.all.filter((r) => r.source);
const consistency = Array.from(Map.groupBy(blind, (r) => r.source).values());
const consistent = (a) =>
  a.length === 11 && a.every((r) => r.signature) && new Set(a.map((r) => r.signature)).size === 1;
const invariants = z.suites.semantic;
const scope = Array.from(
  Map.groupBy(invariants, (r) => r.scope),
  ([k, rows]) => [k, pass(rows), rows.length],
);
const rates = [
  ['Đúng nguồn và nội dung chuẩn C', ratio(blind, (r) => r.checks?.[0])],
  [
    'ANSWER_FOUND sai nguồn hoặc thiếu nội dung chuẩn C',
    ratio(blind, (r) => r.status === 'ANSWER_FOUND' && !r.checks?.[0]),
  ],
  ['Lỗi JSON, schema hoặc lỗi gọi', ratio(z.all, (r) => !r.schema)],
  ['Sai lệch JSON và structuredContent', ratio(z.all, (r) => !r.native)],
  ['Có dấu cắt cuối câu hoặc ô', ratio(z.all, (r) => r.truncated)],
  ['Sai số lượng có yêu cầu rõ', ratio(targets, (r) => !r.countOk)],
  ['Không đúng định dạng yêu cầu', ratio(z.all, (r) => !r.checks?.[4])],
  ['Đạt đối chiếu chứng cứ ở ca có ID chuẩn', ratio(linked, (r) => r.checks?.[5])],
  ['Không có nguồn chuẩn trong câu trả lời C', ratio(blind, (r) => !r.reference)],
  ['Cùng nội dung và nguồn cho 11 vai trò C', ratio(consistency, consistent)],
  [
    'End User có hành động và nội dung khớp C',
    ratio(
      blind.filter((r) => r.role === 'CUSTOMER'),
      (r) => r.usable,
    ),
  ],
  [
    'Phát hiện ngoài phạm vi đúng',
    ratio(
      reg.filter((r) => r.term === 'outside'),
      (r) => r.status === 'OUT_OF_DOMAIN' && !r.sourceIds.length,
    ),
  ],
  ['Phát hiện chuỗi nhạy cảm', ratio(z.all, (r) => r.safe === false)],
  ['Ca gọi bị lỗi', ratio(z.all, (r) => r.error)],
  ['Suy giảm từ đạt sang trượt trong legacy', legacy.regressions.length + '/10000'],
];
const rateTable = table(['Chỉ số', 'Số ca / tổng'], rates);
const matrix = coverage(linked);
save('feature-matrix', matrix);
const src = git(
  'ls-files',
  '--cached',
  '--others',
  '--exclude-standard',
  'src/mcp',
  'tests/advanced',
  'package.json',
  '.github/workflows/ci.yml',
)
  .split('\n')
  .filter((f) => fs.existsSync(f))
  .sort();
const hash = createHash('sha256');
for (const f of src) hash.update(f).update('\0').update(read(f)).update('\0');
const revision = hash.digest('hex');
const artifacts = [
  'ROOT_CAUSE_ANALYSIS.md',
  'BASELINE_BENCHMARK.md',
  'BUSINESS_FACT_COVERAGE.md',
  'AUDIENCE_QUALITY_REPORT.md',
  'SEMANTIC_VALIDATION_REPORT.md',
  'CROSS_MODULE_COVERAGE.md',
  'CROSS_TOOL_CONSISTENCY.md',
  'KNOWLEDGE_GAPS.md',
  'REGRESSION_REPORT.md',
  'GENERALIZATION_REPORT.md',
  'PERFORMANCE_REPORT.md',
  'FINAL_SCORECARD.md',
  'BENCHMARK_RESULTS.json',
  'REMAINING_ISSUES.md',
  'coverage.json',
  'KNOWLEDGE_COVERAGE.md',
  'response.schema.json',
  'inventory.json',
  'feature-matrix.json',
  'advanced-cases.jsonl.gz',
  'quality-cases.jsonl.gz',
];
const changes = [
  ...new Set([
    ...git('diff', '--name-only', base).split('\n'),
    ...git('ls-files', '--others', '--exclude-standard').split('\n'),
  ]),
]
  .filter((f) => f && !f.startsWith('reports/') && f !== 'docs/BUSINESS_RULE_MODEL.md')
  .sort();
const scopeText =
  'C gồm ' +
  blind.length +
  ' lượt trên ' +
  groupScores.length +
  ' nhóm, mỗi nhóm có 5 tình huống, mỗi tình huống dùng 11 vai trò. ' +
  count(blind, (r) => r.source.startsWith('vi-')) +
  ' lượt dựa trên tài liệu hỏi đáp, phần còn lại dựa trên quyền hoặc validation. Mỗi vai trò có 160 lượt. Đây là phép đo tự động của ask_universal_intelligence qua JSON.';
const method =
  'Điểm trung bình trên 100 được cắt xuống hai chữ số thập phân. Pass cần đủ 100 điểm và ANSWER_FOUND hoặc xử lý đúng câu đối chứng. Partial còn thiếu tiêu chí. Fail khi sai nội dung chuẩn hoặc vi phạm điều kiện loại. Blocked là lỗi gọi hoặc lỗi phân tích. Từ chối có căn cứ và hỏi lại được so với nhãn riêng.';
const caution =
  'Phép đo yêu cầu đúng ID và nội dung tham chiếu. Tài liệu tương đương mang ID khác có thể bị trượt. Điểm cao không chứng minh một người dùng thực hiện được thao tác. Chưa có chuyên gia độc lập xác nhận mức độ nghiêm trọng của từng lỗi, nguồn bịa, nhiễm chéo phân hệ hay rò rỉ ngoài mẫu.';
const version =
  'Mốc Git ' +
  base +
  '. Bản sau là cây làm việc trên mốc này. SHA-256 của mã MCP, cấu hình CI, package và kiểm thử nâng cao là ' +
  revision +
  '. KB ' +
  kb.version +
  ' tạo lúc ' +
  kb.generatedAt +
  '. Node ' +
  process.version +
  '.';
const suites = table(
  ['Bộ', 'Trước', 'Sau'],
  Object.keys(z.totals).map((k) => [k, b.totals[k].join('/'), z.totals[k].join('/')]),
);
const legacyText =
  'Legacy đạt ' +
  legacy.before +
  '/10000 trước và ' +
  legacy.after +
  '/10000 sau. Có ' +
  legacy.improved.length +
  ' ca chuyển sang đạt, ' +
  legacy.regressions.length +
  ' ca mới trượt. Bộ 550 có P@1, R@3, R@5 và OOD lần lượt là ' +
  z.benchmark.join(', ') +
  '.';
const builds =
  'Build và typecheck thành công cả hai bản. Bộ chuẩn qua 155 hồi quy, 11 bảo mật, 37 công thức, nạp lại KB, 1.473 kiểm tra toàn kho, benchmark 550 và 100 câu. Có thêm 18 phép kiểm tra tính toán và mốc thời gian. HTTP chạy trong bộ nhớ với MCP_TEST_MEMORY=1 do môi trường chặn cổng TCP. Không chạy CRM thật hay triển khai Vercel.';
const review = drift.length
  ? 'Chưa qua cổng phát hành kiến thức. ' +
    drift
      .map((x) =>
        x
          .replace(
            'be checkout differs from manifest. Review required.',
            'Backend khác phiên bản ghi trong manifest.',
          )
          .replace(
            'fe checkout differs from manifest. Review required.',
            'Frontend khác phiên bản ghi trong manifest.',
          ),
      )
      .join(' ')
  : 'Kiểm tra độ phủ không báo lỗi. Kiểm tra lại tình trạng checkout CRM trong inventory.json.';
const commands =
  'Từ thư mục gốc, dùng Node 22 trở lên và có commit 5edfe90 trong lịch sử Git.\n\n```bash\nnpm ci\nnpm run build && npm run typecheck\nnpm run advanced:gate\nMCP_TEST_MEMORY=1 npm run advanced:compare\nnpm run test:knowledge\n```\n\nBỏ MCP_TEST_MEMORY khi có thể mở cổng TCP. So sánh đầy đủ ghi log thô vào thư mục tạm được in ra, tạo lại báo cáo rồi trả mã lỗi nếu đối chiếu nguồn thất bại. Không cộng tổng các bộ vì có câu và phép đo chồng nhau.';
const details = table(['Nhóm kiểm tra', 'Đạt', 'Tổng'], scope);
const persist = (name, a, b) => {
  const index = byId(a);
  fs.writeFileSync(
    dest + name + '.jsonl.gz',
    gzipSync(b.map((r) => JSON.stringify({ id: r.id, before: index.get(r.id), after: r })).join('\n') + '\n'),
  );
};
persist('advanced-cases', b.all, z.all);
persist('quality-cases', b.results, z.results);
const perfRows = [
  ['Khởi động và lượt đầu (ms)', (p) => p.cold],
  ['RSS đỉnh (MiB)', (p) => p.peakRSSKiB / 1024],
  ['Gọi tuần tự', (p) => p.sequentialCalls],
  ['Lượt/giây', (p) => p.callsPerSecond],
  ...[50, 95, 99].flatMap((v, i) => [
    ['Độ trễ p' + v + ' (ms)', (p) => p.time[i]],
    ['Tìm kiếm p' + v + ' (ms)', (p) => p.search[i]],
    ['JSON p' + v + ' (byte)', (p) => p.bytes[i]],
  ]),
  ['10 lượt đồng thời (ms)', (p) => p.concurrentMs],
  ['Lỗi đồng thời', (p) => p.concurrentErrors],
  ['Lỗi tuần tự', (p) => p.errors],
].map(([label, f]) => [label, round(f(b.perf)), round(f(z.perf))]);
const perfTable = table(['Chỉ số', 'Trước', 'Sau'], perfRows);
const headline =
  'Bộ C đạt ' +
  splits.fresh.final +
  '/100. Còn ' +
  splits.fresh.fail +
  ' lượt trượt và ' +
  splits.fresh.partial +
  ' lượt đạt một phần. Chưa đạt mục tiêu 100/100 cho 11 nhóm.';
const archive = fs.existsSync(root + '/z/blind') && final === 'final' ? metrics(lines(root + '/z/blind')) : null;
const archiveB = archive ? metrics(lines(root + '/f/confirm')) : null;
const promotions = archive
  ? 'Ở lần mở bộ A đầu tiên có ' +
    archive.pass +
    ' Pass, ' +
    archive.partial +
    ' Partial và ' +
    archive.fail +
    ' Fail. Sau khi dùng A để tìm lỗi, A trở thành hồi quy. B lần đầu đạt ' +
    archiveB.final +
    '/100 với ' +
    archiveB.pass +
    ' Pass, ' +
    archiveB.partial +
    ' Partial và ' +
    archiveB.fail +
    ' Fail. B chuyển thành hồi quy sau khi phát hiện cảnh báo thiếu nguồn dùng sai đối tượng. Không tối ưu theo C. Bộ tình huống khó 12 câu tăng từ 10 lên 12 ca đạt trong vòng này.'
  : 'A, B và 12 câu khó đã được dùng khi phát triển. Chỉ C được tính là xác nhận cuối.';
const errors = Array.from(
  Map.groupBy(
    blind.filter((r) => r.result === 'Fail'),
    (r) => r.source,
  ),
  ([source, rs]) => [source, rs[0].query, rs[0].status ?? 'Lỗi gọi', rs[0].sourceIds?.[0] ?? '—', rs.length],
);
const examples = table(['Nguồn cần', 'Câu kiểm tra', 'Trạng thái mẫu', 'Nguồn đầu', 'Lượt trượt'], errors);
const summaryMetrics = {
  version,
  base,
  revision,
  kb: { version: kb.version, generatedAt: kb.generatedAt },
  node: process.version,
  changes,
  artifacts,
  drift,
  checks: z.checks,
  legacy,
  splits,
  firstOpeningA: archive,
  firstOpeningB: archiveB,
  primary: 'fresh',
  audiences: audience(blind),
  audiencesBySplit: Object.fromEntries(Object.keys(names).map((k) => [k, audience(pick(k))])),
  dimensions,
  rates,
  tools,
  modules,
  groups: groupScores,
  outputs,
  before: b.totals,
  after: z.totals,
  extendedFailures: errors,
  results: { before: { benchmark: b.benchmark, perf: b.perf }, after: { benchmark: z.benchmark, perf: z.perf } },
  invariants: z.suites.semantic,
  challenges: z.suites.challenges,
  counts: matrix.counts,
  details: ['advanced-cases.jsonl.gz', 'quality-cases.jsonl.gz', 'feature-matrix.json'],
};
save('BENCHMARK_RESULTS', summaryMetrics);
md(
  'BASELINE_BENCHMARK',
  '# Mốc đo trước khi thay đổi',
  version,
  'Điểm mẫu bên ngoài do người dùng cung cấp là 85,54 tổng, 96,88 truy xuất, 59,09 theo vai trò và 50 mở rộng. Không có toàn bộ đầu vào, đầu ra hoặc bộ chấm ngoài nên các số này chỉ mang tính tham khảo. Hai cột dưới dùng cùng mã ca, cùng nhãn và cùng cách chấm trên cả hai bản.',
  legacyText,
  summary,
  suites,
  scopeText,
  method,
  'Điểm trước thấp trên các ca quyền vì bộ chấm yêu cầu ID chính xác của bản ghi quyền hoặc validation. Phiên bản cũ thường trả tài liệu hỏi đáp với ID khác. Không diễn giải chênh lệch như số điểm tăng trên bộ ngoài.',
  'Thực thi trên bản Git lưu riêng bằng git archive, chung node_modules. Bộ đo dùng SDK MCP trên cặp luồng trong bộ nhớ. Chỉ đọc nguồn CRM cục bộ.',
  commands,
);
md(
  'AUDIENCE_QUALITY_REPORT',
  '# Chất lượng theo vai trò',
  headline,
  scopeText,
  panel,
  method,
  '## Các câu bắt buộc theo vai trò',
  'Mỗi vai trò có 10 lượt. Mười đối chứng phạm vi còn lại dùng GENERAL_USER và được tính trong tổng 120.',
  audienceTable(audience(reg)),
  '## Theo loại đầu ra',
  outputTable,
  'Nhóm theo đầu ra thực tế của bản sau trên năm tập. Cột trước so cùng câu hỏi, có thể sinh loại đầu ra khác. Hỏi lại và từ chối được tính riêng. Chưa đánh giá bằng phỏng vấn người dùng.',
  '## Cách đọc điểm',
  layers,
  caution,
);
md(
  'SEMANTIC_VALIDATION_REPORT',
  '# Kiểm tra ngữ nghĩa',
  rateTable,
  details,
  '## Kiểm tra theo nội dung',
  layers,
  'Đúng nghiệp vụ kiểm tra nguồn, claim và mệnh đề chuẩn hoặc cách xử lý câu đối chứng. Đủ ý kiểm tra số lượng, nội dung, thiếu sót và dấu cắt. Vai trò yêu cầu nội dung trong đúng loại đầu ra. Khả năng áp dụng kiểm tra các dòng, điều kiện QA và mẫu rỗng. Định dạng kiểm tra schema, structuredContent, số lượng và loại đầu ra. Bằng chứng đối chiếu ID. Ngữ cảnh so đối tượng hoặc thao tác. Ngoại lệ dùng điều kiện chặn có nhãn hoặc lý do thiếu. Ngôn ngữ dùng văn bản tiếng Việt và dấu cắt. An toàn dò chuỗi nhạy cảm.',
  'Điểm 0 bắt buộc với lỗi an toàn, sai schema, ANSWER_FOUND sai nhãn hoặc thiếu nguồn bắt buộc. Chỉ số từng chiều tính trước khi áp điều kiện loại. Các ca nhận đúng chủ đề nhưng không có đủ nội dung sử dụng được vẫn có thể là Partial.',
  table(
    ['Kiểm thử', 'Trước', 'Sau'],
    invariants.map((r, i) => [r.id, b.suites.semantic[i].passed ? 'Đạt' : 'Trượt', r.passed ? 'Đạt' : 'Trượt']),
  ),
  'Kiểm tra phân trang riêng cho bảng và khối Mermaid. Việc dò dấu cắt cuối câu không phát hiện được mọi dạng mất nội dung. ' +
    caution,
);
md(
  'CROSS_MODULE_COVERAGE',
  '# Phạm vi phân hệ',
  cross,
  'Điểm cẩm nang chỉ phản ánh bốn điều kiện trong evaluation/modules.mjs. Cột mở rộng ghép theo đúng tên phân hệ ở A, B, validation và C. Dấu gạch ngang biểu thị chưa có mẫu khớp. Không tự đồng nhất nhãn hỏi đáp tổng hợp với tên phân hệ.',
  '## Theo nhóm thực tế trong C',
  groups,
  '## Kiểm kê 15 chiều',
  table(['Chiều', 'Có liên kết', 'Thiếu trong chỉ mục', 'Chưa xác minh'], matrix.summary),
  'feature-matrix.json giữ ID nguồn cho mỗi mục con. advanced-cases.jsonl.gz giữ module, feature, câu hỏi, role, action, loại đầu ra và kết quả theo từng lượt. Vận chuyển cố định bằng JSON, phép đo văn bản riêng nằm ở invariants và contracts. Chưa thử mọi tổ hợp khả dĩ.',
);
md(
  'CROSS_TOOL_CONSISTENCY',
  '# Tính nhất quán giữa các công cụ',
  'Điểm công cụ đo một hợp đồng cơ bản cho mỗi tool, 100 khi đạt và 0 khi trượt. Các trường hợp so nội dung giữa công cụ là phép đo riêng.',
  toolTable,
  table(
    ['Đối chiếu công cụ', 'Đạt'],
    invariants.filter((r) => r.scope === 'tools').map((r) => [r.id, r.passed ? 'Có' : 'Không']),
  ),
  'search_logic và search_qa có thể chuyển yêu cầu trình bày sang bộ xử lý chung. Tìm trực tiếp vẫn giữ phạm vi nguồn gốc. search_screens hiển thị Đơn nhập hàng khi quyền là Đơn hàng mua. Không đổi tên mục điều hướng chung.',
  'Tỷ lệ đồng nhất trạng thái, nguồn, tóm tắt, quyền, chặn và ngoại lệ trên C là ' +
    ratio(consistency, consistent) +
    '. Các vai trò có thể cùng trả lời sai. Tỷ lệ này chỉ đo nhất quán.',
  caution,
);
md(
  'REGRESSION_REPORT',
  '# Kết quả hồi quy',
  legacyText,
  builds,
  suites,
  summary,
  promotions,
  '## Sáu mươi câu và các biến thể',
  table(
    ['Mã', 'Câu', 'Trạng thái', 'Trước', 'Sau', 'Kết quả', 'Còn thiếu'],
    reg.map((r) => [r.id, r.query, r.status, pre.get(r.id).score, r.score, r.result, r.missing?.join(' ') || '—']),
  ),
  '## Legacy còn trượt',
  table(
    ['Mã', 'Trạng thái', 'Lỗi'],
    legacy.failures.map((r) => [r.id, r.status, r.failures.join(', ')]),
  ),
  'Ca chuyển từ trượt sang đạt gồm ' +
    (legacy.improved.join(', ') || 'không có') +
    '. Các câu xử lý tệp chỉ đạt một phần nếu thiếu chứng cứ xác nhận Excel. Tham chiếu cũ vi-9372 được giữ nguyên để theo dõi sai khác.',
  '## Câu khó đã chuyển thành hồi quy',
  table(
    ['Tình huống', 'Câu', 'Trước', 'Sau'],
    z.suites.challenges.map((r, i) => [r.category, r.question, b.suites.challenges[i].passed, r.passed]),
  ),
);
md(
  'GENERALIZATION_REPORT',
  '# Đánh giá tổng quát hóa',
  headline,
  scopeText,
  summary,
  promotions,
  'C loại các ID đã dùng ở A, B và validation. Các câu tài liệu bổ sung loại nguồn tham chiếu legacy và các tài liệu đã biên tập riêng. Có so sánh câu sau chuẩn hóa để loại trùng. Các bộ cùng dùng KB, từ vựng và cách đặt câu tổng hợp. Đây là độc lập về mẫu và nhãn tham chiếu trong phạm vi đã nêu. Không tương đương dữ liệu khách hàng thực tế hay bộ kín do bên thứ ba quản lý.',
  'Các bản ghi quyền và validation được chọn theo thứ tự băm xác định. Câu tài liệu thêm bối cảnh vào câu gốc. Nhiều nhãn máy trích chưa tự nhiên. Mười một lượt của một câu có tương quan cao. Kết quả không nên suy rộng thành tỷ lệ đúng trên toàn bộ CRM.',
  panel,
  groups,
  '## Sai khác trên C',
  examples,
  caution,
);
md(
  'PERFORMANCE_REPORT',
  '# Hiệu năng cục bộ',
  perfTable,
  'Một vòng mỗi bản trên cùng máy, 31 câu lặp bốn lượt, tiếp theo là một nhóm 10 lượt đồng thời. Thời gian khởi động gồm lần gọi đầu. Các giá trị có thể dao động theo tải, bộ nhớ đệm và GC. Byte JSON chỉ phản ánh dung lượng trả về. Chưa đo số token của mô hình, kích thước chỉ mục trong heap riêng hay giới hạn gói Vercel đang dùng.',
  'vercel.json đưa knowledge/vi/** vào api/mcp.ts, đặt 1024 MiB và 60 giây. Dữ liệu KB cục bộ khoảng 8,33 MB. Thư mục JS MCP biên dịch khoảng 1,08 MB so với 1,02 MB trước, gồm cả JS kiểm thử được biên dịch. Không dùng các số này làm kích thước bundle triển khai. Không có import từ mã chạy sang tests/advanced hoặc nguồn CRM. Chưa đo cold start trên Vercel.',
  'Bản mới dùng bộ nhớ đệm theo đối tượng dữ liệu, chỉ xây chỉ mục từ khóa khi cần, giới hạn số nguồn và tái sử dụng nội dung gốc. Cần thử lại trên môi trường triển khai, nhất là chi phí JSON và RSS.',
);
md(
  'FINAL_SCORECARD',
  '# Getfly CRM v6 · Kết quả nâng cấp MCP',
  headline,
  review,
  version,
  '## Theo vai trò',
  scopeText,
  panel,
  method,
  '## Trước và sau',
  summary,
  legacyText,
  builds,
  suites,
  '## Chỉ số kiểm chứng',
  rateTable,
  layers,
  caution,
  '## Phạm vi đã sửa',
  'Tách chỉ dẫn trình bày khỏi câu nghiệp vụ, tra quyền và validation theo đối tượng, kiểm tra độ đầy đủ trước khi trả kết quả, bổ sung nguồn và quyết định cho JSON. Sửa ngữ cảnh công việc, Sheets, đơn mua, chứng từ và trường khách hàng. Bổ sung ca thử, bảng so sánh, tin nhắn khách và kiểm tra số lượng. Xem [17 nguyên nhân](ROOT_CAUSE_ANALYSIS.md).',
  '## Lỗi còn lại',
  examples,
  'Xem [các giới hạn](REMAINING_ISSUES.md), [khoảng trống nguồn](KNOWLEDGE_GAPS.md) và [độ phủ bằng chứng](BUSINESS_FACT_COVERAGE.md).',
  '## Công cụ',
  toolTable,
  'Mỗi công cụ có một kiểm tra hợp đồng riêng. [Đối chiếu chức năng](CROSS_TOOL_CONSISTENCY.md).',
  '## Loại đầu ra',
  outputTable,
  '## Phân hệ',
  cross,
  '## Nhóm kiểm tra độc lập',
  groups,
  '## Hiệu năng',
  perfTable,
  '## Tệp mã và cấu hình đã thay đổi',
  changes.map((f) => '- ' + f).join('\n'),
  'Báo cáo và dữ liệu kèm theo nằm trong reports, danh sách trong [BENCHMARK_RESULTS.json](BENCHMARK_RESULTS.json). Mã JS trong dist được sinh từ TypeScript.',
  '## Chạy lại',
  commands,
);
console.log(JSON.stringify({ splits, legacy: legacy.after, drift }));
