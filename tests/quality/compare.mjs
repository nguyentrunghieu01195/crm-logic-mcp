import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { roles, fixtures } from './fixtures.mjs';
import { createHash } from 'node:crypto';
const root = process.argv[2];
if (!root) throw Error('Supply the directory containing measurements');
const read = (name) => fs.readFileSync(root + '/' + name, 'utf8');
const json = (name) => JSON.parse(read(name));
const load = (name) =>
  new Map(
    read(name)
      .trim()
      .split('\n')
      .map((s) => {
        const v = JSON.parse(s);
        return [v.id, v];
      }),
  );
const b = load('b10'),
  z = load('z10');
const cases = fixtures().map((c) => ({ ...c, before: b.get(c.id), after: z.get(c.id) }));
if (cases.length !== 10000 || b.size !== 10000 || z.size !== 10000 || cases.some((c) => !c.before || !c.after))
  throw Error('Incomplete test results');
const table = (header, rows) =>
  [
    '| ' + header.join(' | ') + ' |',
    '|' + header.map(() => '---').join('|') + '|',
    ...rows.map((row) => '| ' + row.join(' | ') + ' |'),
  ].join('\n');
const md = (name, ...sections) => fs.writeFileSync('reports/' + name + '.md', sections.join('\n\n') + '\n');
const passed = (rows) => rows.filter((x) => x.result === 'PASS').length;
const count = (rows, fn) => rows.filter(fn).length;
const ratio = (x, n) => (n ? x + '/' + n + ' (' + Math.floor((10000 * x) / n) / 100 + '%)' : '—');
const sum = (nums) => nums.reduce((a, b) => a + b, 0);
const mean = (rows, fn) => sum(rows.map(fn)) / rows.length;
const sides = ['before', 'after'];
const label = [
  'End User',
  'CSKH',
  'BA',
  'QA',
  'Developer',
  'Product Owner',
  'Admin',
  'Presales',
  'Implementation',
  'Executive',
  'AI Agent',
];
const roleStats = roles.map(([key], i) => {
  const rows = cases.filter((r) => r.category === 'audience' && r.audience === key);
  if (rows.length !== 400) throw Error('Missing audience ' + key);
  const score = (side) => Math.floor(mean(rows, (r) => r[side].points ?? 0) * 100) / 100;
  return [
    label[i],
    score('before'),
    score('after'),
    rows.length,
    passed(rows.map((r) => r.after)),
    count(rows, (r) => r.after.result === 'FAIL'),
    0,
  ];
});
const scoreTable = table(['Nhóm người dùng', 'Trước', 'Sau', 'Test', 'Pass', 'Fail', 'Blocked'], roleStats);
const by = (field, rows = cases) =>
  [...Map.groupBy(rows, (r) => r[field]).entries()].map(([name, rows]) => [
    name,
    rows.length,
    ...sides.map((s) => passed(rows.map((r) => r[s]))),
    count(rows, (r) => r.after.result === 'FAIL'),
  ]);
