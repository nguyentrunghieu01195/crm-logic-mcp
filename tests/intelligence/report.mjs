// Only measured rows and complete runs enter the scorecards. Keep unlike rubrics separate.
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { hash } from '../quality/fixtures.mjs';
import { iteration } from './iteration.mjs';
import { summarize } from '../universal-eval/scoring.mjs';
const root = process.argv[2];
assert(root, 'Specify the directory containing b/, z/ and ref');
const read = (p) => fs.readFileSync(p, 'utf8').trim(),
  file = (side, p) => read(path.join(root, side, p));
const json = (s, p) => JSON.parse(file(s, p));
const coverage = JSON.parse(read('reports/coverage-universal.json'));
const ref = read(path.join(root, 'ref')),
  current = execFileSync('git', ['rev-parse', 'HEAD'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
const countKeys = ['PASS', 'PARTIAL', 'FAIL', 'BLOCKED', 'SKIPPED', 'UNVERIFIED'];
const table = (head, rows) =>
  [head, head.map(() => '---'), ...rows]
    .map(
      (r) =>
        '| ' +
        r
          .map((v) =>
            String(v ?? '—')
              .replaceAll('|', '\\|')
              .replaceAll('\n', ' '),
          )
          .join(' | ') +
        ' |',
    )
    .join('\n');
const write = (name, ...content) =>
  fs.writeFileSync('reports/' + name + '.md', content.filter(Boolean).join('\n\n') + '\n');
const group = (rs, k) =>
  Object.fromEntries([...Map.groupBy(rs, (r) => r[k])].map(([name, g]) => [name, summarize(g)]));
const n = (x, d = 2) => Math.floor(x * 10 ** d) / 10 ** d;
const score = (x) => x?.score ?? '—';
const make = (rs) =>
  rs.map((r, i) => ({
    ...r,
    id: r.id ?? r.name ?? i,
    result:
      r.result?.toUpperCase() ??
      ((r.pass ?? r.passed) === true ? 'PASS' : (r.pass ?? r.passed) === false ? 'FAIL' : 'UNVERIFIED'),
    points: r.points ?? r.score ?? (r.result === 'PASS' || r.pass || r.passed ? 100 : 0),
  }));
const measured = {};
function load(side) {
  const rd = (p) => json(side, p);
  const nd = (p) => file(side, p).split('\n').map(JSON.parse);
  const c = rd('contracts'),
    univ = rd('universal-v2.json'),
    { responses, ...performance } = rd('perf');
  const st = file(side, 'status').split('\n');
  const gate = [
    'regression-suite',
    'security-e2e-test',
    'formula-check',
    'knowledge-reload-test',
    'smoke-test',
    'benchmark-500',
    'benchmark',
  ];
  assert.deepEqual(
    st,
    gate.map((k) => k + ' PASS'),
    'Do not publish success for incomplete gates',
  );
  const built = file(side, 'build');
  assert(
    (built.includes('tsc --noEmit') && built.includes('> tsc\n')) ||
      (built.includes('tsc --noEmit') && built.endsWith('> tsc')),
  );
  const measuredRows = {};
  for (const [key, len] of Object.entries({
    results: 10000,
    legacy5000: 5000,
    advanced: 2177,
    confirm: 1760,
    fresh: 1760,
    probes: 56,
    scenarios: 44,
    modules: 52,
    unseen: 11,
    holdout: 22,
    invariants: 33,
    challenges: 12,
    repro: 27,
    tools: 25,
    roles: 44,
    universal: 1280,
  })) {
    const rows = ['results', 'legacy5000', 'advanced', 'confirm', 'fresh'].includes(key)
      ? nd(key)
      : key === 'repro'
        ? rd('repro.json')
        : key === 'tools'
          ? c.tools
          : key === 'roles'
            ? c.roles
            : key === 'universal'
              ? univ.rows
              : rd(key);
    assert.equal(rows.length, len, key);
    measuredRows[key] = make(rows);
  }
  const measuredCounts = {};
  for (const [key, num] of Object.entries({
    'regression-suite': 155,
    'security-e2e-test': 11,
    'formula-check': 37,
    'knowledge-reload-test': 1,
    'smoke-test': 1473,
  })) {
    const log = file(side, 'gate/' + key + '.log');
    if (key === 'smoke-test') assert(log.includes('ĐẠT: ' + num + ' '));
    else if (key === 'knowledge-reload-test') assert(log.includes('Đạt:'));
    else assert.equal((log.match(/^\[PASS\]/gm) ?? []).length, num, key);
    measuredCounts[key] = { total: num, PASS: num, PARTIAL: 0, FAIL: 0, BLOCKED: 0, SKIPPED: 0, UNVERIFIED: 0 };
  }
  const retrieval = gate.slice(-2).map((k) => {
    const log = file(side, 'gate/' + k + '.log');
    const stat = (re) => log.match(re).slice(1).map(Number);
    const [top1, total] = stat(/P@1\)\s+: (\d+)\/(\d+)/),
      [top3] = stat(/R@3\)\s+: (\d+)\//),
      [ood, neg] = stat(/\(OOD\)\s+: (\d+)\/(\d+)/),
      [mrr] = stat(/\(MRR\)\s+: ([.\d]+)/);
    return { top1, top3, total, ood, neg, mrr };
  });
  const summary = Object.fromEntries(Object.entries(measuredRows).map(([k, rows]) => [k, summarize(rows)]));
  assert.deepEqual(summary.universal, univ.summary);
  measured[side] = measuredRows;
  return {
    build: 'PASS',
    typecheck: 'PASS',
    serverHash: univ.serverHash,
    kbHash: univ.kbHash,
    evaluatorHash: univ.evaluatorHash,
    measuredAt: univ.measuredAt,
    performance,
    footprint: rd('footprint'),
    summary,
    checks: measuredCounts,
    retrieval,
    calculations: ((x) => ({ arithmetic: x.arithmetic, timeline: x.timeline, ruleRecords: x.rules.length }))(
      rd('calculations'),
    ),
    audiences: univ.audiences,
    outputs: univ.outputs,
    splits: univ.splits,
    tools: c.tools.map((r) => ({ name: r.name, score: r.result === 'PASS' ? 100 : 0, result: r.result })),
    calls: univ.calls,
  };
}
const before = load('b'),
  after = load('z'),
  hold = json('z', 'universal-holdout.json');
assert.equal(hold.rows.length, 88);
assert.equal(hold.mode, 'holdout');
assert.equal(hold.serverHash, after.serverHash);
assert.equal(before.kbHash, after.kbHash);
assert.equal(after.kbHash, hold.kbHash);
assert.equal(before.evaluatorHash, after.evaluatorHash);
assert.equal(after.evaluatorHash, hold.evaluatorHash);
assert.equal(
  hash(
    fs
      .readdirSync('dist/src/mcp')
      .filter((f) => f.endsWith('.js'))
      .sort()
      .map((f) => f + hash(fs.readFileSync('dist/src/mcp/' + f)))
      .join(''),
  ),
  after.serverHash,
);
assert.equal(hash(fs.readFileSync('knowledge/vi/qa/qa-bank.json')), after.kbHash);
const b = measured.b,
  z = measured.z;
const diffs = {};
for (const key of ['universal', 'results', 'legacy5000', 'advanced', 'confirm', 'fresh', 'repro']) {
  const old = new Map(b[key].map((x) => [x.id, x]));
  assert.equal(old.size, b[key].length, key);
  const rows = z[key];
  assert.equal(new Set(rows.map((r) => r.id)).size, old.size);
  for (const r of rows) assert(old.has(r.id));
  const transition = (from, to) =>
    rows.filter((r) => from(old.get(r.id).result) && to(r.result)).map((r) => r.id);
  const fail = (x) => x === 'FAIL',
    pass = (x) => x === 'PASS';
  diffs[key] = {
    newFailures: transition((x) => !fail(x), fail),
    fixedFailures: transition(fail, (x) => !fail(x)),
    newPasses: transition((x) => !pass(x), pass),
    lostPasses: transition(pass, (x) => !pass(x)),
    remaining: rows.filter((x) => fail(x.result)).map((x) => x.id),
  };
}
const { rows: independent, ...holdout } = hold;
const retired = json('z', 'retired.json');
const improvements = iteration(json('z', 'universal-v2.json'), retired);
// This snapshot was measured against the pre-iteration build, after freezing the new questions.
const previousHold = JSON.parse(gunzipSync(fs.readFileSync('tests/universal-eval/holdout-reference.json.gz')));
assert.equal(previousHold.serverHash, improvements.previousHash);
assert.equal(previousHold.isolation.panelHash, hold.isolation.panelHash);
assert.equal(previousHold.evaluatorHash, hold.evaluatorHash);
assert.equal(previousHold.kbHash, hold.kbHash);
assert.deepEqual(previousHold.summary, summarize(previousHold.rows));
assert.deepEqual(hold.summary, summarize(independent));
const identity = ({ id, role, source, query, sourceHash }) => ({ id, role, source, query, sourceHash });
assert.deepEqual(previousHold.rows.map(identity), independent.map(identity));
const independentDiff = {
  before: previousHold.summary,
  after: hold.summary,
  gains: independent.filter((r, i) => r.points > previousHold.rows[i].points).map((r) => r.id),
  losses: independent.filter((r, i) => r.points < previousHold.rows[i].points).map((r) => r.id),
};
const hits = (field) => independent.filter((r) => r.checks?.[field]).length;
const independentNote =
  'Đo cả hai bản trên cùng 88 ca mới sau khi cố định mã máy chủ. Điểm từ ' +
  previousHold.summary.score +
  ' lên ' +
  hold.summary.score +
  '/100, có ' +
  independentDiff.gains.length +
  ' ca tăng điểm và ' +
  independentDiff.losses.length +
  ' ca giảm điểm. Tìm thấy nguồn trong ' +
  hits('hasSource') +
  ' ca, đủ ý hiển thị trong ' +
  hits('visible') +
  ' ca và trạng thái phù hợp trong ' +
  hits('consistentStatus') +
  ' ca. QA đạt ' +
  hold.audiences.QA.score +
  '/100 và triển khai đạt ' +
  hold.audiences.Training.score +
  '/100. Các câu mới còn thiếu dữ liệu thử và kết quả quan sát được.';
const flagged = independent.filter(
  (r) => r.checks?.contradiction && r.topic === 'Thông tin gia đình và lựa chọn trợ cấp',
);
const polarityNote = flagged.length
  ? 'Có ' +
    flagged.length +
    ' ca bị bộ chấm đánh dấu mâu thuẫn về trợ cấp. Khi kiểm tra trực tiếp, phần tóm tắt nói hai lựa chọn độc lập, nhưng tiêu đề nguồn chứa câu hỏi “có tự bật Nhận trợ cấp không?”. Bộ chấm bắt cụm từ trong tiêu đề. Giữ nguyên các ca FAIL và điểm gốc. Cần tách tiêu đề khỏi phần kết luận, đồng thời tránh lấy nguyên câu hỏi làm tên thao tác.'
  : '';
const progress = table(
  ['Vai trò', '1.280 trước', '1.280 sau', '88 cũ trước', '88 cũ sau', '88 mới trước', '88 mới sau'],
  Object.keys(after.audiences).map((role) => [
    role,
    improvements.development.rolesBefore[role].score,
    improvements.development.rolesAfter[role].score,
    improvements.retired.rolesBefore[role].score,
    improvements.retired.rolesAfter[role].score,
    previousHold.audiences[role].score,
    hold.audiences[role].score,
  ]),
);
const latest =
  'So với bản đã đo ngay trước vòng này, ' +
  improvements.development.gains.length +
  ' trong 1.280 ca tăng điểm, từ ' +
  improvements.development.before.score +
  ' lên ' +
  improvements.development.after.score +
  '/100. Bộ 88 ca đã xem ở vòng trước tăng từ ' +
  improvements.retired.before.score +
  ' lên ' +
  improvements.retired.after.score +
  '/100, với ' +
  improvements.retired.gains.length +
  ' ca tăng điểm. Không ca nào giảm điểm hoặc mất kiểm tra bắt buộc trên hai tập này. Không so sánh trực tiếp điểm hai bộ 88 ca vì câu hỏi khác nhau.';
const conflicts =
  'Với chốt công, quy tắc theo ngày của ca và thông báo xác thực tháng thuộc hai ngữ cảnh. Một nhóm cũ lấy thông báo lỗi làm đáp án cho mọi kỳ hiện tại. Giữ nguyên cách chấm để thấy sai khác. Câu trả lời chung tách riêng thông báo, yêu cầu kiểm tra cấu hình và quyền, không tự xác nhận đủ điều kiện.';
const count = (x) => [x.total, ...countKeys.map((k) => x[k])];
const highLevel = table(
  ['Bộ', 'Số ca', 'PASS', 'PARTIAL', 'FAIL', 'Điểm'],
  [
    ['Hồi quy 88 ca cũ', ...count(retired.summary).slice(0, 4), retired.summary.score],
    ['Độc lập 88 ca mới', ...count(hold.summary).slice(0, 4), hold.summary.score],
  ],
);
const progressDetails = table(
  ['Chủ đề cũ đã chuyển sang hồi quy', 'Điểm', 'PASS', 'PARTIAL', 'FAIL'],
  Object.entries(group(retired.rows, 'topic')).map(([k, v]) => [k, v.score, v.PASS, v.PARTIAL, v.FAIL]),
);
write(
  'ITERATION_REPORT',
  '# Cải thiện kiểm thử và nghiệm thu',
  latest,
  independentNote,
  polarityNote,
  highLevel,
  progress,
  'Các điểm là trung bình của từng vai trò trong từng tập. Tập mới được tách theo mã tài liệu và nội dung câu trả lời. Mức độc lập chỉ áp dụng với các nguồn và câu hỏi đã kiểm tra trong kho. Không có kiểm định bên ngoài hoặc xác minh giao dịch thực tế.',
  '## Nguyên nhân và cách kiểm tra',
  table(
    ['Vấn đề', 'Thay đổi', 'Cách xác minh'],
    [
      [
        'Tài liệu đúng nhưng thiếu ca kiểm thử',
        'Tách điều kiện, kết quả quan sát được, quyền và giới hạn số lượng. Không đảo chiều điều kiện cần thành bảo đảm lưu thành công.',
        'Thử quyền thiếu và đủ, kiểm tra đúng ngưỡng và vượt ngưỡng, loại lời khuyên và câu chưa xác minh.',
      ],
      [
        'QA và triển khai có thể ghép nhầm kết quả',
        'Dùng chung dữ liệu mẫu, bước thực hiện và kết quả. Tách tiêu chí không đạt, xử lý sai khác và ký nhận.',
        'Đổi kết quả giữa hai đầu vào, kiểm tra cả JSON của QA và UAT đều bị từ chối.',
      ],
      [
        'Bảng xuất thiếu ngữ cảnh',
        'Đặt căn cứ áp dụng riêng với kết quả mong đợi của quy tắc rút từ tài liệu ngắn.',
        'Kiểm tra quyền tích điểm, kiểm tra 400 tài liệu qua 11 vai trò.',
      ],
      [
        'So sánh che mất hướng dẫn',
        'Ưu tiên các bước khi người dùng yêu cầu hướng dẫn, giữ bảng so sánh cho BA.',
        'Đối chiếu đơn hàng và báo giá giữa hai lượt đi tuyến của cùng khách.',
      ],
      [
        'Giả thuyết thay đổi bị lẫn với thiệt hại thật',
        'Tách đánh giá rủi ro giả định với kết quả thực tế cần thêm chứng từ.',
        'Vẫn giữ câu hỏi về hậu quả hủy đơn đã xuất kho ở trạng thái thiếu thông tin.',
      ],
    ],
  ),
  conflicts,
  progressDetails,
  '## Cách tái lập',
  'Bản đầu vòng có mã máy chủ `' +
    improvements.previousHash +
    '`. Bản đo sau chỉnh sửa có mã `' +
    improvements.currentHash +
    '`. Kết quả cũ được giữ trong tests/intelligence/iteration-baseline.json.gz. Bộ chấm, kho hỏi đáp và câu hỏi hồi quy được kiểm tra trước khi so sánh. Chạy npm run benchmark:universal để đo lại. Không tính điểm bộ cũ là khả năng trả lời câu hỏi chưa dùng khi sửa.',
  'Mọi ca QA và UAT ở đây là kịch bản sinh ra từ tài liệu, chưa được thực thi trên CRM. Tên nguồn trong kho và mã sản phẩm đang lệch phiên bản. Không dùng kết quả làm xác nhận phát hành.',
);

const scored = [...z.universal, ...independent],
  total = summarize(scored);
const named = Object.keys(after.audiences);
const knowledgeCheck = JSON.parse(file('z', 'knowledge').split('\n').at(-1));
assert(Array.isArray(knowledgeCheck.errors));
const freshness = knowledgeCheck.errors.length ? 'FAIL' : 'PASS';
const warnings =
  'Kiểm tra đối chiếu kho với mã sản phẩm (npm run test:knowledge) cho kết quả ' +
  freshness +
  '. ' +
  (knowledgeCheck.errors.length
    ? 'Có ' +
      knowledgeCheck.errors.length +
      ' cảnh báo. Cần đối chiếu lại hai bản mã và các thành phần chưa tải trước khi phát hành.'
    : 'Không ghi nhận cảnh báo trên phạm vi đã đọc.');
const criteriaMissing = table(
  [
    'Vai trò',
    'Ca độc lập',
    'Đủ ý hiển thị',
    'Đúng dạng',
    'Trạng thái phù hợp',
    'Tiêu chí chưa xác minh',
    'Ca 0 điểm',
  ],
  named.map((a, i) => {
    const rows = independent.filter((r) => r.audience === a);
    const absent = hold.rubric[i].filter((_, j) => rows.some((r) => r.criteria?.[j] === null)).map(([k]) => k);
    const hits = (k) => rows.filter((r) => r.checks?.[k]).length;
    return [
      a,
      rows.length,
      hits('visible'),
      hits('format'),
      hits('consistentStatus'),
      absent.join(', ') || '—',
      rows.filter((r) => r.points === 0).length,
    ];
  }),
);
const detail =
  'Các tiêu chí thiếu xác minh được liệt kê khi ít nhất một ca không có chuẩn độc lập. Trạng thái phù hợp kiểm tra cả mức độ trả lời so với kỳ vọng. Điểm thấp ở đây có thể xuất phát từ việc máy chủ báo thiếu dữ liệu, kể cả khi đã lấy được đúng tài liệu.';
const byRole = group(scored, 'audience');
const roleTable = table(
  ['Audience', 'Before', 'After', 'Holdout', 'Pass', 'Fail', 'Blocked', 'Partial', 'Skipped', 'Unverified'],
  named.map((a) => [
    a,
    score(before.audiences[a]),
    score(after.audiences[a]),
    score(hold.audiences[a]),
    ...['PASS', 'FAIL', 'BLOCKED', 'PARTIAL', 'SKIPPED', 'UNVERIFIED'].map((k) => byRole[a][k]),
  ]),
);
const def =
  'Điểm trên thang 100. Before và After dùng cùng 1.280 ca. Holdout dùng 88 ca độc lập. Các cột đếm bao gồm 1.368 ca sau thay đổi, không cộng bản gốc. Tiêu chí chưa xác minh nhận 0 điểm và vẫn nằm trong mẫu số. Điểm cắt xuống hai chữ số thập phân.';
const totals = table(
  ['Tập', 'Số ca', ...countKeys, 'Điểm'],
  [
    ['Trước', ...count(before.summary.universal), before.summary.universal.score],
    ['Sau', ...count(after.summary.universal), after.summary.universal.score],
    ['Độc lập', ...count(hold.summary), hold.summary.score],
    ['Sau và độc lập', ...count(total), 'Tách thang đo'],
  ],
);
const outputs = table(
  ['Loại yêu cầu', 'Trước', 'Sau', 'Độc lập', 'Số ca sau', 'PASS', 'PARTIAL', 'FAIL'],
  Object.keys(after.outputs).map((k) => [
    k,
    score(before.outputs[k]),
    score(after.outputs[k]),
    score(hold.outputs[k]),
    ...count(after.outputs[k]).slice(0, 4),
  ]),
);
const mods = coverage.modules.map((m) => {
  const select = (x) => x.advanced.filter((r) => r.split === 'holdout' && r.module === m.name);
  const alt = (x) => x.universal.filter((r) => r.split === 'validation' && r.module === m.name);
  const panel = select(z).length ? 'Quy tắc cũ' : alt(z).length ? 'Bổ sung' : 'Hồi quy 88 ca cũ';
  const rows = (x) => (select(x).length ? select(x) : alt(x));
  const h = independent.filter((r) => r.module === m.name);
  const cells = rows(z).length ? rows(z) : retired.rows.filter((r) => r.module === m.name);
  assert(cells.length >= 55, m.name);
  assert.equal(new Set(cells.map((x) => x.role)).size, 11, m.name);
  for (const list of Map.groupBy(cells, (r) => r.role).values()) assert(list.length >= 5);
  return {
    module: m.name,
    panel,
    before: summarize(rows(b)),
    after: summarize(cells),
    holdout: summarize(h),
    measured: summarize(cells),
    roles: group(cells, 'role'),
  };
});
const moduleTable = table(
  ['Phân hệ', 'Bộ đo', 'Trước', 'Sau', 'Độc lập', 'Số ca', 'PASS', 'PARTIAL', 'FAIL'],
  mods.map((m) => [
    m.module,
    m.panel,
    score(m.before),
    score(m.after),
    score(m.holdout),
    ...count(m.measured).slice(0, 4),
  ]),
);
const moduleNote =
  'Mỗi phân hệ có ít nhất 5 câu cho từng vai trò. 32 phân hệ dùng ma trận 1.760 ca đã dùng trước đây. 19 phân hệ dùng 1.045 ca bổ sung. Phân hệ Chấm công dùng 55 ca hồi quy từ bộ độc lập cũ. Điểm độc lập mới được liệt kê riêng theo phân hệ có đo. Số đếm theo bộ đo chính mỗi dòng, không cộng trùng. Hai bộ dùng tiêu chí khác nhau nên không xếp hạng chung. Dấu — là chưa đo ở tập đó.';
const toolsTable = table(
  ['Công cụ', 'Trước', 'Sau', 'Ca hợp đồng'],
  after.tools.map((t) => [t.name, before.tools.find((c) => c.name === t.name)?.score, t.score, t.result]),
);
const snapshot =
  'Bản gốc `' +
  ref +
  '`. HEAD khi đo `' +
  current +
  '`. Phần sửa đang ở thư mục làm việc, chưa tạo commit. Dấu SHA-256 của nhóm tệp máy chủ đã chạy là `' +
  after.serverHash +
  '`. Kho tiếng Việt ' +
  coverage.version +
  ' tạo lúc ' +
  coverage.generatedAt +
  '.';
const inventory = coverage.counts;
const inv =
  inventory.modules +
  ' phân hệ, ' +
  inventory.catalogFeatures +
  ' chức năng theo danh mục và ' +
  inventory.extras +
  ' mục bổ sung suy ra từ thực thể, tổng cộng ' +
  inventory.features +
  ' mục cần rà. Có ' +
  inventory.rules +
  ' quy tắc gồm 271 kiểm tra dữ liệu, 31 điều kiện và 37 công thức. Kiểm kê riêng ' +
  inventory.permissions +
  ' quy tắc quyền, ' +
  inventory.documents +
  ' tài liệu gồm ' +
  inventory.playbooks +
  ' cẩm nang, ' +
  inventory.qa +
  ' cặp hỏi đáp và ' +
  after.tools.length +
  ' công cụ.';
const run =
  '~~~sh\nnpm run typecheck && npm run build\nnpm run test:intelligence\nnpm run advanced:gate\nnpm run benchmark:universal -- ' +
  ref +
  '\n~~~';
const labels = {
  results: 'Bộ 10.000',
  legacy5000: 'Truy xuất 5.000',
  advanced: 'Nâng cao',
  confirm: 'Xác nhận cũ',
  fresh: 'Bộ mới của vòng trước',
  probes: 'Tình huống và biến thể',
  scenarios: 'Kịch bản',
  modules: 'Hướng dẫn phân hệ',
  unseen: 'Chưa gặp vòng trước',
  holdout: 'Độc lập vòng trước',
  invariants: 'Bất biến',
  challenges: 'Thử thách',
  repro: 'Tái hiện và mở rộng',
  tools: 'Hợp đồng công cụ',
  roles: 'Hợp đồng vai trò',
  universal: 'Thang 11 vai trò',
};
const regression = table(
  [
    'Phép đo',
    'PASS trước',
    'PASS sau',
    'PARTIAL sau',
    'FAIL sau',
    'Ca lỗi mới',
    'Hết FAIL',
    'Mới PASS',
    'Mất PASS',
  ],
  Object.keys(labels).map((k) => [
    labels[k],
    before.summary[k].PASS,
    after.summary[k].PASS,
    after.summary[k].PARTIAL,
    after.summary[k].FAIL,
    diffs[k]?.newFailures.length,
    diffs[k]?.fixedFailures.length,
    diffs[k]?.newPasses.length,
    diffs[k]?.lostPasses.length,
  ]),
);
const gateTable = table(
  ['Bộ kiểm tra', 'Trước', 'Sau'],
  Object.keys(after.checks).map((k) => [k, before.checks[k].PASS, after.checks[k].PASS]),
);
const retr = table(
  ['Tập', 'Đúng đầu', 'Trong ba đầu', 'Ngoài phạm vi', 'MRR'],
  [before, after].flatMap((m, i) =>
    m.retrieval.map((r) => [
      (i ? 'Sau ' : 'Trước ') + (r.total + r.neg),
      r.top1 + '/' + r.total,
      r.top3 + '/' + r.total,
      r.ood + '/' + r.neg,
      r.mrr,
    ]),
  ),
);
const fixed = [
  [
    'Tách chỉ số đọc và tạo mới',
    'Khách hàng, nhập tệp, tích hợp',
    'Tách dòng chờ, trùng, lỗi và hồ sơ mới. Đối soát theo mã khách.',
  ],
  [
    'Sai phiên bản khi lập UAT',
    'Tích hợp, KPI',
    'Lọc phạm vi trước khi tạo tiêu chí. Chưa biết phiên bản thì báo thiếu.',
  ],
  [
    'Sai số ca hoặc mốc chốt',
    'Quỹ, công nợ, báo cáo',
    'Dùng miền ngày hoặc thời điểm và dấu thu chi. Chọn đúng mốc và số ca.',
  ],
  [
    'Lấy điều kiện làm kết quả',
    'Đơn hàng, kho, quy trình',
    'Tách trạng thái đầu, thao tác, kết quả sau và điều kiện không đạt.',
  ],
  [
    'Bảng thiếu cột hoặc phạm vi',
    'Công việc, phiên bản, chỉ số',
    'Tách cột, xác định nguồn riêng và giữ ô chưa biết.',
  ],
  [
    'Bỏ bước phân công sau',
    'Công việc, demo nhiều bước',
    'Lập mục tiêu thành phần, đối chiếu quyền sửa, thao tác và bước kiểm tra.',
  ],
  [
    'Lẫn quyền kỹ thuật với nghiệp vụ',
    'Mọi phân hệ',
    'Tách mã tài liệu, mã quy tắc và quyền đọc. Không nâng quyền qua vai trò.',
  ],
  [
    'Tin gửi khách lẫn hướng dẫn khác',
    'Hỗ trợ, tích hợp',
    'Tách lời nhắn theo kênh và phạm vi khỏi ghi chú nội bộ.',
  ],
  [
    'Thiếu tác động thay đổi',
    'Sản phẩm, công việc, KPI',
    'Nối nguồn về mẫu, báo cáo, người liên quan và giả thuyết phải kiểm tra.',
  ],
  [
    'Điều kiện không phân loại',
    'JSON, quyền và vòng đời',
    'Tách điều kiện cần, cho phép, chặn, ngoại lệ, giá trị chưa biết và nguồn.',
  ],
  [
    'Nhầm hủy hóa đơn với trả hàng',
    'KiotViet, đơn, kho, công nợ',
    'Tách kênh bán lẻ và Salon. Báo thiếu bằng chứng cho nghiệp vụ trả hàng riêng.',
  ],
];
const defects = table(
  ['Mã ca', 'Nguyên nhân', 'Phạm vi', 'Cơ chế xử lý', 'Trước', 'Sau'],
  fixed.map(([title, scope, action], i) => [
    z.repro[i].id,
    title,
    scope,
    action,
    b.repro[i].result,
    z.repro[i].result,
  ]),
);
const allRepro = table(
  ['Ca', 'Công cụ', 'Trước', 'Sau', 'Trạng thái sau', 'Nguồn chính'],
  z.repro.map((r, i) => [r.id, r.name, b.repro[i].result, r.result, r.status, r.source?.[0]]),
);
const matrix = [
  ...Map.groupBy(
    z.universal.filter((r) => r.split === 'regression'),
    (r) => r.topic,
  ),
].map(([topic, rs]) => ({
  topic,
  roles: rs.length,
  common: new Set(rs.map((r) => r.primary)).size === 1 && !!rs[0].primary,
  source: rs.filter((r) => r.checks?.hasSource).length,
  correct: rs.filter((r) => r.checks?.semantics).length,
  visible: rs.filter((r) => r.checks?.visible).length,
  format: rs.filter((r) => r.checks?.format).length,
}));
const matrixTable = table(
  [
    'Chủ đề',
    'Vai trò',
    'Cùng nguồn đầu',
    'Đúng nguồn',
    'Đủ ý trong dữ liệu',
    'Đủ ý khi trình bày',
    'Đúng dạng',
  ],
  matrix.map((m) => [m.topic, m.roles, m.common ? 'Có' : 'Không', m.source, m.correct, m.visible, m.format]),
);
const basicChecks = (rs) =>
  Object.fromEntries(
    [
      'schema',
      'native',
      'safe',
      'hasSource',
      'mapped',
      'semantics',
      'visible',
      'format',
      'consistentStatus',
      'counts',
      'legacy',
      'markdown',
    ].map((key) => {
      const seen = rs.filter((r) => typeof r.checks?.[key] === 'boolean');
      return [key, { pass: seen.filter((r) => r.checks[key]).length, total: seen.length }];
    }),
  );
const quality = {
  before: basicChecks(b.universal),
  after: basicChecks(z.universal),
  independent: basicChecks(independent),
};
const checksTable = table(
  ['Kiểm tra', 'Trước', 'Sau', 'Độc lập'],
  Object.keys(quality.after).map((k) => [
    k,
    ...Object.values(quality).map((x) => (x[k].total ? x[k].pass + '/' + x[k].total : '—')),
  ]),
);
const performanceTable = table(
  ['Chỉ số', 'Trước', 'Sau'],
  [
    ['Khởi động và câu đầu (ms)', (p) => p.cold],
    ['P50 / P95 / P99 (ms)', (p) => p.time.map((v) => n(v)).join(' / ')],
    ['Truy xuất riêng P50 / P95 / P99 (ms)', (p) => p.search.map((v) => n(v)).join(' / ')],
    ['Kích thước JSON P50 / P95 / P99 (byte)', (p) => p.bytes.join(' / ')],
    ['Số lượt tuần tự', (p) => p.sequentialCalls],
    ['Lượt mỗi giây', (p) => p.callsPerSecond],
    ['Lỗi tuần tự', (p) => p.errors],
    ['10 lượt đồng thời (ms)', (p) => p.concurrentMs],
    ['Lỗi đồng thời', (p) => p.concurrentErrors],
    ['RSS đỉnh (MiB)', (p) => p.peakRSSKiB / 1024],
    ['Nạp các chỉ mục chính (ms)', (_, f) => f.loadMs],
    ['Kích thước chỉ mục khi ghi JSON (byte)', (_, f) => f.indexJsonBytes],
    ['Tệp tri thức', (_, f) => f.kbCount],
    ['Dung lượng tri thức (byte)', (_, f) => f.kbBytes],
  ].map(([k, fn]) => [
    k,
    ...[before, after].map((m) => {
      const v = fn(m.performance, m.footprint);
      return typeof v === 'number' ? n(v) : v;
    }),
  ]),
);
const issue = Object.entries(after.audiences).sort((a, b) => a[1].score - b[1].score)[0];
const issues = [
  warnings,
  independentNote,
  ...(polarityNote ? [polarityNote] : []),
  'Nhóm thấp nhất trên tập sau thay đổi là ' +
    issue[0] +
    ' với ' +
    issue[1].score +
    '/100. Cần thêm tình huống có dữ liệu đầu vào, kết quả quan sát được và tác động đã kiểm chứng. Thang phụ thuộc vai trò còn ' +
    hold.summary.unverifiedPoints +
    ' điểm chưa xác minh trung bình mỗi ca độc lập.',
  'Bộ 10.000 còn ' +
    after.summary.results.FAIL +
    ' lỗi. Mã ca gồm ' +
    diffs.results.remaining.join(', ') +
    '. Ca KPI yêu cầu trích nguyên văn cả nhánh V2 dù người dùng hỏi riêng V3. Giữ giới hạn phiên bản và ghi nhận ca không đạt. Các câu về kênh Excel, API và chứng từ liên kết cần đối chiếu thêm.',
  'Bộ truy xuất 5.000 còn ' +
    after.summary.legacy5000.FAIL +
    ' lỗi. Tập xác nhận cũ có ' +
    after.summary.confirm.FAIL +
    ' lỗi so với ' +
    before.summary.confirm.FAIL +
    ' trước thay đổi. Cần rà cả những ca giảm điểm. Danh sách mã cụ thể nằm trong từng mục diffs của tệp kết quả.',
  'Kho và bản mã sản phẩm tại chỗ chưa cùng phiên bản. Các cảnh báo kiểm kê là ' +
    coverage.reviewReasons.join(', ') +
    '. Chưa xác minh tự động nhập kho, hoàn tiền hay điều chỉnh công nợ từ chứng từ trả hàng KiotViet riêng.',
  'Chưa có phiên nội bộ được xác thực để kiểm tra bằng chứng kỹ thuật riêng. Chưa đo văn bản cuối từ ứng dụng AI, số token qua dịch vụ mô hình, bản triển khai Vercel hay giao dịch thử trên CRM. Các mục này được báo riêng và không tính đạt.',
];
const limit = issues.map((x) => '- ' + x).join('\n');
const headline =
  '**Chưa đạt 100/100.** Cùng thang đo nghiệp vụ, điểm tăng từ ' +
  before.summary.universal.score +
  ' lên ' +
  after.summary.universal.score +
  '/100. Tập độc lập đạt ' +
  hold.summary.score +
  '/100. Có ' +
  after.summary.repro.PASS +
  '/' +
  after.summary.repro.total +
  ' ca tái hiện và biến thể đạt. Điểm từng vai trò và các ca còn thiếu ở bên dưới.';
const ordinary =
  'Không cộng điểm các bộ khác thang. Các lượt kiểm tra cùng một nguồn, cùng câu hỏi hoặc biến thể có thể trùng nhau giữa các bộ. PASS ở hợp đồng chỉ công nhận tiêu chí đã kiểm tra. Ở bảng 11 vai trò, PARTIAL có thể gồm ca 0 điểm khi tìm thấy nguồn nhưng thiếu sản phẩm yêu cầu.';
const notMeasured = table(
  ['Hạng mục ngoài các bộ đo', 'Tình trạng', 'Giới hạn'],
  [
    [
      'Nguồn kỹ thuật nội bộ theo danh tính',
      'BLOCKED',
      'Chưa có phiên cấp quyền riêng và bộ bằng chứng được phép công bố.',
    ],
    ['Câu trả lời cuối của ứng dụng AI', 'UNVERIFIED', 'Chỉ đo máy chủ, dữ liệu cấu trúc và văn bản MCP.'],
    ['Triển khai Vercel và phiên bản đang chạy', 'UNVERIFIED', 'Đối chiếu cấu hình và truy vết tệp cục bộ.'],
    ['Số token của mô hình', 'UNVERIFIED', 'Không gọi mô hình trong phép đo.'],
    ['Thực thi ca UAT trên dữ liệu doanh nghiệp', 'UNVERIFIED', 'Các ca sinh ra chưa chạy trên sản phẩm.'],
  ],
);
const splitTable = table(
  ['Tập trên thang mới', 'Ca', 'Trước', 'Sau', 'PASS', 'PARTIAL', 'FAIL'],
  Object.keys(after.splits).map((k) => [
    k,
    after.splits[k].total,
    before.splits[k].score,
    after.splits[k].score,
    ...count(after.splits[k]).slice(1, 4),
  ]),
);
const fileList = () =>
  [
    ...new Set([
      ...(
        execFileSync('git', ['diff', '--name-only', ref, '--'], {
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'pipe'],
        }) +
        '\n' +
        execFileSync('git', ['ls-files', '--others', '--exclude-standard'], {
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'pipe'],
        })
      )
        .split('\n')
        .filter(Boolean),
      'reports/FINAL_SCORECARD.md',
      'reports/BENCHMARK_RESULTS.json',
      'reports/universal-results.jsonl.gz',
    ]),
  ].sort();
