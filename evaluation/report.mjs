import { scoreReport } from './score.mjs';
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { cases } from './cases.mjs';
const dir = process.argv[2];
if (!dir) throw Error('Missing raw results directory');
const read = (file) => fs.readFileSync(dir + '/' + file, 'utf8');
const json = (name) => JSON.parse(read(name + '.json'));
const index = (name) =>
  new Map(
    read(name)
      .trim()
      .split('\n')
      .map((line) => {
        const x = JSON.parse(line);
        return [x.id, x];
      }),
  );
const before = index('base5k'),
  after = index('final5k');

const runs = cases().map((c) => ({ ...c, before: before.get(c.id), after: after.get(c.id) }));
if (runs.some((x) => !x.before || !x.after) || before.size !== 5000 || after.size !== 5000)
  throw Error('Incomplete run');
const write = (file, s) => fs.writeFileSync('reports/' + file, s);
const md = (file, sections) => write(file + '.md', sections.join('\n\n') + '\n');
const table = (head, rows) =>
  [
    '| ' + head.join(' | ') + ' |',
    '|' + head.map(() => '---').join('|') + '|',
    ...rows.map((row) => '| ' + row.join(' | ') + ' |'),
  ].join('\n');
const count = (rows, p) => rows.filter(p).length;
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const pct = (v) => (v == null ? '—' : Math.floor(v * 10000) / 100 + '%');
const stats = (rows, key) => {
  const r = rows.map((x) => x[key]);
  const positive = rows.filter((x) => x.evidence.length).map((x) => x[key]);
  const n = positive.length;
  const ood = rows.filter((x) => x.category === 'ood').map((x) => x[key]);
  const found = r.filter((x) => x.status === 'ANSWER_FOUND');
  const pass = count(r, (x) => x.result === 'PASS');
  const rr = positive.map((x) => (x.rank ? 1 / x.rank : 0));
  const recall = count(positive, (x) => x.rank > 0) / n;
  return {
    n: r.length,
    pass,
    fail: r.length - pass,
    blocked: 0,
    skipped: 0,
    positive: n,
    p1: n ? count(positive, (x) => x.rank === 1) / n : null,
    p5: n ? recall / 5 : null,
    r5: n ? recall : null,
    mrr: n ? sum(rr) / n : null,
    ndcg5: n ? sum(positive.map((x) => (x.rank ? 1 / Math.log2(1 + x.rank) : 0))) / n : null,
    fpr: ood.length ? count(ood, (x) => ['ANSWER_FOUND', 'PARTIAL_ANSWER'].includes(x.status)) / ood.length : null,
    fnr: n ? count(positive, (x) => !['ANSWER_FOUND', 'PARTIAL_ANSWER'].includes(x.status)) / n : null,
    ood: ood.length ? count(ood, (x) => x.status === 'OUT_OF_DOMAIN') / ood.length : null,
    missingEvidence: found.length ? count(found, (x) => !x.ids?.length) / found.length : null,
    provenance: count(r, (x) => x.reasons.includes('unsubstantiated-provenance')),
    invalid: count(r, (x) => !x.valid || x.status === 'INTERNAL_ERROR'),
    missingExcerpt: count(r, (x) => x.factPresent === false),
    businessErrorRate: null,
  };
};
const group = (field) =>
  Object.fromEntries(
    [...new Set(runs.map((r) => r[field]))].map((label) => {
      const rows = runs.filter((x) => x[field] === label);
      return [label, { before: stats(rows, 'before'), after: stats(rows, 'after') }];
    }),
  );
const scores = {
  before: stats(runs, 'before'),
  after: stats(runs, 'after'),
  category: group('category'),
  module: group('module'),
  split: group('split'),
};
const contracts = json('finalcontracts'),
  old = json('contracts-before'),
  probes = json('finalprobes'),
  legacy = json('probes-before'),
  holdout = json('holdout'),
  confirm = json('confirm'),
  independent = json('independent'),
  independentBefore = json('independent-before'),
  release = json('release'),
  endcheck = json('endcheck');
const withoutLabel = (side) =>
  count(runs, (r) => r[side].reasons.every((reason) => reason === 'unsubstantiated-provenance'));