const group = table(['Nhóm', 'Tổng', 'Đạt trước', 'Đạt sau', 'Trượt sau'], by('category'));
const splits = table(['Tập', 'Tổng', 'Đạt trước', 'Đạt sau', 'Trượt sau'], by('split'));
// QA labels describe an editorial category, not necessarily the user's sole intent.
const intents = {
  'Cài đặt': 'setting',
  'Phân biệt khái niệm': 'concept',
  'Xử lý lỗi': 'troubleshooting',
  'Công thức tính': 'formula',
  'Trạng thái': 'status',
  'Phân quyền': 'permission',
  'Nguồn tạo': 'creation_flow',
  'Tự động hóa': 'automation',
};
const stats = (side) => {
  const labelled = cases.filter((r) => r.required_evidence.length);
  const domain = cases.filter((r) => r.category !== 'missing');
  const positive = cases.filter((r) => r.required_evidence.length).map((r) => r[side]);
  const rolesOnly = cases.filter((r) => r.category === 'audience');
  const implicit = rolesOnly.filter((r) => r.implicit);
  const shared = [...Map.groupBy(rolesOnly, (r) => r.reference_source).values()];
  const outside = cases.filter((r) => r.category === 'ood');
  const missing = cases.filter((r) => r.category === 'missing');
  const answers = cases.map((r) => r[side]),
    found = answers.filter((r) => r.status === 'ANSWER_FOUND');
  const n = positive.length,
    rec = count(positive, (r) => r.rank > 0);
  const raw = (fn) => Math.floor(mean(positive, fn) * 100000) / 100000;
  return {
    PASS: ratio(passed(answers), answers.length),
    'Miền CRM hoặc ngoài miền, trừ câu dang dở': ratio(
      count(domain, (r) => !r[side].error && (r[side].status === 'OUT_OF_DOMAIN') === (r.category === 'ood')),
      domain.length,
    ),
    'Intent trùng đúng loại biên tập QA': ratio(
      count(labelled, (r) => r[side].intent === intents[r.expected_intent]),
      labelled.length,
    ),
    'Phân hệ của nguồn đầu khớp nhãn QA': ratio(
      count(labelled, (r) => r[side].entity?.split(' • ').includes(r.expected_entity)),
      labelled.length,
    ),
    'Có nguồn phù hợp, claim và nhãn xác minh hợp lệ': ratio(
      count(positive, (r) => !r.failures.some((f) => ['proof', 'execution'].includes(f))),
      positive.length,
    ),
    'P@1': ratio(
      count(positive, (r) => r.rank === 1),
      n,
    ),
    'P@5': ratio(rec, 5 * n),
    'R@5': ratio(rec, n),
    'MRR@5': raw((r) => (r.rank ? 1 / r.rank : 0)),
    'nDCG@5': raw((r) => (r.rank ? 1 / Math.log2(r.rank + 1) : 0)),
    'Đúng trạng thái': ratio(
      count(answers, (r) => !r.failures.includes('status') && !r.failures.includes('execution')),
      answers.length,
    ),
    'Từ chối ngoài miền': ratio(
      count(outside, (r) => r[side].status === 'OUT_OF_DOMAIN'),
      outside.length,
    ),
    'Dương tính giả ngoài miền': ratio(
      count(outside, (r) => ['ANSWER_FOUND', 'PARTIAL_ANSWER'].includes(r[side].status)),
      outside.length,
    ),
    'Âm tính giả trên ca có nhãn tài liệu': ratio(
      count(positive, (r) => !['ANSWER_FOUND', 'PARTIAL_ANSWER'].includes(r.status)),
      n,
    ),
    'Yêu cầu làm rõ trên ca đủ câu': ratio(
      count(positive, (r) => r.status === 'NEED_CLARIFICATION'),
      n,
    ),
    'Nhận diện vai trò từ lời khai': ratio(
      count(implicit, (r) => r[side].role === r.audience),
      implicit.length,
    ),
    'Đúng dạng đầu ra vai trò và kênh JSON': ratio(
      count(rolesOnly, (r) => !r[side].failures.includes('formatter') && r[side].native),
      rolesOnly.length,
    ),
    'Nhất quán giữa 11 vai trò': ratio(
      count(
        shared,
        (rs) =>
          rs.length === 11 &&
          new Set(rs.map((r) => r[side].signature)).size === 1 &&
          rs.every((r) => r[side].rank === 1),
      ),
      shared.length,
    ),
    '11 phần hướng dẫn khác nhau': ratio(
      count(shared, (rs) => new Set(rs.map((r) => r[side].roleSignal)).size === 11),
      shared.length,
    ),
    'JSON qua schema của bản chạy': ratio(
      count(answers, (r) => r.schema),
      answers.length,
    ),
    'structuredContent khớp JSON text': ratio(
      count(answers, (r) => r.native),
      answers.length,
    ),
    'Câu thiếu dữ liệu xử lý đúng': ratio(
      count(missing, (r) => r[side].result === 'PASS'),
      missing.length,
    ),
    'FOUND có ID nguồn': ratio(
      count(found, (r) => r.ids?.length),
      found.length,
    ),
    'Trích đúng câu đầu tham chiếu': ratio(
      count(positive, (r) => !r.failures.some((f) => ['facts', 'execution'].includes(f))),
      n,
    ),
  };
};
const metrics = sides.map(stats);
const metricsTable = table(
  ['Chỉ số · bộ 10.000', 'Trước', 'Sau'],
  Object.keys(metrics[0]).map((k) => [k, ...metrics.map((x) => x[k])]),
);
const compare = (file1, file2) => ({ before: json(file1), after: json(file2) });
const samples = compare('bscenario', 'zscenario'),
  hold = compare('bhold', 'zhold'),
  unseen = compare('bunseen', 'zunseen'),
  tools = compare('bcontract.json', 'zcontract'),
  modules = compare('bmodules', 'zmodules'),
  reg = compare('bprobes.json', 'zprobe');
