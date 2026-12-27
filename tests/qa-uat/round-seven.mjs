import { checkPanel } from './check-panel.mjs';
import { compare, sizes } from './comparison.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';

const dir = process.argv[2];
const added = ['scenarios', 'polarity'];
const { archive, rows, before, after } = compare(dir, 'reports/qa-uat-round-six.json.gz', added);
const start = JSON.parse(gunzipSync(readFileSync('reports/qa-uat-round-five.json.gz')));
const previous = JSON.parse(gunzipSync(readFileSync('reports/qa-uat-round-six.json.gz')));
const version = start.settings.after.server;
assert.equal(rows.length, 1758);
for (const [name, panel] of Object.entries(archive)) {
  const fresh = added.includes(name);
  checkPanel(name, panel.after, fresh ? panel.after : panel.before, sizes[name]);
  if (!fresh && start[name]) continue;
  const original = fresh
    ? JSON.parse(readFileSync(join(dir, 'original-' + name + '.json')))
    : previous[name].before;
  assert.equal(original.server, version);
  assert.equal(original.panelHash, panel.after.panelHash);
  assert.deepEqual(
    original.rows.map((r) => r.id),
    panel.after.rows.map((r) => r.id),
  );
  assert(original.rows.every((r) => r.result !== 'BLOCKED'));
  panel.original = original;
}
const pass = (r) => r.result === 'PASS';
const ratio = (a, p = pass) => a.filter(p).length + '/' + a.length;
const group = (k, phase = 'after') => archive[k][phase].rows;
const role = (a, r) => a.filter((x) => x.role === r);
const byModule = (a) => [...Map.groupBy(a, (r) => r.module).values()];
const complete = (a) => a.every(pass);
const getFirst = (k) => start[k]?.after.rows ?? archive[k].original?.rows;
const label = (r) =>
  pass(r)
    ? 'Đạt'
    : r.source !== r.actual
      ? 'Sai hoặc thiếu nguồn'
      : !r.rows.length
        ? 'Thiếu ca'
        : r.lost.length === 1 && r.lost[0] === 'complete'
          ? 'Chưa kết luận'
          : 'Thiếu tiêu chí';
const beforeFive = Object.values(start).flatMap((s) => s.after.rows);
const historical = Object.keys(start).flatMap((k) => group(k));
const retried = group('transfer')
  .concat(group('settings'))
  .filter((r) => beforeFive.some((o) => o.id === r.id && !pass(o)));
