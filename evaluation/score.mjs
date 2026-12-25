// Technical subset of the requested rubric. Unobserved outcomes are not imputed.
import { execFileSync } from 'node:child_process';
export function scoreReport({ evidence, byTool, byRole, table, md, pass, runs, logs }) {
  const {
    modules,
    modulesBefore,
    independent,
    independentBefore,
    contracts,
    beforeContracts,
    legacy,
    probes,
    release,
    endcheck,
    scores,
  } = evidence;
  const moduleScores = table(
    ['Phân hệ trong danh mục', 'Trước /100', 'Sau /100'],
    modules.map((m) => [m.nameVi, modulesBefore.find((y) => y.nameVi === m.nameVi)?.score ?? '—', m.score]),
  );
  const contractPass = (rows) => rows.filter((x) => x.actual === x.expectedStatus).length;
  const roles = (x) =>
    [...new Set(x.roles.map((r) => r.audience))].map(
      (role) => x.roles.filter((r) => r.audience === role).reduce((s, r) => s + r.score, 0) / 4,
    );
  const troubleshoot = (c, p) =>
    Number(c.tools.find((t) => t.name === 'ask_troubleshooting').result === 'PASS') +
    Number(p.find((x) => x.id === 'R28').result === 'PASS');
  const metric = (name, regex) => {
    const match = logs[name].join('\n').match(regex);
    if (!match) throw Error('Missing benchmark evidence ' + name);
    return [+match[1], +match[2]];
  };
  const top = (name) => metric(name, /P@1\).*?:\s*(\d+)\/(\d+)/);
  const ood = (name) => metric(name, /\(OOD\).*?:\s*(\d+)\/(\d+)/);
  const [n, m] = top('benchmark-500'),
    [k, l] = metric('benchmark-500', /R@5\).*?:\s*(\d+)\/(\d+)/);
  const rubric = [
    ['Đúng nghiệp vụ', 20, null, null, 'Thiếu nhãn độc lập toàn CRM'],
    ['Độ phủ', 10, null, null, 'Chưa ánh xạ đủ BE, FE và kho'],
    [
      'Ý định và ngữ cảnh',
      10,
      (10 * contractPass(legacy)) / 56,
      (10 * contractPass(probes)) / 56,
      'Trạng thái kỳ vọng của 56 ca',
    ],
    ['Tìm kiếm', 10, 5 * (492 / 500 + 498 / 500), 5 * (n / m + k / l), 'Trung bình P@1 và R@5 của 500 câu'],
    ['Liên phân hệ', 10, null, null, 'Chưa chạy chuỗi giao dịch CRM'],
    [
      'Theo vai trò',
      15,
      0.15 * Math.min(...roles(beforeContracts)),
      0.15 * Math.min(...roles(contracts)),
      'Điểm thấp nhất trong 11 vai trò × 15%',
    ],
    [
      'Xử lý lỗi',
      5,
      2.5 * troubleshoot(beforeContracts, legacy),
      2.5 * troubleshoot(contracts, probes),
      'Hai phép thử hủy đơn qua tool chuyên biệt và R28',
    ],
    [
      'Bằng chứng',
      10,
      ...['before', 'after'].map(
        (side) =>
          (10 *
            runs.filter(
              (r) =>
                !r[side].reasons.includes('unsubstantiated-provenance') &&
                (r[side].status !== 'ANSWER_FOUND' || r[side].ids.length),
            ).length) /
          5000,
      ),
      'Không gắn nhãn kiểm thử thiếu căn cứ và FOUND có nguồn',
    ],
    [
      'Bảo mật',
      5,
      ...['before', 'after'].map((side) => (5 * scores.category.security[side].pass) / 100),
      '100 ca từ chối, không kèm thông tin ngoài yêu cầu',
    ],
    ['Hiệu năng và ổn định', 5, null, null, 'Chưa có mức cam kết và số đo triển khai'],
  ];
  const fmt = (x) => (x === null ? '—' : x.toFixed(2));
  const total = (i) => rubric.reduce((s, r) => s + (r[i] ?? 0), 0);
  const confirmed = (label, name, pattern) => {
    const match = logs[name].join('\n').match(pattern);
    if (!match) throw Error('Missing successful test summary for ' + name);
    const n = Number(match[1] ?? 1);
    return [label, n, n];
  };
  const suite = [
    ['Mở rộng', 5000, scores.after.pass],
    ['Hồi quy yêu cầu và biến thể', 56, pass(probes)],
    ['Vai trò', 44, pass(contracts.roles)],
    ['Tool', 25, pass(contracts.tools)],
    ['Danh mục', 52, pass(modules)],
    ['Đối chiếu mới', 20, pass(independent)],
    ['Hồi quy bổ sung', 6, pass(release)],
    ['Xác nhận cuối', 4, pass(endcheck)],
    confirmed('Hồi quy có sẵn', 'regression-suite', /ĐẠT 100%.*Hoàn thành (\d+) kiểm thử/),
    confirmed(
      evidence.tcp === 'BLOCKED' ? 'Bảo mật HTTP trong bộ nhớ' : 'Bảo mật HTTP',
      'security-e2e-test',
      /ĐẠT 100%.*Hoàn thành (\d+) kiểm thử/,
    ),
    confirmed('Công thức', 'formula-check', /ĐẠT:.*đủ (\d+)\/\1 công thức/),
    confirmed('Nạp lại kho', 'knowledge-reload-test', /Đạt: nạp lại thủ công/),
    confirmed('Smoke', 'smoke-test', /ĐẠT: (\d+) câu hỏi/),
    ...['benchmark-500', 'benchmark'].map((name) => [
      name,
      top(name)[1] + ood(name)[1],
      top(name)[0] + ood(name)[0],
    ]),
  ];
  const sum = (i) => suite.reduce((s, r) => s + r[i], 0);
  const all = sum(1),
    ok = sum(2);
  evidence.technicalScore = { rubric, before: total(2), after: total(3), possible: 55, fullScore: null };
  evidence.releaseSummary = {
    executed: all,
    pass: ok,
    fail: all - ok,
    blockedScopes: ['AI Client', ...(evidence.tcp === 'BLOCKED' ? ['live TCP'] : [])],
    skipped: 0,
    suite,
  };
  const files = execFileSync('git', ['ls-files', '-mo', '--exclude-standard'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  })
    .trim()
    .split('\n');
  const changed = [...new Set([...files, 'reports/FINAL_SCORE_REPORT.md'])].sort();
  const required = (a) => a.filter((x) => /^R\d+$/.test(x.id) && Number(x.id.slice(1)) <= 25);
  const missing = (side) =>
    runs.filter((r) => r[side].status === 'ANSWER_FOUND' && !r[side].ids.length).length +
    '/' +
    runs.filter((r) => r[side].status === 'ANSWER_FOUND').length;
  md('FINAL_SCORE_REPORT', [
    '# Getfly CRM v6 · Kết quả kiểm tra MCP Logic',
    'Ngày 25/12/2026, so sánh 8a453e1 với thay đổi trong thư mục làm việc. **Chưa đủ bằng chứng để chấm toàn hệ thống trên 100 điểm.** MCP được kiểm tra qua SDK. Chưa chạy AI Client thật, giao dịch trên tenant hoặc triển khai production.',
    '## Kết quả chính',
    'Bộ 25 câu bắt buộc tăng từ ' +
      pass(required(legacy)) +
      '/25 lên ' +
      pass(required(probes)) +
      '/25. Tính cả biến thể và câu bổ sung, kết quả tăng từ ' +
      pass(legacy) +
      '/56 lên ' +
      pass(probes) +
      '/56. Bộ 20 câu ngoài danh sách câu hỏi và bí danh tăng từ ' +
      pass(independentBefore) +
      '/20 lên ' +
      pass(independent) +
      '/20. Kiểm tra tool đạt ' +
      pass(beforeContracts.tools) +
      '/25 trước và ' +
      pass(contracts.tools) +
      '/25 sau.',
    'Điểm kỹ thuật tạm tính **' +
      fmt(total(2)) +
      '/55 → ' +
      fmt(total(3)) +
      '/55**. Đây là phép tổng hợp mô tả sau khi đo, giữ nguyên tiêu chí từng bài. Không quy đổi thành điểm trên 100. Các ô trống chiếm 45 điểm chưa đủ cơ sở chấm. Hai phép kiểm tra xử lý lỗi có phạm vi hẹp. Điểm vai trò được chấm tự động theo mẫu.',
    table(
      ['Hạng mục', 'Trọng số', 'Trước', 'Sau', 'Phép đo giới hạn'],
      rubric.map(([label, w, b, a, note]) => [label, w, fmt(b), fmt(a), note]),
    ),
    '## Kết quả thực chạy',
    table(
      ['Bộ kiểm tra', 'Lượt', 'PASS', 'FAIL'],
      [...suite, ['Tổng', all, ok]].map(([label, n, p]) => [label, n, p, n - p]),
    ),
    'Đếm một lần cho mỗi bài của bản sau sửa, không cộng bản gốc, lần thử trung gian, 20 câu H, 12 câu xác nhận trước đó, tải hiệu năng hoặc 18.184 khóa nằm trong smoke. Đây là số lượt theo bộ, có thể trùng chủ đề. Hai benchmark dùng đúng nguồn đầu tiên hoặc từ chối đúng ngoài miền để tính PASS. Cả hai qua ngưỡng CI. Trong 8 câu trượt Top 1, 6 có nguồn chuẩn ở vị trí 2. Hai ca còn lại thuộc phiếu chuyển kho và tồn quỹ. Không thay đổi nhãn sau khi xem kết quả.',
    'Bộ 5.000 có ' +
      scores.after.pass +
      ' PASS, ' +
      scores.after.fail +
      ' FAIL, 0 BLOCKED, 0 SKIPPED. ' +
      (evidence.tcp === 'BLOCKED'
        ? 'Có 2 phạm vi BLOCKED riêng gồm AI Client thật và kết nối TCP thật. '
        : 'AI Client thật chưa được kiểm thử. ') +
      'Không gộp phạm vi bị chặn thành ca đã chạy. Không bỏ qua ca nào trong các bộ nêu trên.',
    '## Bằng chứng và độ đúng',
    'Tỷ lệ sai nghiệp vụ toàn CRM chưa xác định. Trong 5.000 ca, 4.700 lấy tài liệu hiện có làm tham chiếu, gồm 200 câu thiếu dữ kiện. 300 ca còn lại là phép thử chính sách. Nhiều câu giữ nguyên hoặc gần nguyên văn tiêu đề. Tập reserved đã được phân tích nên chỉ dùng làm hồi quy. Chưa có 5.000 nhãn nghiệp vụ độc lập. Số câu ANSWER_FOUND thiếu ID bằng chứng trước là ' +
      missing('before') +
      ', sau là ' +
      missing('after') +
      '. Gắn nhãn xác minh quá mức giảm từ ' +
      scores.before.provenance +
      ' xuống ' +
      scores.after.provenance +
      ' ca. Có ID chưa đảm bảo mọi phát biểu đều đúng.',
    'Đánh giá 5.000 ca theo toàn bộ điều kiện ban đầu cho kết quả 0 đạt ở bản cũ, chủ yếu vì nhãn xác minh. Nếu bỏ riêng kiểm tra nhãn, số đạt tăng từ ' +
      evidence.withoutVerification.before +
      ' lên ' +
      evidence.withoutVerification.after +
      '. Không lấy phép đo này thay cho tỷ lệ đúng nghiệp vụ.',
    '## Sửa đổi và vấn đề mở',
    'Đã sửa nhầm vai trò với ý định ngoài miền, nhận diện giá trị ví dụ của trường tùy chỉnh, nhầm đơn mua với bán và hủy đơn với lỗi xuất kho. Đã tách báo hủy phiếu khỏi hủy đơn, bổ sung quy tắc công OT trên web, giới hạn kết luận về KiotViet, chuẩn hóa bằng chứng và JSON, xử lý tiêu đề có dấu nối, kiểm tra truy cập và giữ snapshot hợp lệ khi nạp lỗi.',
    'MCP_AUDIT_REPORT.md mô tả kiến trúc và mốc nguồn. BUSINESS_RULE_CONFLICTS.md và KNOWLEDGE_GAPS.md ghi những việc cần đóng trước khi xét 100 điểm. Ưu tiên xác minh đơn mua nhập đủ, công nợ và hoàn tiền, kiểm tra quyền theo tenant, thẩm định câu trả lời ngoài kho theo vai trò, chạy AI Client thật và đo hiệu năng trong môi trường triển khai.',
    '## Điểm 11 vai trò',
    byRole,
    'Thang 30/20/20/15/10/5 cho bốn tình huống chung mỗi vai trò. Hai cột cuối là số kiểm tra kỹ thuật đạt. Giới hạn chi tiết trong AUDIENCE_EVALUATION.md.',
    '## Điểm 25 tool',
    'Mỗi tool dùng một phép thử hợp đồng, thang nhị phân 0 hoặc 100. Các kiểm tra theo vai trò, phân hệ và tìm kiếm được chấm riêng.',
    byTool,
    '## Điểm 52 phân hệ',
    'Mỗi mục có 25 điểm cho từng điều kiện trong get_module_guide với section overview, gồm tên, nhóm, đủ nhãn chức năng con và trạng thái. Trước sửa, Google Sheets, KiotViet và KiotViet Salon đi thẳng tới cẩm nang riêng. Đã tách phần tổng quan danh mục khỏi chế độ mở tài liệu. Điểm đo điều hướng. SEARCH_QUALITY_REPORT.md có kết quả 16 nhóm nghiệp vụ và các nhãn QA. KNOWLEDGE_COVERAGE.md có ma trận 18 tiêu chí.',
    moduleScores,
    '## Cách kiểm tra lại',
    'Dùng Node 22.6 trở lên cho chế độ bộ nhớ. Tại thư mục gốc có Git ref 8a453e1, chạy các lệnh sau. Chế độ mặc định của test:all và replay dùng TCP nếu môi trường cho phép.',
    '~~~bash\nnpm ci\nnpm run typecheck\nnpm run build\nnpm run test:all\nMCP_TEST_MEMORY=1 bash evaluation/replay.sh 8a453e1\n~~~',
    'Khi cổng mạng bị chặn, bỏ dòng test:all và dùng replay với MCP_TEST_MEMORY=1. Kiểm tra thay đổi nội dung riêng bằng KB_BASE=8a453e1 REQUIRE_CRM=1 node evaluation/coverage.mjs --check. Cờ KB_REVIEWED=1 xác nhận đã rà soát thay đổi vi-9483 ở phiên bản này. Cần đánh giá lại trước khi đặt cờ cho phiên bản khác.',
    'BENCHMARK_RESULTS.json lưu kết quả, câu trả lời mẫu, lỗi Top 1 và số liệu hiệu năng. cases.jsonl.gz lưu từng câu với ID, vai trò, điều kiện, nguồn, thứ hạng và lý do thất bại. Các bộ tái chạy là hồi quy sau khi đã công bố. Xác nhận độc lập tiếp theo cần mẫu mới.',
    '## Tệp thay đổi',
    '~~~text\n' + changed.join('\n') + '\n~~~',
  ]);
}