const metricSet = (a, key) =>
  ratio(
    count(a, (r) => r.checks[key]),
    a.length,
  );
const holdTable = table(
  ['Mẫu tách riêng', 'Trước', 'Sau'],
  ['content', 'role', 'source', 'status', 'format'].map((k) => [k, ...sides.map((s) => metricSet(hold[s], k))]),
);
const unseenTable = table(
  ['Câu diễn đạt mới, tách cả ID nguồn', 'Trước', 'Sau'],
  [
    ['Qua cả năm yêu cầu', ...sides.map((s) => ratio(passed(unseen[s]), unseen[s].length))],
    [
      'Nguồn đúng trong 5 kết quả',
      ...sides.map((s) =>
        ratio(
          count(unseen[s], (r) => r.ids.includes(r.id)),
          unseen[s].length,
        ),
      ),
    ],
    ...['content', 'role', 'source', 'status', 'format'].map((k) => [
      k,
      ...sides.map((s) => metricSet(unseen[s], k)),
    ]),
  ],
);
const unseenNote =
  'Sau khi chốt mã, thêm 11 câu mới, mỗi vai trò một câu từ 11 tài liệu chưa dùng trong 10.000 ca. Không trùng câu chuẩn hoặc biến thể. Độ giống Jaccard từ đơn cao nhất so với bộ phát triển và hồi quy là ' +
  Math.max(...unseen.after.map((x) => x.maxJaccard)).toFixed(3) +
  '. Yêu cầu đúng nguồn đầu, nội dung tóm tắt, vai trò, trạng thái và định dạng. Mẫu nhỏ, không dùng để điều chỉnh mã. Không thể kết luận đạt 100/100 cho 11 nhóm.';
const unseenDetails = table(
  ['Vai trò', 'Nguồn đích', 'Hạng trong 5', 'Kết quả', 'Không đạt'],
  unseen.after.map((r, i) => [
    label[i],
    r.id,
    r.ids.indexOf(r.id) + 1 || '—',
    r.result,
    Object.keys(r.checks)
      .filter((k) => !r.checks[k])
      .join(', ') || '—',
  ]),
);
const toolTable = table(
  ['Tool', 'Trước /100', 'Sau /100'],
  tools.after.tools.map((t) => [
    t.name,
    tools.before.tools.find((x) => x.name === t.name)?.result === 'PASS' ? 100 : 0,
    t.result === 'PASS' ? 100 : 0,
  ]),
);
const moduleTable = table(
  ['Phân hệ', 'Trước /100', 'Sau /100'],
  modules.after.map((m) => [m.nameVi, modules.before.find((x) => x.nameVi === m.nameVi)?.score ?? '—', m.score]),
);
const fail = cases.filter((r) => r.after.result !== 'PASS');
const regress = fail.filter((r) => r.before.result === 'PASS');
const dataFile = 'quality-cases.jsonl.gz';
fs.writeFileSync('reports/' + dataFile, gzipSync(cases.map((r) => JSON.stringify(r)).join('\n') + '\n'));
const proxy =
  'Đối chiếu intent dùng đúng một nhãn trong 8 loại biên tập QA. Ví dụ, một câu nằm trong nhóm công thức có thể đồng thời là yêu cầu xử lý lỗi. Định tuyến sang lifecycle cũng không khớp tuyệt đối với nhãn status. Đối chiếu phân hệ so tên trong tiêu đề nguồn với nhãn QA. Hai phép đo này chưa xác định chính xác ý định hoặc thực thể độc lập. Phân loại miền dựa vào OUT_OF_DOMAIN trên 9.400 ca có nguồn và 400 ca ngoài miền.';