assert.equal(retried.length, 38);
const independent = group('polarity');
const groups = byModule(independent);
const lines = [
  '# Kết quả QA và UAT trên 52 phân hệ · Vòng 7',
  '',
  'Ngày 27/12/2026. **' +
    ratio(retried) +
    ' câu cần sửa đã đạt**. Trên bộ độc lập cuối cùng, hệ thống đạt **' +
    ratio(independent) +
    ' yêu cầu**. Có ' +
    ratio(groups, complete) +
    ' phân hệ đạt đủ cả hai nhánh cho QA và UAT. Bộ kiểm tra mới từ cấu hình Getfly đạt ' +
    ratio(group('scenarios')) +
    '.',
  '',
  '## So sánh trên cùng câu hỏi',
  '',
  '| Bộ đo | Trước khi sửa | Vòng 6 | Vòng 7 | QA vòng 7 | UAT vòng 7 |',
  '|---|---:|---:|---:|---:|---:|',
];
for (const [title, k] of [
  ['Quy trình cũ có 24 câu trượt', 'transfer'],
  ['Cấu hình cũ có 14 câu trượt', 'settings'],
  ['Quy trình vòng 6 đã chuyển sang hồi quy', 'nested'],
  ['Cấu hình bổ sung vòng 6', 'options'],
  ['Cấu hình kiểm tra cuối vòng 6', 'configuration'],
  ['Quy trình giả lập độc lập cuối cùng', 'polarity'],
  ['Cấu hình Getfly mới kiểm tra', 'scenarios'],
]) {
  const current = group(k);
  lines.push(
    '| ' +
      [
        title,
        ratio(getFirst(k)),
        ratio(group(k, 'before')),
        ratio(current),
        ratio(role(current, 'QA')),
        ratio(role(current, 'UAT')),
      ].join(' | ') +
      ' |',
  );
}
lines.push(
  '',
  'Toàn bộ 1.274 câu gốc tăng từ ' +
    ratio(beforeFive) +
    ' lên ' +
    ratio(historical) +
    '. Không mất tiêu chí từng đạt. Các tỷ lệ tính theo yêu cầu sinh kịch bản, chưa phải kết quả chạy nghiệp vụ trên CRM hay nghiệm thu của người dùng cuối.',
  '',
  '## Bộ độc lập về phủ định',
  '',
  'Có 52 quy trình mới, mỗi phân hệ một quy trình. Mỗi quy trình có hai câu hỏi chỉ khác trạng thái cần kiểm tra, mỗi câu được gửi cho cả QA và UAT. Một phân hệ được tính đạt đủ khi cả bốn câu đạt và kết quả đổi đúng giữa hai nhánh.',
  '',
  '| Dạng câu hỏi và quy tắc | Đạt | Phân hệ đạt đủ |',
  '|---|---:|---:|',
);
for (const [i, title] of [
  'Hai lớp phủ định liên tiếp trong câu hỏi',
  'Phủ định bằng “không phải rằng” và nhánh phủ định trong tài liệu',
  'Phủ định kết hợp điều kiện “và”',
  'Phủ định nhóm điều kiện “hoặc”',
].entries()) {
  const cases = groups.filter((_, j) => j % 4 === i);
  lines.push('| ' + [title, ratio(cases.flat()), ratio(cases, complete)].join(' | ') + ' |');
}
lines.push('', '| Nhánh | Trước khi sửa | Vòng 6 | Vòng 7 |', '|---|---:|---:|---:|');
for (const [i, title] of ['Được thực hiện', 'Bị chặn'].entries()) {
  lines.push(
    '| ' +
      [
        title,
        ...['original', 'before', 'after'].map((phase) =>
          ratio(group('polarity', phase).filter((r) => r.id.endsWith('-' + i + '-' + r.role))),
        ),
      ].join(' | ') +
      ' |',
  );
}
lines.push(
  '',
  '## Lỗi còn lại',
  '',
  '| Bộ mới | Khác hoặc thiếu nguồn | Có nguồn nhưng thiếu ca | Có ca nhưng chưa kết luận | Kết luận đủ khi chưa đạt |',
  '|---|---:|---:|---:|---:|',
);
for (const [title, a] of [
  ['Giả lập', independent],
  ['Cấu hình Getfly', group('scenarios')],
]) {
  const missed = a.filter((r) => !pass(r));
  lines.push(
    '| ' +
      [
        title,
        ...['Sai hoặc thiếu nguồn', 'Thiếu ca', 'Chưa kết luận'].map(
          (s) => missed.filter((r) => label(r) === s).length,
        ),
        missed.filter((r) => r.status === 'ANSWER_FOUND').length,
      ].join(' | ') +
      ' |',
  );
}
lines.push(
  '',
  'Bộ cấu hình mới còn thiếu ca cho độ rộng cột, danh sách thuộc tính trống, thời điểm bắt buộc xác thực hai lớp và ngày nhắc chốt công. Cần rà cách nhận dạng trường có giá trị số hoặc thời điểm và cách chọn nguồn khi đầu vào để trống. Chưa tính các phản hồi một phần là đạt.',
  '',
  '## Cơ chế đã thay đổi',
  '',
  '- Phân biệt trạng thái dương và âm của cùng một đối tượng. Kiểm tra phủ định lồng nhau, nhóm điều kiện và dữ kiện mâu thuẫn. Giữ lại nguyên nhân chọn nhánh khi có nhiều điều kiện thay thế.',
  '- Phân biệt thao tác trong tên màn hình với một bước đã thực hiện. Giữ dấu tiếng Việt khi cần phân biệt “có thẻ” với “có thể” và tách “không đúng là” khỏi yêu cầu không dùng tính năng.',
  '- Đối chiếu tên, phiên bản, giá trị, lựa chọn và tác động của từng cài đặt. Chỉ coi 0 là một giá trị cấu hình đặc biệt khi có quy tắc tương ứng. Dùng cùng nguồn và kết quả cho hai vai trò.',
  '',
  '## Ví dụ đối chứng từ một phân hệ giả lập',
  '',
  '| Thành phần | Cho phép | Bị chặn |',
  '|---|---|---|',
);
const sample = role(groups.find(complete), 'UAT');
lines.push('| Câu hỏi | ' + sample.map((r) => r.question).join(' | ') + ' |');
for (const [title, k] of [
  ['Tiền đề', 'given'],
  ['Thao tác', 'when'],
  ['Kết quả', 'then'],
  ['Không đạt khi', 'fail'],
])
  lines.push('| ' + [title, ...sample.map((r) => r.rows[0][k])].join(' | ') + ' |');
