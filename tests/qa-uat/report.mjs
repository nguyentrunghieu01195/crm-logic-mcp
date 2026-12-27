// Read both complete runs. Never derive reference outcomes from a server response.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const dir = process.argv[2];
assert(dir, 'Specify the folder containing before/after snapshots');
const read = (f) => JSON.parse(readFileSync(join(dir, f + '.json')));
const archive = {};
const same = new Set(),
  prior = new Set();
for (const [panel, count] of [
  ['matrix', 520],
  ['fresh', 124],
  ['blind', 18],
]) {
  const before = read('before-' + panel),
    after = read('after-' + panel);
  assert.equal(before.panelHash, after.panelHash);
  same.add(after.server);
  prior.add(before.server);
  for (const side of [before, after]) {
    assert.equal(side.rows.length, count);
    assert.equal(new Set(side.rows.map((r) => r.id)).size, count);
    assert.equal(new Set(side.rows.map((r) => r.question)).size, count);
  }
  for (let i = 0; i < count; i++)
    for (const key of ['id', 'question', 'source', 'params', 'module', 'role'])
      assert.deepEqual(before.rows[i][key], after.rows[i][key]);
  archive[panel] = { before, after };
}
assert.equal(same.size, 1);
assert.equal(prior.size, 1);
assert.notEqual([...same][0], [...prior][0]);
const group = (side, key) =>
  key === 'matrix' || key === 'blind'
    ? archive[key][side].rows
    : archive.fresh[side].rows.filter((r) => r.id.startsWith(key + '-'));
const pass = (rows) => rows.filter((r) => r.result === 'PASS').length;
const ratioWith = (rows, predicate) => rows.filter(predicate).length + '/' + rows.length;
const ratio = (rows) => pass(rows) + '/' + rows.length;
const names = {
  matrix: 'Kiểm tra theo quy tắc',
  transfer: 'Cách diễn đạt mới trên 52 phân hệ',
  editorial: 'Câu viết tay đã chuyển sang hồi quy',
  blind: 'Câu viết tay độc lập cuối vòng',
};
const lines = [
  '# Kiểm tra QA và UAT trên 52 phân hệ',
  '',
  'Ngày 27/12/2026. Mỗi yêu cầu được gửi qua MCP trên cùng kho tiếng Việt ở hai bản. Mốc trước là bản làm việc ngay trước vòng cải thiện QA và UAT. Bảng đếm câu trả lời đạt đủ tiêu chí tự động. Các kịch bản sinh ra vẫn chưa chạy trên CRM.',
  '',
  '| Bộ câu hỏi | Trước | Sau | QA đạt | UAT đạt | Một phần | Không đạt | Lỗi chạy |',
  '|---|---:|---:|---:|---:|---:|---:|---:|',
];
for (const [key, label] of Object.entries(names)) {
  const a = group('after', key),
    b = group('before', key);
  lines.push(
    '| ' +
      [
        label,
        ratio(b),
        ratio(a),
        ...['QA', 'UAT'].map((k) => ratio(a.filter((r) => r.role === k))),
        ...['PARTIAL', 'FAIL', 'BLOCKED'].map((k) => a.filter((r) => r.result === k).length),
      ].join(' | ') +
      ' |',
  );
}
const main = group('after', 'matrix'),
  transfer = group('after', 'transfer');