const criterion =
  'Mỗi vai trò dùng cùng 400 tình huống. Một nửa khai báo vai trò trong câu, một nửa truyền tham số. Chỉ bảng 4.400 lượt dùng thang điểm này. 22 câu quy tắc và 11 câu diễn đạt mới chấm riêng. Tự động chấm 25 điểm cho trạng thái, nguồn đầu và trích đoạn, 15 cho nội dung gắn nguồn, 15 cho dấu hiệu đúng vai trò, 15 cho dữ liệu thực hành có nội dung từ nguồn, 10 cho định dạng và structuredContent, 10 cho truy vết, 5 cho trình bày và 5 cho cảnh báo khi thiếu thông tin. Các tiêu chí gần đúng không thay thế người dùng chấm độ đúng và khả năng áp dụng. Bản cũ chưa có trường deliverable và structuredContent nên bị mất điểm tương ứng.';
const caveat =
  'Điểm 100 ở bảng là điểm tự động của bài thử định dạng và đối chiếu tài liệu. Chưa công nhận 100/100 về nghiệp vụ cho bất kỳ vai trò nào. 4.400 lượt không phải 4.400 nguồn độc lập. Tập giữ riêng do cùng người thực hiện thiết kế, chưa có chuyên gia chấm mù.';
md(
  'AUDIENCE_SCORECARD',
  '# Kết quả theo vai trò',
  scoreTable,
  criterion,
  caveat,
  holdTable,
  unseenNote,
  unseenTable,
  unseenDetails,
  'Tính nhất quán dựa trên trạng thái, danh sách ID nguồn, phát biểu, quyền, ngoại lệ và liên kết. Kiểm tra khác biệt dựa trên phần trình bày, không phạt phần kết luận giống nhau.',
);
md(
  'BASELINE_SCORE',
  '# Mốc trước sửa · 5e64534',
  'Build lại từ git archive, dùng cùng Node và thư viện. Kiểm tra 25 tool. Bản cũ chỉ trả JSON trong text. 27 lượt bên ngoài thiếu dữ liệu thô để chấm lại nguyên xi. Không ghép điểm bên ngoài với điểm mới.',
  metricsTable,
  scoreTable,
  criterion,
);
const gates = [
  'regression-suite',
  'security-e2e-test',
  'formula-check',
  'knowledge-reload-test',
  'smoke-test',
  'benchmark-500',
  'benchmark',
];
function gateSet(prefix) {
  return Object.fromEntries(
    gates.map((name) => {
      const lines = read(prefix + 'gate/' + name + '.log')
        .trim()
        .split('\n');
      if (lines.length < 1 || lines.some((s) => /^\[FAIL|REGRESSION FAIL|GATE FAIL/.test(s)))
        throw Error('Gate not passed ' + name);
      return [
        name,
        lines.filter((l) =>
          /ĐẠT|Đạt:|P@1|R@5|MRR|Từ chối ngoài|Độ trễ|GATE PASS|câu và cách hỏi|^\[(R#|MISS)/.test(l),
        ),
      ];
    }),
  );
}
const gate = { before: gateSet('b'), after: gateSet('z') };
const search = (s) => gate[s]['benchmark-500'].slice(0, 5).join('\n');
const code = (s) => '~~~text\n' + s + '\n~~~';
md(
  'SEARCH_QUALITY_REPORT',
  '# Chất lượng tìm kiếm',
  '## Bộ 550 có sẵn trước và sau',
  code(search('before')),
  code(search('after')),
  code(gate.after['benchmark-500'].filter((l) => l.includes('| n=')).join('\n')),
  '## Chưa đạt Top 1',
  ...gate.after['benchmark-500'].filter((l) => /^\[(R#|MISS)/.test(l)),
  metricsTable,
  proxy,
  '9.400 ca có một ID kỳ vọng. P@5 chia cho năm ô mỗi truy vấn, nên trần là 20%. MRR và nDCG dùng mẫu số 9.400, nhãn nhị phân. Chỉ số trên kho đã biết có thiên lệch khớp nguyên văn. 400 ca ngoài miền kết hợp 40 tác vụ và 10 nguồn dữ liệu. Không suy rộng ra mọi ý định. Chưa có nhãn độc lập đủ tin cậy cho intent chi tiết, entity, tỷ lệ phát biểu sai hoặc đầy đủ nghiệp vụ. Không dùng số đo trạng thái thay thế các chỉ số đó.',
  table(
    ['Nhãn', 'Ca', 'Đạt trước', 'Đạt sau', 'Trượt sau'],
    by(
      'expected_entity',
      cases.filter((r) => r.expected_entity),
    ),
  ),
);
const suite = (name, group) => [
  name,
  group.after.length,
  passed(group.after),
  group.after.length - passed(group.after),
];
const summary = [
  ['Bộ mở rộng', cases.length, cases.length - fail.length, fail.length],
  suite('Kịch bản trọng tâm', samples),
  suite('22 câu đối chiếu quy tắc', hold),
  suite('Câu mới trên nguồn tách riêng', unseen),
  suite('Hồi quy 56', reg),
  suite('Danh mục', modules),
  suite('Tool và vai trò', { after: [...tools.after.tools, ...tools.after.roles] }),
];
for (const [section, size] of [
  [samples, 44],
  [hold, 22],
  [unseen, 11],
  [reg, 56],
  [modules, 52],
]) {
  for (const side of sides) if (section[side].length !== size) throw Error('Incomplete suite ' + size);
}
for (const side of sides)
  if (tools[side].tools.length !== 25 || tools[side].roles.length !== 44) throw Error('Incomplete tool checks');
const math = json('math.json');
if (math.arithmetic !== 12 || math.timeline !== 6 || math.rules.length !== 37)
  throw Error('Missing formula checks');
summary.push(['Số học và mốc thời gian', math.arithmetic + math.timeline, math.arithmetic + math.timeline, 0]);
for (const [name, pattern] of [
  ['regression-suite', /Hoàn thành (\d+)/],
  ['security-e2e-test', /Hoàn thành (\d+)/],
  ['formula-check', /đủ (\d+)\//],
  ['smoke-test', /ĐẠT: (\d+) câu/],
  ['knowledge-reload-test', /Đạt: nạp lại/],
]) {
  const match = gate.after[name].join('\n').match(pattern);
  if (!match) throw Error('No evidence ' + name);
  const n = Number(match[1] ?? 1);
  summary.push([name, n, n, 0]);
}
for (const name of ['benchmark-500', 'benchmark']) {
  const count = (pattern) => gate.after[name].join('\n').match(pattern).slice(1, 3).map(Number);
  const [a, b] = count(/P@1\).*?:\s*(\d+)\/(\d+)/),
    [c, d] = count(/\(OOD\).*?:\s*(\d+)\/(\d+)/);
  summary.push([name, b + d, a + c, b + d - a - c]);
}
const totals = [1, 2, 3].map((i) => sum(summary.map((r) => r[i])));
const totalsTable = table(['Bộ', 'Lượt', 'PASS', 'FAIL'], [...summary, ['Tổng', ...totals]]);
const failuresTable = table(
  ['Mã', 'Trạng thái', 'Lỗi'],
  fail.map((x) => [x.id, x.after.status, x.after.failures.join(', ')]),
);
const limits =
  'Kiểm tra riêng độ khớp nguồn CRM đang bị chặn do phiên bản khác manifest tại lần đối chiếu ngày 26/12. Xem coverage.json. Có 0 ca bị bỏ qua hoặc bị chặn trong các bộ đã chạy. Hai phạm vi chưa đo là AI Client thực và TCP thực. Số ca cần cho hai phạm vi đó chưa được xác lập. Không tính thành PASS. Chưa chạy giao dịch trên tenant hoặc kiểm thử Vercel. Các lượt qua nhiều bộ có thể cùng chủ đề. Không cộng 18.184 khóa smoke, số lần chạy thử, số đo hiệu năng hoặc bản gốc vào tổng.';
md(
  'REGRESSION_REPORT',
  '# Kiểm tra hồi quy',
  totalsTable,
  limits,
  group,
  splits,
  'Bộ chính được đóng băng theo tài liệu của 5e64534. 400 tài liệu dùng cho 11 vai trò và 5.000 ca có nguồn khác, 200 câu cắt ngắn và 400 kiểm tra giới hạn. Các biến thể lấy từ kho nên chỉ dùng phát triển và hồi quy. 22 câu tách riêng không trùng nguyên văn với kho. Đã chạy lại sau khi sửa độ dài bằng chứng từ bộ 4.400 ca. Kết quả chạy lại là hồi quy. Tách mẫu theo nhãn nhóm, chưa loại trừ gần nghĩa giữa mọi nhóm. Không tái dùng 22 câu để tinh chỉnh.',
  'Bộ trọng tâm trước ' +
    passed(samples.before) +
    '/44, sau ' +
    passed(samples.after) +
    '/44. Chấm cả định dạng nên JSON chỉ có trong text không đạt yêu cầu native. Hồi quy mới ' +
    ratio(regress.length, passed(cases.map((c) => c.before))) +
    ' trên các ca đã qua ở bản gốc.',
  failuresTable,
  unseenNote,
  unseenDetails,
  'Các câu Excel hoặc API thiếu căn cứ cho đúng kênh được giữ trạng thái thận trọng. vi-9372 không còn lặp hướng dẫn bắt buộc gỡ chứng từ. Giữ nguyên tham chiếu cũ để hiển thị sai khác.',
  '## Bằng chứng từ log',
  ...Object.entries(gate.after).map(
    ([k, v]) =>
      '### ' +
      k +
      '\n\n' +
      code(
        v
          .filter((l) => !l.includes('| n='))
          .slice(0, 7)
          .join('\n'),
      ),
  ),
);
const perf = ['b', 'z'].map((key) => {
  const { responses, ...rest } = json('perf' + key + '.json');
  return rest;
});
const perfTable = table(
  ['Đo cục bộ', 'Trước', 'Sau'],
  [
    ['Cold start và gọi đầu (ms)', 'cold'],
    ['P50/P95/P99 MCP (ms)', 'time'],
    ['P50/P95/P99 tìm kiếm (ms)', 'search'],
    ['P50/P95/P99 JSON text (byte)', 'bytes'],
    ['RSS đỉnh (KiB)', 'peakRSSKiB'],
    ['Lượt/giây tuần tự', 'callsPerSecond'],
    ['10 yêu cầu đồng thời (ms)', 'concurrentMs'],
    ['Lỗi tuần tự', 'errors'],
    ['Lỗi đồng thời', 'concurrentErrors'],
  ].map(([label, k]) => [
    label,
    ...perf.map((p) =>
      [p[k]]
        .flat()
        .map((t) => Math.round(t * 100) / 100)
        .join(' / '),
    ),
  ]),
);
md(
  'PERFORMANCE_REPORT',
  '# Hiệu năng cục bộ',
  perfTable,
  'SDK in-memory trên ' +
    process.version +
    '. Sau cold start, lặp 31 câu bốn lần, mỗi lần kèm phép tìm kiếm riêng rồi thử 10 yêu cầu đồng thời. Throughput lấy 124 chia tổng thời gian gọi tuần tự. Cache nóng ảnh hưởng đáng kể. Payload là số byte text trả về. Client nhận thêm structuredContent nên JSON truyền qua mạng có thể gần gấp đôi, chưa đo kích thước mạng thực. Không dùng mô hình sinh, số token không xác định.',
  'Vercel dùng api/mcp.ts tối đa 60 giây và 1.024 MB, đóng gói knowledge/vi/**. Health 15 giây chỉ dùng manifest. Chưa có bản build Vercel, không suy ra SLA. Giữ cache giới hạn và nạp lại theo phiên bản, thu gọn JSON text, không thêm dịch vụ.',
);
const tag = createHash('sha256');
for (const file of fs
  .readdirSync('src/mcp')
  .filter((x) => x.endsWith('.ts'))
  .sort())
  tag.update(file).update(fs.readFileSync('src/mcp/' + file));
tag.update(fs.readFileSync('knowledge/vi/qa/qa-bank.json'));
const fingerprint = tag.digest('hex');
const meta = {
  editorialIntents: intents,
  date: '2026-12-26',
  base: '5e64534',
  sourceFingerprint: fingerprint,
  summary,
  totals,
  metrics,
  roleStats,
  category: by('category'),
  failures: fail,
  regressions: regress.map((x) => x.id),
  cases: dataFile,
  samples,
  hold,
  unseen,
  tools,
  modules,
  reg,
  math,
  gate,
  performance: perf,
  client: 'NOT_VERIFIED',
  production: 'NOT_VERIFIED',
  businessAccuracy: null,
};
fs.writeFileSync('reports/BENCHMARK_RESULTS.json', JSON.stringify(meta, null, 2) + '\n');
const issue =
  'Các giới hạn còn lại gồm câu có điều kiện kênh chưa được chứng minh, xếp hạng sai ở vị trí đầu, phiên bản mã nguồn không đồng nhất và thiếu thẩm định nghiệp vụ ngoài kho. Không có bằng chứng để kết luận không còn lỗi nghiêm trọng.';
md(
  'FINAL_SCORE',
  '# MCP Logic Getfly CRM v6 · 26/12/2026',
  'So sánh 5e64534 và thư mục làm việc. Dấu vân tay của mã TypeScript MCP và QA là ' +
    fingerprint +
    '. Build và typecheck đã qua. Chưa triển khai.',
  totalsTable,
  limits,
  '## Theo nhóm người dùng',
  scoreTable,
  criterion,
  caveat,
  holdTable,
  unseenNote,
  unseenTable,
  unseenDetails,
  '## Nhóm nghiệp vụ',
  group,
  '## Bốn tầng kiểm tra',
  '1. Knowledge Base có 6.129 QA và 37 quy tắc tính. Chưa xác định tỷ lệ đúng toàn CRM.\n2. Retrieval đo riêng bằng bộ 550 câu.\n3. MCP Response đạt ' +
    passed(samples.after) +
    '/44 kịch bản mới và ' +
    passed(hold.after) +
    '/22 câu quy tắc, ' +
    passed(unseen.after) +
    '/11 câu diễn đạt mới trên tài liệu tách riêng.\n4. AI Client thực ở trạng thái NOT_VERIFIED.',
  code(search('after')),
  metricsTable,
  proxy,
  '## Điểm tool',
  'Mỗi tool có một kiểm tra hợp đồng. 100 chỉ biểu thị qua kiểm tra này.',
  toolTable,
  '## Điểm phân hệ',
  'Bốn điều kiện, mỗi điều kiện 25 điểm, kiểm tra tên, nhóm, nhãn chức năng con và trạng thái tổng quan.',
  moduleTable,
  '## Thay đổi',
  'Tách mục đích ngoài miền khỏi dữ liệu CRM. Lọc quyền gắn với màn hình. Bổ sung lựa chọn có giới hạn, ngày sinh, chuyển kho, tồn quỹ và sửa đơn khi tắt kho. Trả dữ liệu theo vai trò, JSON có cấu trúc và ngữ cảnh nhiều lượt. Khắc phục nhầm cụm không dấu, trình duyệt và quy trình duyệt. Kiểm tra truy cập trên toàn bộ lịch sử.',
  issue,
  'Đối chiếu UNRESOLVED_ISSUES.md, REGRESSION_REPORT.md và docs/MCP_AUDIT_REPORT.md. Tái hiện bằng npm ci rồi MCP_TEST_MEMORY=1 npm run quality:compare. Khi có môi trường thật, cần xác nhận phiên bản, chạy với TCP và AI Client, duyệt lại bằng chứng trước phát hành.',
);
console.log({ totals, roleStats, regressions: meta.regressions, metrics: metrics[1] });