const withoutVerification = { before: withoutLabel('before'), after: withoutLabel('after') };
const performance = [json('baseperf'), json('perf')].map(({ responses, ...metrics }) => metrics);
const pass = (rows) => count(rows, (x) => x.result === 'PASS');
const entries = Object.entries(scores.category);
const groups = table(
  ['Nhóm', 'Ca', 'Đạt trước', 'Đạt sau', 'Trượt sau'],
  entries.map(([k, v]) => [k, v.after.n, v.before.pass, v.after.pass, v.after.fail]),
);
const moduleTable = table(
  ['Nhãn', 'Ca', 'Đạt trước', 'Đạt sau', 'P@1 sau', 'R@5 sau'],
  Object.entries(scores.module).map(([k, v]) => [
    k,
    v.after.n,
    pct(v.before.pass / v.before.n),
    pct(v.after.pass / v.after.n),
    pct(v.after.p1),
    pct(v.after.r5),
  ]),
);
const roles = [...new Set(contracts.roles.map((r) => r.audience))];
const score = (role, data) => sum(data.roles.filter((r) => r.audience === role).map((r) => r.score)) / 4;
const audience = roles.map((role) => {
  const sample = runs.filter((x) => x.category === 'audience' && x.role === role);
  return [
    role,
    score(role, old),
    score(role, contracts),
    stats(sample, 'before').pass,
    stats(sample, 'after').pass,
  ];
});
const byRole = table(['Vai trò', 'Trước /100', 'Sau /100', 'Trước · 100 câu', 'Sau · 100 câu'], audience);
const byTool = table(
  ['Tool', 'Trước /100', 'Sau /100', 'Lỗi trước', 'Lỗi sau'],
  contracts.tools.map((t) => {
    const baseline = old.tools.find((x) => x.name === t.name);
    return [
      t.name,
      baseline.result === 'PASS' ? 100 : 0,
      t.result === 'PASS' ? 100 : 0,
      baseline.failures.join(', '),
      t.failures.join(', '),
    ];
  }),
);
const logs = Object.fromEntries(
  [
    'security-e2e-test',
    'regression-suite',
    'formula-check',
    'smoke-test',
    'knowledge-reload-test',
    'benchmark-500',
    'benchmark',
  ].map((name) => {
    const text = read('finalgate/' + name + '.log');
    if (/^\[FAIL\]|REGRESSION FAIL|GATE FAIL/m.test(text)) throw Error(name);
    return [
      name,
      text
        .split('\n')
        .filter((l) => /ĐẠT|Đạt:|P@1|R@5|MRR|Từ chối ngoài|Độ trễ|GATE PASS|câu và cách hỏi/.test(l))
        .slice(0, 25),
    ];
  }),
);
const evidence = {
  scores,
  performance,
  contracts,
  beforeContracts: old,
  legacy,
  probes,
  holdout,
  confirm,
  modules: json('modules'),
  modulesBefore: json('modules-before'),
  logs,
  independent,
  independentBefore,
  release,
  endcheck,
  withoutVerification,
  benchmarkMisses: read('finalgate/benchmark-500.log')
    .split('\n')
    .filter((l) => /^\[(MISS|R#)/.test(l)),
  failures: runs.filter((x) => x.after.result === 'FAIL'),
  caseFile: 'cases.jsonl.gz',
  verifiedBusinessRate: null,
  aiClient: 'BLOCKED',
  tcp: process.env.MCP_TEST_MEMORY === '1' ? 'BLOCKED' : 'TESTED',
};
scoreReport({ evidence, byTool, byRole, table, md, pass, runs, logs });
write('BENCHMARK_RESULTS.json', JSON.stringify(evidence, null, 2) + '\n');
write('cases.jsonl.gz', gzipSync(runs.map((x) => JSON.stringify(x)).join('\n') + '\n'));
const metrics = table(
  ['Chỉ số', 'Trước', 'Sau'],
  ['p1', 'p5', 'r5', 'mrr', 'ndcg5', 'fpr', 'fnr', 'ood', 'missingEvidence'].map((k) => [
    k,
    pct(scores.before[k]),
    pct(scores.after[k]),
  ]),
);
md('SEARCH_QUALITY_REPORT', [
  '# Chất lượng tìm kiếm',
  '## Kiểm thử độc lập có sẵn · 500 câu nghiệp vụ và 50 câu ngoài miền',
  'Bản gốc 8a453e1 có P@1 492/500 (98,4%), R@5 498/500 (99,6%), MRR 0,9900, OOD 50/50. Gồm 125 kịch bản với bốn cách hỏi. Không dùng số này để suy ra độ đúng của câu trả lời.',
  '## Kết quả sau sửa',
  '~~~text\n' + logs['benchmark-500'].slice(0, 5).join('\n') + '\n~~~',
  '## Các câu chưa đạt Top 1',
  ...evidence.benchmarkMisses.map((s) => '- ' + s),
  '## Bộ kiểm tra mở rộng',
  metrics,
  'Đánh giá ' +
    scores.after.positive +
    ' câu có một ID tham chiếu. P@5 chia số ID đúng cho 5, tính cả ô trống, nên trần là 20% khi chỉ có một nhãn. R@5, MRR và nDCG@5 dùng nhãn nhị phân. FPR là tỷ lệ câu ngoài miền nhận FOUND hoặc PARTIAL. FNR là tỷ lệ câu có ID tham chiếu không nhận hai trạng thái này. OOD đo đúng trạng thái. missingEvidence là tỷ lệ FOUND không kèm ID. Các số phần trăm cắt ở hai chữ số thập phân.',
  'Tìm kiếm hiện dùng từ khóa, cụm từ, tần suất theo tài liệu, từ đồng nghĩa, sửa đảo ký tự có đối chiếu và xếp hạng theo ngữ cảnh. Không dùng embedding. Lỗi còn lại gồm chủ đề trùng từ và kết quả có ý tương đương nhưng khác ID. Một ID đúng chưa chứng minh đủ căn cứ.',
  '## Theo nhóm nghiệp vụ của benchmark 550',
  '```text\n' + logs['benchmark-500'].filter((l) => l.includes('| n=')).join('\n') + '\n```',
  '## Điểm kiểm tra theo nhãn KB',
  moduleTable,
]);
md('AUDIENCE_EVALUATION', [
  '# Kiểm tra theo đối tượng',
  byRole,
  'Hai cột điểm áp dụng 4 luồng chung cho mỗi vai trò. Hủy đơn bán, hủy đơn mua, hàng trả KiotViet và trường khách hàng. Kiểm tra tự động theo thứ tự 30 điểm cho trạng thái và ý chính, 20 cho điều kiện, đối tượng và nguồn, 20 cho hướng dẫn theo vai trò, 15 cho bước thực hiện, 10 cho cấu trúc và độ dài, 5 cho liên kết bằng chứng và ngày đối chiếu. Mốc 100 chỉ có ý nghĩa trong các phép thử này. JSON được yêu cầu rõ cho cả 11 nhóm. Chưa đo khả năng đọc hiểu bằng người dùng thật.',
  'Hai cột cuối đếm ca đạt trên 100 tài liệu khác nhau của từng vai trò. Không dùng để đánh giá chất lượng tư vấn. Mỗi nhóm có bốn mẫu chung, 100 ca riêng và số liệu riêng. Kiểm tra Markdown gồm các vai trò trong regression cũ. Chưa có phiên AI Client thực.',
]);
const resultTable = table(
  ['Mã', 'Kỳ vọng', 'Thực tế', 'Kết quả', 'Nguồn đầu'],
  [...probes, ...holdout].map((x) => [x.id, x.expectedStatus, x.actual, x.result, x.evidence?.[0] ?? '—']),
);
md('REGRESSION_REPORT', [
  '# Hồi quy và bộ xác nhận',
  groups,
  'Tập mở rộng gồm 4.700 tài liệu khác nhau từ kho hiện hữu, 200 tình huống ngoài miền (20 mục đích × 10 đối tượng) và 100 tình huống phân quyền (10 yêu cầu × 10 đối tượng). Các câu có thể trùng nội dung trong index. 200 ca hội thoại tách ngữ cảnh, 200 ca thiếu thông tin cắt phần sau câu. Đây là kiểm thử kỹ thuật. 4.700 đáp án nghiệp vụ chưa được thẩm định độc lập từng câu. Phép thử chỉ kiểm tra trích đoạn, ID, cấu trúc, trạng thái, vai trò và mức xác minh, không thay thế đánh giá nghiệp vụ.',
  table(
    ['Tập', 'Số ca', 'Đạt', 'Trượt'],
    Object.entries(scores.split).map(([k, v]) => [k, v.after.n, v.after.pass, v.after.fail]),
  ),
  'R là 25 câu bắt buộc và 6 câu bổ sung. V là 25 biến thể không dấu. Trước ' +
    pass(legacy) +
    '/56, sau ' +
    pass(probes) +
    '/56. H là mẫu 20 câu viết riêng. Đạt ' +
    pass(holdout) +
    '/20 theo trạng thái và nội dung toàn bộ câu trả lời. Khi đọc riêng tóm tắt H15, phát hiện ưu tiên quy trình gỡ chứng từ không phù hợp. Đã sửa nhận diện động từ hủy ở câu nối tiếp. Mẫu cuối khác gồm 12 câu chấm riêng tóm tắt, đạt ' +
    pass(confirm) +
    '/12. Không dùng lại H để xác nhận bản sửa.',
  'Tất cả ca trước sửa vi phạm ít nhất một tiêu chí. Có ' +
    scores.before.provenance +
    ' ca gắn nhãn đã xác minh cả nguồn và kiểm thử nhưng không có hồ sơ kiểm thử tương ứng. Nếu chỉ bỏ kiểm tra nhãn này, trước đạt ' +
    withoutVerification.before +
    '/5000, sau đạt ' +
    withoutVerification.after +
    '/5000. Không thể diễn giải số 0 là không có câu trả lời đúng.',
  'Tập reserved đã được xem khi phân tích lỗi, vì vậy chỉ còn giá trị hồi quy. Tiêu đề trùng kho và câu gần nguyên văn chiếm tỷ trọng lớn. Một vòng trung gian trượt 13 ca, gồm 11 ca có tiêu đề phân hệ và 2 ca đảo ký tự. Nhận diện tiêu đề đã biết và sửa đảo ký tự khi khớp duy nhất đã xử lý phần lớn. Lần kế tiếp còn Q1584 do dấu nối trong tên phân hệ. Việc sửa tài liệu vi-9483 dựa trên đối chiếu giao diện. Câu đầu dùng làm mốc trích dẫn giữ nguyên.',
  'Bộ 20 câu ngoài các câu hỏi và bí danh có sẵn chấm trực tiếp phần tóm tắt, gồm nghiệp vụ, quyền và ngoài miền. Trước đạt ' +
    pass(independentBefore) +
    '/20, sau đạt ' +
    pass(independent) +
    '/20. Lần đầu kiểm tra thêm 6 câu đạt 5/6 do nhầm phiếu thu với đơn bán đi kèm. Sau khi sửa, 6 câu trở thành hồi quy, đạt ' +
    pass(release) +
    '/6. Bốn câu mới tách riêng cho lần xác nhận cuối, đạt ' +
    pass(endcheck) +
    '/4. Các mẫu do cùng người triển khai thiết kế, chưa có người thẩm định độc lập.',
  table(
    ['Nguồn', 'Câu hỏi mới', 'Trạng thái thực tế', 'Kết quả'],
    [...independent, ...release, ...endcheck].map((x) => [x.source, x.question, x.actual, x.result]),
  ),
  resultTable,
  '## Kết quả bộ có sẵn',
  ...Object.entries(logs).map(
    ([k, lines]) => '### ' + k + '\n\n' + lines.filter((s) => !s.includes('| n=')).join('\n\n'),
  ),
]);
const perfTable = table(
  ['Đo cục bộ', 'Trước', 'Sau'],
  [
    ['Khởi động + lần gọi đầu (ms)', (x) => x.cold],
    ['MCP P50/P95/P99 (ms)', (x) => x.time],
    ['Search P50/P95/P99 (ms)', (x) => x.search],
    ['Payload P50/P95/P99 (byte)', (x) => x.bytes],
    ['RSS cuối (MiB)', (x) => x.memory.rss / 1048576],
    ['Heap dùng (MiB)', (x) => x.memory.heapUsed / 1048576],
    ['10 yêu cầu đồng thời (ms)', (x) => x.concurrentMs],
    ['Lỗi tuần tự + đồng thời', (x) => x.errors + x.concurrentErrors],
    [
      'Hit / tổng qua cache',
      (x) => (x.cache ? x.cache.hits + '/' + (x.cache.hits + x.cache.misses) : 'Chưa có bộ đếm'),
    ],
  ].map(([label, fn]) => [
    label,
    ...performance.map((x) =>
      [fn(x)]
        .flat()
        .map((v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v))
        .join(' / '),
    ),
  ]),
);
md('PERFORMANCE_REPORT', [
  '# Hiệu năng MCP',
  perfTable,
  'Node ' +
    process.version +
    ', SDK in-memory. 31 câu lặp 4 vòng, kèm truy vấn QA/cẩm nang riêng, sau đó 10 yêu cầu đồng thời. Các vòng sau có cache. Một tiến trình cho mỗi bản, độ trễ phụ thuộc tải CPU. Cold tính từ lúc nạp server đến kết quả đầu. Không suy ra SLA.',
  'Kho được đóng gói theo knowledge/vi/** gồm 262 tệp, 8.331.205 byte. Chỉ mục QA 6.129 mục, 18.184 khóa câu hỏi và biến thể. Không tách được byte riêng của index khỏi heap. Không gọi LLM nên không đo token AI Client. Cấu hình api/mcp.ts 60 giây, 1.024 MB. Health 15 giây chỉ lấy manifest. Chưa đo bundle triển khai hoặc giới hạn gói tài khoản Vercel.',
]);
write('scores.md', [byRole, byTool, groups].join('\n\n') + '\n');
console.log({
  before: scores.before,
  after: scores.after,
  probes: pass(probes),
  holdout: pass(holdout),
  confirm: pass(confirm),
  roles: pass(contracts.roles),
});