const sources = new Set(main.map((r) => r.source));
const mods = [...new Set(main.map((r) => r.module))];
assert.equal(mods.length, 52);
const changed = transfer.filter((r) => r.role === 'QA' && !sources.has(r.source)).length;
const successful = mods.filter((m) =>
  main.filter((r) => r.module === m).every((r) => r.result === 'PASS'),
).length;
const blind = group('after', 'blind');
lines.push(
  '',
  '**Giới hạn của phép đo.** Bộ 520 yêu cầu dùng 5 cách hỏi cho mỗi vai trò ở mỗi phân hệ, dựa trên ' +
    sources.size +
    ' nguồn. Có ' +
    successful +
    '/52 phân hệ đạt đủ 10 yêu cầu. Các mẫu có dùng lại thuật ngữ trong danh mục. Trong 52 cặp đổi cách hỏi, ' +
    changed +
    ' cặp dùng nguồn ngoài bộ 520. Mỗi cặp gồm một câu QA và một câu UAT cho cùng nghiệp vụ. Không cộng điểm các bộ thành một tỷ lệ chính xác chung.',
  '',
  'Bộ 20 câu viết tay đã được xem để cải thiện xử lý câu hỏi nên chỉ còn giá trị hồi quy. Sau khi cố định mã, bộ độc lập cuối vòng dùng 9 tình huống khác, mỗi tình huống có hai yêu cầu. Đã loại câu trùng sau chuẩn hóa, nguồn từng dùng trong các tập đối chiếu và câu gần trùng theo ngưỡng Jaccard 0,60 trên từ. Kho tri thức vẫn chứa các tài liệu tham chiếu. Bộ nhỏ này chưa đủ để suy rộng ra toàn bộ sản phẩm.',
  '',
  'Trong bộ độc lập, câu về phân quyền đạt ' +
    ratio(blind.filter((r) => r.kind === 'right')) +
    ', câu về quy trình đạt ' +
    ratio(blind.filter((r) => r.kind === 'workflow')) +
    '. Một nguồn khác có nội dung tương đương vẫn bị tính trượt nếu chưa được xác nhận. Thiếu căn cứ và hỏi lại cũng không được tính đạt.',
  '',
  '## Vì sao các câu hỏi tự do còn trượt',
  '',
  'Trong 18 yêu cầu độc lập, hệ thống chọn đúng nguồn đầu tiên cho ' +
    ratioWith(blind, (r) => r.actual === r.source) +
    '. Có ' +
    blind.filter((r) => r.actual === r.source && !r.rows?.length).length +
    ' yêu cầu đã tìm thấy nguồn nhưng chưa tạo được ca nào. Ví dụ, tài liệu về gửi lại phiếu lương nêu rõ việc gửi lại không xác nhận thay nhân viên. Hệ thống chưa chuyển được mô tả này thành bước thử và trạng thái cần quan sát.',
  '',
  'Sáu yêu cầu đổi cách hỏi chưa đạt thuộc ba phân hệ. Với thông tin nhạy cảm của khách hàng, hệ thống chọn tài liệu chung. Với kho hàng, hệ thống sinh đủ hai ca nhưng vẫn báo thiếu thông tin. Với mẫu trò chuyện, cùng tên thao tác dẫn tới hai chính sách quyền khác nhau nên cần xác định kênh trước khi nghiệm thu.',
  '',
  '## Ví dụ đầu ra đã đối chiếu',
  '',
  'Khi cập nhật sản phẩm, thử riêng trường Chiết khấu (%). Quy tắc chỉ xác định kiểu số và cận dưới. Khoản chiết khấu bằng 0 có thể qua bước kiểm tra này mà chưa đủ để kết luận sản phẩm sẽ lưu thành công.',
  '',
  '| Dữ liệu thử | Kết quả mong đợi |',
  '|---|---|',
  ...main.find((r) => r.id === 'fc49-2-UAT').rows.map((t) => '| ' + t.input + ' | ' + t.then + ' |'),
  '',
  'Nguồn tham chiếu của hai ca là `' + main.find((r) => r.id === 'fc49-2-UAT').source + '`.',
  '',
  '## Cách chấm',
  '',
  '- Kiểm tra nội dung JSON khớp dữ liệu có cấu trúc, đúng vai trò, số ca, nguồn của từng ca và trạng thái trả lời đầy đủ.',
  '- Đối chiếu dữ liệu thử với kết quả từng ca, gồm kiểu dữ liệu, giới hạn, quyền bắt buộc, nhánh lựa chọn và phép tính. Kiểm tra các cụm điều kiện và kết quả từ tài liệu đối với quy trình.',
  '- QA cần dữ liệu giả lập và trạng thái chưa thực thi. UAT cần bước thực hiện, kết quả đạt, tiêu chí không đạt riêng và bàn giao. Không tính tiêu đề hoặc dòng hướng dẫn vào số ca.',
  '- Người dùng cuối chưa nghiệm thu trên môi trường thật. Chưa đánh giá cách một ứng dụng AI khác diễn đạt lại kết quả. Bộ kiểm tra nguồn vẫn báo phiên bản mã máy chủ và giao diện khác mốc kho tri thức.',
  '',
  '## Theo phân hệ',
  '',
  '| Phân hệ | QA theo quy tắc | UAT theo quy tắc | Cặp đổi cách hỏi |',
  '|---|---:|---:|---:|',
);
for (const m of mods) {
  const a = main.filter((r) => r.module === m);
  lines.push(
    '| ' +
      [
        m,
        ...['QA', 'UAT'].map((k) => ratio(a.filter((r) => r.role === k))),
        ratio(transfer.filter((r) => r.module === m)),
      ].join(' | ') +
      ' |',
  );
}
lines.push(
  '',
  '## Những tình huống viết tay cần xem lại',
  '',
  '| Câu hỏi QA | Nguồn đối chiếu | Nguồn đầu tiên | Trạng thái |',
  '|---|---|---|---|',
);
for (const r of [...blind, ...group('after', 'editorial')].filter(
  (r) => r.role === 'QA' && r.result !== 'PASS',
))
  lines.push('| ' + [r.question, r.source, r.actual ?? 'Chưa chọn', r.status ?? r.result].join(' | ') + ' |');
lines.push(
  '',
  '## Tái lập và kiểm tra',
  '',
  'Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat`. Bộ kiểm tra phát lại từng câu, so sánh tiêu chí bị mất và đối chiếu cặp đầu vào, kết quả, nguồn giữa QA và UAT. [Dữ liệu trước và sau](qa-uat-results.json.gz) lưu câu hỏi, đầu ra từng ca, trạng thái và các tiêu chí trượt. Bộ độc lập đã công bố chỉ được dùng cho hồi quy ở vòng tiếp theo.',
  '',
  'Mã nhận diện bản trước là `' + [...prior][0] + '`. Bản sau là `' + [...same][0] + '`.',
  '',
);
writeFileSync('reports/qa-uat-results.json.gz', gzipSync(JSON.stringify(archive)));
writeFileSync('reports/QA_UAT.md', lines.join('\n'));
