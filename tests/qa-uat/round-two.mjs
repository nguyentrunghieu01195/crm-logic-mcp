import { compare } from './comparison.mjs';
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
const { archive, rows, byId, before, after } = compare(
  process.argv[2],
  'reports/qa-uat-results.json.gz',
  'next',
);
const prior = (a) => a.map((r) => byId.get(r.id));
const group = (label) => rows.filter((r) => r.id.startsWith(label + '-'));
const m = archive.matrix.after.rows,
  reg = group('blind'),
  newWork = group('article'),
  broad = group('module');
const modules = [...new Set(m.map((r) => r.module))];
assert.equal(modules.length, 52);
assert.equal(reg.length, 18);
assert.equal(newWork.length, 24);
assert.equal(broad.length, 104);
const pass = (r) => r.result === 'PASS',
  sum = (a, f = pass) => a.filter(f).length;
const ratio = (a, f = pass) => sum(a, f) + '/' + a.length;
const qa = (a) => a.filter((x) => x.role === 'QA'),
  uat = (a) => a.filter((x) => x.role === 'UAT');
const title = [
  '# QA và UAT trên 52 phân hệ',
  '',
  '> Kết quả lịch sử. Xem [lượt xác nhận mới nhất](QA_UAT_ROUND_3.md).',
  '',
  'Ngày 27/12/2026 · Vòng 2. Hai bản dùng cùng kho tri thức. Đơn vị tính là một yêu cầu qua MCP. Mỗi nghiệp vụ được hỏi một lần cho QA và một lần cho UAT. Kết quả đo chất lượng kịch bản được tạo ra. Chưa chạy thao tác trên CRM thật.',
  '',
  '## Kết quả',
  '',
  '| Bộ kiểm tra | Trước | Sau | QA đạt | UAT đạt | Một phần | Trượt |',
  '|---|---:|---:|---:|---:|---:|---:|',
];
for (const [label, a] of [
  ['18 câu từng dùng để đánh giá độc lập', reg],
  ['Quy trình mới từ 12 tài liệu khác', newWork],
  ['Cách hỏi mới ở 52 phân hệ', broad],
  ['Kiểm tra theo quy tắc', m],
  ['Đổi cách hỏi vòng trước', group('transfer')],
  ['Quy trình hồi quy cũ', group('editorial')],
]) {
  title.push(
    '| ' +
      [
        label,
        ratio(prior(a)),
        ratio(a),
        ratio(qa(a)),
        ratio(uat(a)),
        sum(a, (r) => r.result === 'PARTIAL'),
        sum(a, (r) => r.result === 'FAIL'),
      ].join(' | ') +
      ' |',
  );
}
const recovered = reg.filter((r) => !pass(byId.get(r.id)) && pass(r));
const correct = (r) => r.source === r.actual;
const noCase = (r) => correct(r) && !r.rows?.length;
const pastSourceIds = new Set(rows.slice(0, 662).map((r) => r.source));
const additional = broad.filter((r) => !pastSourceIds.has(r.source));
const fullyCovered = modules.filter((mod) => broad.filter((r) => r.module === mod).every(pass));
title.push(
  '',
  'Đã khắc phục ' +
    recovered.length +
    ' trong 16 yêu cầu trượt ở bộ 18 câu. Bộ này đã chuyển sang hồi quy. Mốc ban đầu và tiêu chí chấm được giữ nguyên.',
  '',
  'Bộ độc lập gồm 12 tình huống viết tay, mỗi tình huống có hai yêu cầu. Hệ thống chọn đúng nguồn đầu tiên cho ' +
    ratio(newWork, correct) +
    ' yêu cầu. Trong số đó có ' +
    sum(newWork, noCase) +
    ' yêu cầu chưa sinh được ca. Bộ chấm yêu cầu đúng nguồn tham chiếu đã chọn. Nguồn khác có nội dung tương đương vẫn bị tính trượt.',
  '',
  'Bộ phủ 52 phân hệ dùng cách hỏi mới quanh các thao tác và trường đã có trong danh mục. Có ' +
    fullyCovered.length +
    '/52 phân hệ đạt cả hai vai trò. ' +
    additional.length +
    '/104 yêu cầu dùng nguồn khác bộ 662 câu trước. Nhóm đó đạt ' +
    ratio(additional) +
    '. Hai phép đo trả lời hai câu hỏi khác nhau nên được báo riêng.',
  '',
  '## Đối chiếu 9 tình huống ban đầu',
  '',
  '| Tình huống | QA và UAT trước | QA và UAT sau | Nguồn | Kết quả mong đợi của ca đầu |',
  '|---|---:|---:|---|---|',
);
for (const r of qa(reg)) {
  const pair = reg.filter((s) => s.source === r.source);
  title.push(
    '| ' +
      [
        r.question.split('. Thiết kế ')[0],
        ratio(prior(pair)),
        ratio(pair),
        r.source,
        r.rows[0]?.then ?? 'Chưa có ca',
      ].join(' | ') +
      ' |',
  );
}
title.push(
  '',
  '## Kiểm tra độc lập sau khi cố định mã',
  '',
  'Các tình huống lấy từ những tài liệu còn trong kho, loại nguồn và nội dung trả lời đã dùng ở các bộ kiểm tra đối chiếu. Kiểm tra trùng câu sau chuẩn hóa và loại tình huống có độ trùng từ Jaccard từ 0,60 trở lên với câu cũ. Đây là phép đo tự động trên mẫu nhỏ. Tài liệu là căn cứ nghiệp vụ, chưa có xác nhận từ người nghiệm thu.',
  '',
  '| Tình huống | QA và UAT đạt | Nguồn chuẩn | Nguồn đầu tiên của QA | Trạng thái QA |',
  '|---|---:|---|---|---|',
);
for (const r of qa(newWork))
  title.push(
    '| ' +
      [
        r.question.split('. Viết một')[0],
        ratio(newWork.filter((t) => t.source === r.source)),
        r.source,
        r.actual ?? 'Chưa có',
        r.status,
      ].join(' | ') +
      ' |',
  );
