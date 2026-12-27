import { controlled } from './controlled.mjs';
import { unseen } from './unseen.mjs';
import { norm } from './history.mjs';
import { compare } from './comparison.mjs';
import { gzipSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { modules } from './panel.mjs';
const { archive, rows, byId, before, after } = compare(process.argv[2], 'reports/qa-uat-round-three.json.gz', [
  'unseen',
  'controlled',
]);
assert.equal(rows.length, 1040);
const set = (prefix) => rows.filter((r) => r.id.startsWith(prefix + '-'));
const reg = set('scenario'),
  real = set('unseen'),
  lab = set('trial');
assert.equal(reg.length, 24);
assert.equal(real.length, 18);
assert.equal(lab.length, 104);
const pass = (r) => r.result === 'PASS';
const count = (a, fn = pass) => a.filter(fn).length;
const ratio = (a, fn) => count(a, fn) + '/' + a.length;
const prior = (a) => a.map((r) => byId.get(r.id));
const role = (a, value) => a.filter((r) => r.role === value);
const qa = (a) => role(a, 'QA'),
  uat = (a) => role(a, 'UAT');
const correct = (r) => r.source === r.actual;
const missing = (r) => correct(r) && !r.rows?.length;
const lines = [
  '# QA và UAT từ quy trình nghiệp vụ · Vòng 4',
  '',
  'Ngày 27/12/2026. Hai bản được chạy qua MCP với cùng đầu vào, nguồn tham chiếu và tiêu chí chấm. Đơn vị đo là một yêu cầu tạo kịch bản. Một tình huống nghiệp vụ có hai yêu cầu, một cho QA và một cho người nghiệm thu. Chưa chạy kịch bản trên CRM thật.',
  '',
  '**Kết luận.** Đã xử lý ' +
    count(reg) +
    ' trong 24 yêu cầu trượt ở vòng 3. Bộ này hiện là hồi quy. Trên tài liệu CRM chưa dùng, chỉ ' +
    ratio(real) +
    ' đạt đủ tiêu chí. Kết quả này chưa đủ để dùng các kịch bản mới mà không có người rà soát.',
  '',
  '| Nhóm | Trước | Sau | QA đạt | UAT đạt | Một phần | Trượt |',
  '|---|---:|---:|---:|---:|---:|---:|',
];
for (const [label, a] of [
  ['Hồi quy 12 quy trình vòng 3', reg],
  ['Độc lập trên 9 tài liệu CRM', real],
  ['Giả lập quy trình mới trên 52 phân hệ', lab],
  ['Hồi quy quy tắc trên 52 phân hệ', archive.matrix.after.rows],
  ['Cách hỏi vòng 3', set('probe')],
  ['Cách hỏi vòng 2', set('module')],
  ['Quy trình vòng 2', set('article')],
  ['18 câu vòng 1', set('blind')],
  ['Cách hỏi vòng 1', set('transfer')],
  ['Quy trình vòng 1', set('editorial')],
]) {
  lines.push(
    '| ' +
      [
        label,
        ratio(prior(a)),
        ratio(a),
        ratio(qa(a)),
        ratio(uat(a)),
        count(a, (r) => r.result === 'PARTIAL'),
        count(a, (r) => r.result === 'FAIL'),
      ].join(' | ') +
      ' |',
  );
}
lines.push(
  '',
  '## Chẩn đoán trên dữ liệu mới',
  '',
  '| Bộ mới | Đúng tài liệu đầu tiên | Khác hoặc thiếu nguồn | Đúng nguồn nhưng chưa có ca | Đã sinh ca nhưng chưa đạt | Đạt |',
  '|---|---:|---:|---:|---:|---:|',
);
for (const [label, a] of [
  ['Tài liệu CRM', real],
  ['Giả lập', lab],
]) {
  lines.push(
    '| ' +
      [
        label,
        ratio(a, correct),
        count(a, (r) => !correct(r)),
        count(a, missing),
        count(a, (r) => correct(r) && r.rows?.length && !pass(r)),
        count(a),
      ].join(' | ') +
      ' |',
  );
}
const simulated = controlled();
const articles = unseen();
const maxOverlap = (a) =>
  Math.max(...a.map((r) => r.overlap))
    .toFixed(3)
    .replace('.', ',');
const form = new Map(
  simulated.map((d) => [
    d.id,
    d.doc.answerVi.startsWith('Thao tác ')
      ? 'Hai câu tách riêng'
      : (d.doc.answerVi.match(/^(Sau khi|Ngay khi|Khi) /)?.[1] ?? 'Điều kiện cuối câu'),
  ]),
);
const split = lab.filter((r) => form.get(r.id) === 'Hai câu tách riêng');
lines.push(
  '',
  'Các câu độc lập được viết sau khi cố định mã xử lý. Chín tài liệu còn lại trong kho hỏi đáp đáp ứng điều kiện chưa xuất hiện trong các bộ đối chiếu, kể cả theo nội dung trả lời đã chuẩn hóa. Mỗi câu được kiểm tra trùng nguyên văn và mức trùng từ với các câu cũ, ngưỡng loại Jaccard là 0,60. Mức trùng cao nhất là ' +
    maxOverlap(articles) +
    ' trên tài liệu thật và ' +
    maxOverlap(simulated) +
    ' trên tài liệu giả lập. Người phát triển cũng biên soạn bộ câu hỏi. Kết quả được chấm tự động theo tài liệu, chưa có đánh giá của người dùng cuối.',
  '',
  'Bộ giả lập gồm 52 quy trình do người kiểm thử đặt ra, mỗi phân hệ một quy trình. Chỉ nạp các tài liệu này vào bản sao tạm thời của kho. Dùng hai cách đặt câu hỏi theo vai trò và năm cách trình bày quy tắc. Có ' +
    ratio(simulated, (r) => r.input.test(norm(r.stem))) +
    ' yêu cầu lặp lại tên thao tác trong tài liệu sau chuẩn hóa. Các kết quả giả lập không xác nhận nghiệp vụ Getfly thực tế. Không gộp hai nhóm thành một tỷ lệ.',
  '',
  '### Ảnh hưởng của cách viết tài liệu giả lập',
  '',
  'Khi tài liệu mô tả thao tác và kết quả ở hai câu riêng, hệ thống tìm đúng nguồn ở ' +
    ratio(split, correct) +
    ' yêu cầu nhưng chỉ ' +
    ratio(split) +
    ' đạt. Mỗi cách viết dùng các quy trình khác nhau nên chưa thể quy toàn bộ chênh lệch cho cấu trúc câu.',
  '',
  '| Cách viết | Đúng nguồn | Đã sinh ca | Đạt |',
  '|---|---:|---:|---:|',
);
for (const key of new Set(form.values())) {
  const group = lab.filter((r) => form.get(r.id) === key);
  lines.push(
    '| ' +
      [key, ratio(group, correct), ratio(group, (r) => r.rows?.length > 0), ratio(group)].join(' | ') +
      ' |',
  );
}
lines.push(
  '',
  '## Đối chiếu 12 quy trình đã sửa',
  '',
  'Bản cũ tìm đúng tài liệu đầu tiên ở ' +
    ratio(prior(reg), correct) +
    ' yêu cầu nhưng không tạo được ca. Bản mới phân biệt điều kiện, thao tác, dữ liệu thử và kết quả có thể quan sát. Kết quả được lấy từ cùng một nguồn. Các nhánh mâu thuẫn và ngoại lệ chưa xác minh cần được làm rõ.',
  '',
  '| Nguồn | Tình huống | Đạt | Kết quả của ca QA |',
  '|---|---|---:|---|',
);
for (const r of qa(reg)) {
  lines.push(
    '| ' +
      [
        r.source,
        r.question.split('. Hãy soạn')[0],
        ratio(reg.filter((x) => x.source === r.source)),
        r.rows[0]?.then ?? 'Chưa có ca',
      ].join(' | ') +
      ' |',
  );
}
function diagnosis(r) {
  if (pass(r)) return 'Đạt';
  if (!correct(r)) return r.actual ? 'Khác nguồn, chọn ' + r.actual : 'Chưa chọn được nguồn';
  if (!r.rows?.length) return 'Đúng nguồn, thiếu ca';
  return 'Thiếu tiêu chí ' + r.lost.join(', ');
}
lines.push(
  '',
  '## Chín tình huống độc lập từ kho CRM',
  '',
  '| Tình huống | Nguồn | QA | UAT |',
  '|---|---|---|---|',
);
for (const r of qa(real)) {
  const pair = uat(real).find((x) => x.source === r.source);
  assert(pair);
  lines.push(
    '| ' + [r.question.split('. Viết một')[0], r.source, diagnosis(r), diagnosis(pair)].join(' | ') + ' |',
  );
}
lines.push(
  '',
  '## Thử quy trình giả lập trên từng phân hệ',
  '',
  '| Phân hệ | Tình huống giả lập | QA | UAT |',
  '|---|---|---|---|',
);
for (const m of modules) {
  const pair = lab.filter((r) => r.module === m.nameVi);
  assert.equal(pair.length, 2);
  const a = qa(pair)[0],
    b = uat(pair)[0];
  lines.push(
    '| ' + [m.nameVi, a.question.split('. Viết một')[0], diagnosis(a), diagnosis(b)].join(' | ') + ' |',
  );
}
lines.push(
  '',
  '## Xác minh và giới hạn',
  '',
  '- Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat`. Đối chiếu 1.040 yêu cầu với kết quả đã lưu. Việc kiểm tra hồi quy thành công chỉ xác nhận không mất tiêu chí đã đạt.',
  '- Để được tính đạt, câu trả lời cần đúng vai trò, đúng số ca, đúng nguồn tham chiếu, có dữ liệu, bước thao tác và kết quả khớp. QA ghi rõ dữ liệu giả lập và chưa chạy. UAT cần điều kiện không đạt và nội dung bàn giao. Nguồn khác có nội dung tương đương vẫn bị tính trượt.',
  '- Sau khi công bố, cả hai bộ mới chỉ dùng làm hồi quy. Đã sử dụng hết chín tài liệu đủ điều kiện còn lại trong kho hỏi đáp của lần đo này. Muốn đánh giá độc lập theo tiêu chuẩn trên cần có thêm tài liệu đã xác minh hoặc quy trình do người nghiệm thu cung cấp.',
  '- Bản giao diện và máy chủ đang khác phiên bản đã ghi trong kho tri thức. Chưa xác nhận tính đồng bộ với mã CRM hiện tại.',
  '',
  '[Dữ liệu từng yêu cầu trước và sau](qa-uat-round-four.json.gz) · [Vòng 3](QA_UAT_ROUND_3.md)',
  '',
  'Bản trước `' + before + '`. Bản sau `' + after + '`.',
  '',
);
writeFileSync('reports/QA_UAT_ROUND_4.md', lines.join('\n'));
writeFileSync('reports/qa-uat-round-four.json.gz', gzipSync(JSON.stringify(archive)));