lines.push(
  '',
  '## Kết quả từng phân hệ trên bộ độc lập',
  '',
  '| Phân hệ | QA cho phép | UAT cho phép | QA bị chặn | UAT bị chặn |',
  '|---|---|---|---|---|',
);
for (const g of groups) lines.push('| ' + [g[0].module, ...g.map(label)].join(' | ') + ' |');
lines.push(
  '',
  '## Cấu hình Getfly kiểm tra sau cùng',
  '',
  '| Tình huống | Nguồn tham chiếu | QA | UAT |',
  '|---|---|---|---|',
);
for (const r of role(group('scenarios'), 'QA')) {
  const u = group('scenarios').find((t) => t.source === r.source && t.role === 'UAT');
  lines.push('| ' + [r.question.split('. Viết một')[0], r.source, label(r), label(u)].join(' | ') + ' |');
}
lines.push(
  '',
  '## Phương pháp và giới hạn',
  '',
  '- Các câu vòng 6 được chuyển thành hồi quy khi dùng để sửa lỗi. Cố định mã vòng 7 trước khi biên soạn hai bộ mới. Cùng câu hỏi và đáp án tham chiếu được chạy qua MCP trên ba phiên bản. Không sử dụng phản hồi của MCP làm đáp án.',
  '- Quy trình giả lập chỉ được nạp vào bản sao tạm của kho tri thức. Bộ đo đối chiếu vai trò, nguồn, số lượng, dữ liệu, thứ tự thao tác, điều kiện, kết quả và tiêu chí không đạt. Kiểm tra thêm sự nhất quán QA với UAT và sự khác biệt khi đảo điều kiện.',
  '- Câu hỏi giả lập được kiểm tra trùng lặp theo nguồn, nội dung và độ trùng tập từ dưới 0,60 so với lịch sử. Người phát triển cũng soạn câu hỏi. Câu hỏi thường dùng lại tên thao tác trong tài liệu và tập trung vào một ca cho mỗi yêu cầu. Cấu hình Getfly có mã tùy chọn và câu hỏi mới trong bộ đối chiếu, nhưng cùng quy tắc có thể từng xuất hiện ở tài liệu khác.',
  '- Các số đo không xác nhận hoạt động của tính năng thật trên 52 phân hệ. Phiên bản máy chủ và giao diện đang khác bản ghi trong kho tri thức. Chưa sửa danh mục để bỏ qua chênh lệch này.',
  '- Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat` để phát lại 1.758 yêu cầu. Bộ hồi quy kiểm tra từng tiêu chí từng đạt, không đồng nghĩa mọi câu đều đạt.',
  '',
  '[Kết quả từng yêu cầu](qa-uat-round-seven.json.gz) · [Báo cáo vòng 6](QA_UAT_ROUND_6.md) · [Báo cáo vòng 5](QA_UAT_ROUND_5.md)',
  '',
  'Mã bản đầu `' + version + '`, vòng 6 `' + before + '` và vòng 7 `' + after + '`.',
  '',
);
writeFileSync('reports/QA_UAT_ROUND_7.md', lines.join('\n'));
writeFileSync('reports/qa-uat-round-seven.json.gz', gzipSync(JSON.stringify(archive)));