title.push(
  '',
  '## Kiểm tra từng phân hệ',
  '',
  '| Phân hệ | 10 câu hồi quy | QA mới | UAT mới |',
  '|---|---:|---:|---:|',
);
for (const mod of modules) {
  const pair = broad.filter((r) => r.module === mod);
  assert.equal(pair.length, 2);
  title.push(
    '| ' +
      [mod, ratio(m.filter((r) => r.module === mod)), ratio(qa(pair)), ratio(uat(pair))].join(' | ') +
      ' |',
  );
}
title.push(
  '',
  '## Cách đọc và tái lập',
  '',
  'Một câu được tính đạt khi đầu ra có cấu trúc khớp nội dung JSON, đúng vai trò, nguồn, số ca, đầu vào, điều kiện, thao tác và kết quả mong đợi. QA phải ghi rõ dữ liệu giả lập và chưa chạy. UAT cần tiêu chí không đạt và nội dung bàn giao. Trường hợp thiếu bằng chứng, hỏi lại, lỗi gọi hoặc thiếu ca đều không được tính đạt.',
  '',
  'Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat`. Mỗi lần kiểm tra sẽ so sánh từng tiêu chí và đối chiếu dữ liệu, kết quả, nguồn giữa QA và UAT. Các câu đã công bố chỉ dùng làm hồi quy cho lần cải thiện kế tiếp.',
  '',
  '[Kết quả từng câu trước và sau](qa-uat-round-two.json.gz) · [Vòng trước](QA_UAT.md)',
  '',
  'Bản trước `' + before + '`. Bản sau `' + after + '`.',
  '',
);
writeFileSync('reports/QA_UAT_ROUND_2.md', title.join('\n'));
writeFileSync('reports/qa-uat-round-two.json.gz', gzipSync(JSON.stringify(archive)));