const testsLog = file('z', 'suites');
const passed = [...testsLog.matchAll(/(?:ℹ|#) pass (\d+)/g)].map((x) => Number(x[1]));
assert.equal(passed.length, 4, 'Missing focused test summaries');
assert(testsLog.includes('27/27') && !/(?:ℹ|#) (?:fail|skipped|cancelled) [1-9]/.test(testsLog));
const supplemental = table(
  ['Kiểm tra bổ sung', 'Đạt'],
  [
    'Ngữ nghĩa và thay đổi ngữ cảnh',
    'Tích hợp KiotViet',
    'Kiểm kê và khôi phục',
    'Bộ chấm và phân tách dữ liệu',
  ].map((label, i) => [label, passed[i]]),
);
const delta = coverage.delta;
const verify = after.footprint;
const countCases =
  Object.values(after.summary).reduce((a, x) => a + x.total, 0) + independent.length + retired.rows.length;
const sumCases = Object.fromEntries(
  countKeys.map((k) => [
    k,
    Object.values(after.summary).reduce((a, x) => a + x[k], 0) + hold.summary[k] + retired.summary[k],
  ]),
);
assert.equal(
  Object.values(sumCases).reduce((a, b) => a + b),
  countCases,
);
const suites = table(
  ['Phạm vi', 'Lượt', ...countKeys],
  [['Các bộ có mã ca, tính cả độc lập', countCases, ...countKeys.map((k) => sumCases[k])]],
);
const note =
  'Tổng lượt trên đếm từng ca trong các bộ được liệt kê ở bảng hồi quy, cộng 88 ca hồi quy từ tập cũ và 88 ca độc lập mới. Số lượt không phải số câu duy nhất. Các bộ kiểm tra theo nhật ký, phép tính, kiểm tra hạ tầng và kiểm tra lại cùng nhóm không cộng thêm vào đây. Không dùng tổng lượt để tính một điểm chung.';
const files = ['before', 'after', 'independent', 'retired', 'independent-previous'];
fs.writeFileSync(
  'reports/universal-results.jsonl.gz',
  gzipSync(
    [b.universal, z.universal, independent, retired.rows, previousHold.rows]
      .flatMap((rs, i) => rs.map((r) => JSON.stringify({ panel: files[i], ...r })))
      .join('\n') + '\n',
  ),
);
const practical =
  'Để đạt 100, từng vai trò phải có đầu ra đúng nghiệp vụ và đủ bước, từng điều kiện và kết quả phải có nguồn, không có ca sai, thiếu hoặc chưa xác minh. Cần kiểm tra quyền nội bộ trên phiên hợp lệ, thực thi nghiệm thu trên dữ liệu mẫu kiểm soát, đối chiếu mã nguồn cùng phiên bản và chấm độc lập đầu ra ứng dụng AI.';
write(
  'ROOT_CAUSE_ANALYSIS',
  '# Nguyên nhân và xác minh',
  snapshot,
  defects,
  'Các lỗi phát sinh ở chọn nguồn, xác định phạm vi, chuyển dữ kiện thành đầu ra và kiểm tra tính đầy đủ. Thay đổi ở máy chủ MCP và dữ kiện diễn giải. Không sửa hành vi sản phẩm hoặc dữ liệu doanh nghiệp. Mỗi mã ca trong bảng có kiểm tra trực tiếp qua MCP. Chi tiết nằm trong tests/intelligence/regression.mjs.',
  '## Tác động sang vai trò và phân hệ khác',
  matrixTable,
  regression,
  'Việc sửa một tình huống chưa đảm bảo tất cả biến thể. Xem các ca mới sai, các ca chuyển từ đạt sang thiếu và tác động tới truy xuất trong [báo cáo hồi quy](REGRESSION_REPORT.md).',
);
write(
  'BASELINE_REPORT',
  '# Đường cơ sở',
  snapshot,
  inv,
  'Tạo bản tách biệt từ Git, dùng cùng thư viện, cùng bộ chấm và cùng dấu nội dung kho hỏi đáp. Tạo bản dựng và kiểm tra kiểu thành công ở cả hai lần. Không tái sử dụng điểm mẫu bên ngoài làm kết quả đo cục bộ.',
  totals,
  splitTable,
  regression,
  gateTable,
  supplemental,
  retr,
  allRepro,
  notMeasured,
  run,
);
write(
  'AUDIENCE_SCORECARD',
  '# Điểm theo người sử dụng',
  headline,
  def,
  roleTable,
  criteriaMissing,
  detail,
  '## Theo dạng đầu ra',
  outputs,
  ordinary,
  '## Tiêu chí và trọng số',
  table(
    ['Vai trò', 'Tiêu chí và điểm'],
    named.map((a, i) => [a, hold.rubric[i].map(([k, v]) => k + ' ' + v).join(' · ')]),
  ),
  'Mỗi vai trò có 8 ca độc lập. Không đánh đồng điểm thấp với trả lời sai toàn bộ, hoặc coi điểm 0 do thiếu ca thử là đã đạt. Dữ liệu từng tiêu chí nằm trong [bản ghi nén](universal-results.jsonl.gz).',
);
write(
  'CROSS_MODULE_REPORT',
  '# Đối chiếu theo phân hệ',
  inv,
  moduleNote,
  moduleTable,
  '## Chủ đề chung',
  matrixTable,
  ordinary,
  'Chi tiết theo vai trò của từng phân hệ ở trường modules trong [kết quả](BENCHMARK_RESULTS.json). Ba mươi lăm chiều kiểm kê chức năng và nguồn được tách trong [ma trận chức năng](FEATURE_COVERAGE_MATRIX.md).',
);
write(
  'CROSS_AUDIENCE_REPORT',
  '# Đối chiếu giữa các vai trò',
  def,
  roleTable,
  matrixTable,
  'Bộ cũ kiểm tra 400 tài liệu với 11 cách trình bày, tổng cộng 4.400 lượt. Cùng chữ ký dữ kiện chưa chứng minh mọi người đọc đều nhận được kết quả cần thiết. Bảng trên tách đúng nguồn, đủ ý nghiệp vụ và phần thật sự hiển thị cho từng người đọc.',
  checksTable,
);
write(
  'CROSS_TOOL_REPORT',
  '# Kiểm tra công cụ MCP',
  toolsTable,
  'Mỗi công cụ có một ca hợp đồng trực tiếp. Điểm 100 nghĩa là qua ca đó. Các tham số và điều kiện chấp nhận ở evaluation/contracts.mjs. Kiểm tra riêng 44 tổ hợp vai trò và tình huống, truy vấn cũ và các cặp gọi công cụ. Chưa có ma trận mọi tổ hợp tham số cho từng công cụ.',
  allRepro,
  checksTable,
  'legacy kiểm tra lời gọi search_qa chỉ truyền query và limit trên cặp có phép đối chiếu. native so sánh JSON văn bản và structuredContent theo giá trị. markdown đo cùng nội dung qua văn bản có nguồn. Dấu — là không có cặp đo. Không suy ra chất lượng ứng dụng AI từ các kiểm tra này.',
  notMeasured,
);
write(
  'VERSION_ISOLATION_REPORT',
  '# Cô lập phiên bản, kênh và màn hình',
  table(
    ['Ca', 'Trước', 'Sau', 'Nguồn chính'],
    z.repro.flatMap((r, i) =>
      /version|v1-|v2-|screen|uat|copy|return|comparison|calendar/.test(r.id)
        ? [[r.id, b.repro[i].result, r.result, r.source?.[0]]]
        : [],
    ),
  ),
  'Các ca kiểm tra riêng việc chọn phiên bản, chuyển ở lượt sau, trường hợp chưa biết, phạm vi màn hình, kênh qua API và phân biệt Salon. Tách lựa chọn tạo cơ hội ở V1 khỏi luồng đồng bộ khách ở V2.',
  '## Biến thể kiểm chứng',
  table(
    ['Ca', 'Biến đổi', 'Trạng thái', 'Điểm', 'Kết quả'],
    z.universal.filter((r) => r.variation).map((r) => [r.id, r.variation, r.status, r.points, r.result]),
  ),
  issues[2],
);
write(
  'GENERALIZATION_REPORT',
  '# Khả năng áp dụng ngoài các câu đã sửa',
  headline,
  totals,
  splitTable,
  def,
  roleTable,
  latest,
  independentNote,
  polarityNote,
  progress,
  conflicts,
  '## Kiểm tra độc lập',
  'Giữ lại ' +
    hold.isolation.groups.length +
    ' chủ đề, mỗi chủ đề 11 vai trò. Dùng ' +
    hold.calls +
    ' lượt gọi cho ' +
    hold.summary.total +
    ' ca. So khớp nguồn, nội dung, câu nguyên văn và độ gần với ' +
    hold.isolation.checked +
    ' mục trước đó. Độ tương đồng Jaccard lớn nhất là ' +
    n(Math.max(...hold.isolation.groups.map((g) => g.maxJaccard)), 4) +
    '. Mã tập kiểm tra là `' +
    hold.isolation.panelHash +
    '`. Dùng tài liệu của kho làm chuẩn, chưa có hội đồng nghiệp vụ hoặc kiểm tra độc lập trên sản phẩm.',
  table(
    ['Phân hệ giữ lại', 'Ca', 'Điểm', 'PASS', 'PARTIAL', 'FAIL'],
    Object.entries(hold.modules).map(([k, v]) => [k, v.total, v.score, v.PASS, v.PARTIAL, v.FAIL]),
  ),
  checksTable,
  criteriaMissing,
  detail,
  'Tập tách theo nguồn và chủ đề trong ma trận mới. Một số tên phân hệ từng xuất hiện ở bộ cũ. Các bộ mang tên holdout hoặc fresh của vòng trước được coi là hồi quy. Không hiệu chỉnh máy chủ theo kết quả tập độc lập này. Nếu dùng lỗi của tập này để sửa, chuyển ca sang hồi quy và tạo tập mới.',
  ordinary,
);
write(
  'REGRESSION_REPORT',
  '# So sánh hồi quy',
  snapshot,
  suites,
  note,
  regression,
  gateTable,
  supplemental,
  retr,
  allRepro,
  warnings,
  '## Lỗi và biến động',
  limit,
  'Danh sách ca chuyển trạng thái trong [kết quả dạng máy đọc](BENCHMARK_RESULTS.json). Các ca từ FAIL sang PARTIAL được tính hết FAIL, chỉ chuyển hẳn sang PASS mới được tính mới PASS.',
  'Bộ kiểm tra bắt buộc gồm kiểm tra mã, quyền, công thức, nạp lại kho, 1.473 câu, 550 và 100 truy vấn truy xuất. Hai tập truy xuất được chấm theo ngưỡng riêng. Phép tính độc lập dùng ' +
    after.calculations.arithmetic +
    ' ví dụ và ' +
    after.calculations.timeline +
    ' ca thời gian cho một công thức. Không coi việc tìm thấy 37 tài liệu công thức là thực thi chính xác 37 phép tính.',
  'Trạng thái của các phép đo ngoài phạm vi',
  notMeasured,
  run,
);
write(
  'PERFORMANCE_REPORT',
  '# Hiệu năng và phạm vi triển khai',
  performanceTable,
  'Đo cục bộ qua MCP trong bộ nhớ, bốn lượt với 31 câu và một nhóm 10 yêu cầu đồng thời. P50, P95 và P99 theo thứ tự mẫu. Lần đầu gồm mở kết nối và tìm kiếm. Kích thước chỉ mục là số byte của phần dữ liệu đã nạp khi ghi JSON. RSS là đỉnh của cả tiến trình. Số byte không phải số token.',
  '## Kiểm tra tệp triển khai',
  'Cấu hình Vercel hiện đặt thời hạn 60 giây và 1.024 MiB cho api/mcp.ts. Truy vết tĩnh từ mã đã dựng, cộng tệp tri thức được chỉ định, cho ' +
    verify.traceFiles +
    ' tệp và ' +
    verify.traceBytes +
    ' byte chưa nén. Thiếu ' +
    verify.missing +
    ' tệp kho, phát hiện ' +
    verify.fixtureCount +
    ' tệp kiểm thử trong phạm vi dò và ' +
    verify.traceWarnings +
    ' cảnh báo. Bản gốc dùng thư mục thư viện liên kết nên không so trực tiếp dung lượng gói. Chưa chạy bản đóng gói trên Vercel và chưa xác minh phiên bản đang phục vụ.',
  'Giới hạn truy xuất phụ, tái sử dụng chỉ mục theo kho và kiểm tra dấu nguồn theo đối tượng tài liệu. CI theo dõi độ trễ P95, kích thước P95, khởi động, lỗi và bộ nhớ. Ngưỡng cảnh báo kỹ thuật do dự án đặt để phát hiện biến động lớn, chưa phải cam kết tốc độ dịch vụ.',
  '~~~sh\nnpm run quality:performance\nnpm run quality:footprint\nnpm run quality:budget\n~~~',
);
write(
  'UNRESOLVED_ISSUES',
  '# Phần chưa xác minh và lỗi còn lại',
  headline,
  limit,
  notMeasured,
  '## Theo mức độ ưu tiên',
  '1. Kiểm tra từng câu trả lời đủ nguồn nhưng thiếu đầu ra. Tách sai nghiệp vụ và sự khác biệt do yêu cầu trích nguyên văn. Không nới điều kiện để làm tăng điểm.\n2. Bổ sung kết quả sau thao tác, cặp dữ liệu hợp lệ và vi phạm, phạm vi quyền và điều kiện thất bại trước khi ký UAT.\n3. Rà cảnh báo nguồn, kiểm tra hành vi sản phẩm và duyệt cập nhật kho theo phiên bản. Đo lại trên tập độc lập mới sau khi sửa.',
  practical,
);
const { responseJsonSchema } = await import('../../dist/src/mcp/structured-output.js');
fs.writeFileSync('reports/response.schema.json', JSON.stringify(responseJsonSchema, null, 2) + '\n');
const changed = fileList();
const report = {
  reference: ref,
  head: current,
  version: coverage.version,
  generatedAt: coverage.generatedAt,
  inventory,
  knowledgeCheck,
  supplementalPasses: passed,
  coverage: coverage.summary,
  reviewReasons: coverage.reviewReasons,
  delta,
  changed,
  before,
  after,
  holdout,
  improvements,
  independentDiff,
  retired: { summary: retired.summary, panelHash: retired.panelHash, calls: retired.calls },
  total,
  caseRuns: { total: countCases, ...sumCases },
  quality,
  diffs,
  modules: mods,
  commonTopics: matrix,
  issues,
  reproduction: z.repro.map((r, i) => ({
    id: r.id,
    tool: r.name,
    before: b.repro[i].result,
    after: r.result,
    status: r.status,
    evidence: r.source,
  })),
  other: {
    internalAccess: 'BLOCKED',
    clientAI: 'UNVERIFIED',
    production: 'UNVERIFIED',
    tokens: 'UNVERIFIED',
    executedProductUAT: 'UNVERIFIED',
  },
};
fs.writeFileSync('reports/BENCHMARK_RESULTS.json', JSON.stringify(report, null, 2) + '\n');
write(
  'FINAL_SCORECARD',
  '# Getfly CRM v6 · Kết quả kiểm chứng',
  headline,
  '## Riêng vòng cải thiện mới nhất',
  latest,
  independentNote,
  polarityNote,
  progress,
  'Xem [báo cáo vòng cải thiện](ITERATION_REPORT.md) cho từng nguyên nhân, ca kiểm tra và giới hạn xác minh.',
  '## So sánh với bản gốc trong Git',
  snapshot,
  inv,
  '## Kết quả chính',
  totals,
  def,
  roleTable,
  criteriaMissing,
  detail,
  suites,
  note,
  '## Kết quả từng bộ',
  regression,
  splitTable,
  ordinary,
  '## Theo đầu ra',
  outputs,
  '## Kiểm tra dữ liệu và trình bày',
  checksTable,
  '## Phân hệ',
  moduleNote,
  moduleTable,
  '## Công cụ MCP',
  'Điểm mỗi công cụ chỉ áp dụng cho ca hợp đồng đã chạy. Kiểm tra chéo và phạm vi đo nằm trong [báo cáo công cụ](CROSS_TOOL_REPORT.md).',
  toolsTable,
  '## Lỗi đã xử lý',
  defects,
  '## Lỗi còn lại và giới hạn',
  limit,
  notMeasured,
  practical,
  '## Xây dựng và kiểm tra',
  'Kiểm tra kiểu và tạo bản dựng thành công cho cả hai bản. Các bộ theo nhật ký chạy với HTTP trong bộ nhớ. Không cộng kiểm tra lặp vào tổng.',
  gateTable,
  supplemental,
  retr,
  '## Hiệu năng',
  performanceTable,
  'Xem [đo hiệu năng](PERFORMANCE_REPORT.md) và [kiểm kê nguồn](EVIDENCE_COVERAGE.md).',
  '## Cách chạy lại',
  run,
  'Lệnh cuối tạo thư mục tạm, dựng bản gốc từ Git, dùng cùng bộ đánh giá cho hai bản, chạy tập độc lập và cập nhật báo cáo. Dùng Node 22 hoặc mới hơn với thư viện đã cài từ tệp khóa. Kết quả chi tiết nằm ở [JSON](BENCHMARK_RESULTS.json) và [các ca đã chấm](universal-results.jsonl.gz).',
  '## Tệp thay đổi',
  changed.map((p) => '- `' + p + '`').join('\n'),
);
console.log(
  JSON.stringify({
    caseRuns: report.caseRuns,
    before: before.summary.universal,
    after: after.summary.universal,
    holdout: hold.summary,
    modules: mods.length,
    files: changed.length,
  }),
);
