import { compare } from './comparison.mjs';
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { validation } from './validation.mjs';
const { archive, rows, byId, before, after } = compare(
  process.argv[2],
  'reports/qa-uat-round-two.json.gz',
  'validation',
);
assert.equal(rows.length, 918);
const fixtures = validation();
const selected = fixtures.filter((r) => r.reusedSource === false);
const freshIds = new Set(selected.map((r) => r.id));
const group = (prefix) => rows.filter((r) => r.id.startsWith(prefix + '-'));
const all = archive.matrix.after.rows,
  old = group('blind'),
  work = group('article'),
  transfer = group('module'),
  stories = group('scenario'),
  probes = group('probe');
const total = (a, f = (r) => r.result === 'PASS') => a.filter(f).length;
const ratio = (a, f) => total(a, f) + '/' + a.length;
const prior = (a) => a.map((r) => byId.get(r.id));
const qa = (a) => a.filter((r) => r.role === 'QA'),
  uat = (a) => a.filter((r) => r.role === 'UAT');
const names = [...new Set(all.map((r) => r.module))];
const newRules = probes.filter((r) => freshIds.has(r.id));
assert.equal(names.length, 52);
assert.equal(stories.length, 24);
assert.equal(probes.length, 104);
const lines = [
  '# QA và UAT trên 52 phân hệ · Vòng 3',
  '',
  '> Kết quả lịch sử. Xem [vòng 4 và kiểm thử quy trình mới](QA_UAT_ROUND_4.md).',
  '',
  'Ngày 27/12/2026. Đo kịch bản do MCP sinh ra, chưa thao tác trên CRM thật. Mỗi tình huống được hỏi riêng cho QA và UAT. Hai yêu cầu cùng tình huống dùng chung căn cứ nghiệp vụ.',
  '',
  '**Kết luận.** Đã sửa 16 yêu cầu chưa đạt của bộ 18 câu ban đầu. Trong lượt cuối, khả năng kiểm tra trường dữ liệu cải thiện trên nhiều phân hệ. Hệ thống vẫn chưa tạo được ca cho các quy trình viết tay hoàn toàn mới.',
  '',
  '| Bộ câu hỏi | Trước vòng 3 | Sau vòng 3 | QA đạt | UAT đạt | Một phần | Trượt |',
  '|---|---:|---:|---:|---:|---:|---:|',
];
for (const [label, a] of [
  ['Độc lập · 12 nghiệp vụ mới', stories],
  ['Cách hỏi mới · 52 phân hệ', probes],
  ['Hồi quy · 18 câu ban đầu', old],
  ['Hồi quy · quy trình vòng 2', work],
  ['Hồi quy · 52 phân hệ vòng 2', transfer],
  ['Hồi quy · quy tắc', all],
  ['Hồi quy · diễn đạt vòng 1', group('transfer')],
  ['Hồi quy · quy trình vòng 1', group('editorial')],
]) {
  lines.push(
    '| ' +
      [
        label,
        ratio(prior(a)),
        ratio(a),
        ratio(qa(a)),
        ratio(uat(a)),
        total(a, (r) => r.result === 'PARTIAL'),
        total(a, (r) => r.result === 'FAIL'),
      ].join(' | ') +
      ' |',
  );
}
lines.push(
  '',
  '## Phép đo độc lập',
  '',
  'Đã cố định mã trước khi viết 12 tình huống và xác định kết quả mong đợi từ tài liệu nghiệp vụ tiếng Việt. Đã loại các tài liệu trùng mã hoặc trùng nội dung trả lời với các bộ trước. Không dùng phản hồi MCP làm đáp án. Mức trùng từ Jaccard cao nhất với câu cũ là ' +
    Math.max(...fixtures.map((r) => r.overlap ?? 0))
      .toFixed(3)
      .replace('.', ',') +
    ' với ngưỡng loại 0,60. Bộ câu hỏi do cùng người phát triển biên soạn, được chấm tự động và chưa có ký duyệt của người nghiệm thu.',
  '',
  'Đúng tài liệu đầu tiên ở ' +
    ratio(stories, (r) => r.source === r.actual) +
    ' yêu cầu. Có ' +
    total(stories, (r) => !r.rows.length) +
    ' yêu cầu không sinh được ca. Phản hồi một phần nhưng thiếu dữ liệu thử hoặc tiêu chí nghiệm thu vẫn bị chấm trượt. Ví dụ, khi đối chiếu dòng tiền, cần nêu được 10 triệu đầu kỳ cộng 3 triệu thu trừ 2 triệu chi cho kết quả 11 triệu đồng.',
  '',
  '| Tình huống | Đạt | Nguồn chuẩn | Nguồn đầu của QA | Số ca QA / UAT |',
  '|---|---:|---|---|---:|',
);
for (const r of qa(stories)) {
  const pair = stories.filter((t) => r.source === t.source);
  assert.equal(pair.length, 2);
  lines.push(
    '| ' +
      [
        fixtures.find((f) => f.id === r.id).stem,
        ratio(pair),
        r.source,
        r.actual ?? 'Thiếu',
        pair.map((t) => t.rows.length).join(' / '),
      ].join(' | ') +
      ' |',
  );
}
lines.push(
  '',
  '## Cách hỏi mới trên toàn bộ phân hệ',
  '',
  'Bộ này chọn một quy tắc cho mỗi phân hệ và dùng cách diễn đạt mới. Trong đó ' +
    newRules.length +
    '/104 yêu cầu dùng tài liệu hoặc quy tắc chưa gặp ở các bộ đối chiếu. Nhóm này đạt ' +
    ratio(newRules) +
    '. Những yêu cầu còn lại dùng lại nguồn, vì vậy bảng này chỉ đo khả năng hiểu cách hỏi khác.',
  '',
  '| Nhóm | Trước | Sau |',
  '|---|---:|---:|',
);
for (const [kind, label] of Object.entries({
  field: 'Trường dữ liệu',
  right: 'Phân quyền',
  survey: 'Khảo sát',
  formula: 'Công thức',
})) {
  const a = probes.filter((r) => r.kind === kind);
  lines.push('| ' + [label, ratio(prior(a)), ratio(a)].join(' | ') + ' |');
}
lines.push(
  '',
  'Ở Lịch đi tuyến, hai nguồn cùng mô tả quyền “Xem tất cả (Lịch đi tuyến)” cho cùng thao tác nhưng khác đối tượng. Hai câu bị trừ vì khác mã quy tắc. Giữ nguyên cách chấm để đối chiếu qua các vòng.',
  '',
  '| Phân hệ | 10 câu quy tắc | Vòng 2 sau sửa | QA mới | UAT mới |',
  '|---|---:|---:|---:|---:|',
);
for (const mod of names) {
  const find = (a) => a.filter((r) => r.module === mod);
  assert.equal(find(probes).length, 2);
  lines.push(
    '| ' +
      [mod, ratio(find(all)), ratio(find(transfer)), ratio(qa(find(probes))), ratio(uat(find(probes)))].join(
        ' | ',
      ) +
      ' |',
  );
}
lines.push(
  '',
  '## Thay đổi và cách kiểm tra',
  '',
  '- Vòng 2 tách điều kiện, thao tác, kết quả quan sát được và quyền theo thao tác. Bộ 18 câu tăng từ 2 lên 18 câu đạt. [Đối chiếu từng tình huống](QA_UAT_ROUND_2.md).',
  '- Vòng 3 phân biệt hoạt động của người kiểm thử với trạng thái bản ghi. Thêm ca cho dữ liệu điền sẵn, phần tử không tồn tại, kiểm tra quyền và thời điểm cập nhật sau phê duyệt. Không suy ra thao tác thành công từ một quyền riêng lẻ.',
  '- Các bộ đã công bố được chuyển thành hồi quy. Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat` để phát lại 918 yêu cầu. Kiểm tra từng tiêu chí, giữ nguyên nguồn chuẩn và so sánh đầu vào, kết quả, nguồn của các cặp QA và UAT đạt. [Dữ liệu đối chiếu](qa-uat-round-three.json.gz).',
  '- Kiểm tra kho tri thức báo phiên bản mã phía máy chủ và giao diện khác với bản đã ghi nhận. Chưa xác nhận được kết quả theo hai phiên bản đó.',
  '',
  'Bản trước `' + before + '`. Bản sau `' + after + '`.',
  '',
);
writeFileSync('reports/QA_UAT_ROUND_3.md', lines.join('\n'));
writeFileSync('reports/qa-uat-round-three.json.gz', gzipSync(JSON.stringify(archive)));
