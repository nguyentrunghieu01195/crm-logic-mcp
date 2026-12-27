import { checkPanel } from './check-panel.mjs';
import { compare, sizes } from './comparison.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';

const dir = process.argv[2];
const additions = ['options', 'nested', 'configuration'];
const { archive, rows, before, after, byId } = compare(dir, 'reports/qa-uat-round-five.json.gz', additions);
const first = JSON.parse(readFileSync(join(dir, 'initial-options.json')));
const data = (k) => archive[k].after.rows;
const old = (a) => a.map((r) => byId.get(r.id));
const pass = (r) => r.result === 'PASS';
const ratio = (a, f = pass) => a.filter(f).length + '/' + a.length;
const qa = (a) => a.filter((r) => r.role === 'QA');
const uat = (a) => a.filter((r) => r.role === 'UAT');
const history = Object.keys(archive)
  .filter((k) => !additions.includes(k))
  .flatMap(data);
assert.equal(history.length, 1274);
assert.equal(rows.length, 1530);
assert.equal(first.panelHash, archive.options.after.panelHash);
assert.deepEqual(
  first.rows.map((r) => r.id),
  data('options').map((r) => r.id),
);
assert(first.rows.every((r) => r.result !== 'BLOCKED'));
archive.options.initial = first;
const failed = (k) => data(k).filter((r) => !pass(byId.get(r.id)));
const retry = [...failed('transfer'), ...failed('settings')];
assert.equal(retry.length, 38);
const trial = data('nested');
const groups = Array.from(new Set(trial.map((r) => r.module)), (m) => trial.filter((r) => r.module === m));
assert.equal(groups.length, 52);
for (const [panel, measurement] of Object.entries(archive)) {
  const reference = additions.includes(panel) ? measurement.after : measurement.before;
  checkPanel(panel, measurement.after, reference, sizes[panel]);
}
const diag = (r) =>
  pass(r)
    ? 'Đạt'
    : r.source !== r.actual
      ? 'Sai hoặc thiếu nguồn'
      : !r.rows.length
        ? 'Thiếu ca'
        : r.lost.length === 1 && r.lost[0] === 'complete'
          ? 'Thiếu kết luận'
          : 'Thiếu tiêu chí';
const summary = (label, a) =>
  '| ' + [label, ratio(old(a)), ratio(a), ratio(qa(a)), ratio(uat(a))].join(' | ') + ' |';
const full = (g) => g.every(pass);
const lines = [
  '# QA và UAT với điều kiện phủ định lồng nhau · Vòng 6',
  '',
  'Ngày 27/12/2026. Đã xử lý **' +
    ratio(retry) +
    ' yêu cầu chưa đạt** từ vòng 5. Trên 52 quy trình giả lập độc lập, ' +
    ratio(groups, full) +
    ' phân hệ đạt cả hai nhánh cho cả hai vai trò. Bản trước đạt ' +
    ratio(groups, (g) => full(old(g))) +
    ' phân hệ theo cùng cách chấm.',
  '',
  '| Bộ đo | Bản trước | Bản cuối | QA cuối | UAT cuối |',
  '|---|---:|---:|---:|---:|',
  summary('Quy trình vòng 5, gồm 24 câu cần sửa', data('transfer')),
  summary('Cấu hình vòng 5, gồm 14 câu cần sửa', data('settings')),
  summary('Toàn bộ hồi quy cũ, gồm hai dòng trên', history),
  summary('Cấu hình dùng để kiểm tra và sửa thêm', data('options')),
  summary('Cấu hình khác sau lần sửa cuối', data('configuration')),
  summary('Quy trình độc lập trên 52 phân hệ', trial),
  '',
  'Các tỷ lệ đo yêu cầu tạo kịch bản qua MCP. Chưa chạy kịch bản trên CRM thật hoặc nghiệm thu với người dùng cuối. Các câu kiểm tra cấu hình dùng tài liệu Getfly. Các quy trình giả lập chỉ nạp vào bản sao tạm và không xác nhận tính năng thật.',
  '',
  '## Đổi một điều kiện có làm đổi đúng kết quả?',
  '',
  'Mỗi phân hệ có một quy trình mới, một tài liệu, hai trạng thái trái ngược và hai vai trò. Bộ chấm kiểm tra cả tiền đề, thứ tự ba thao tác, nguồn, dữ liệu và toàn bộ kết quả mong đợi sau chuẩn hóa. Nếu hai nhánh đều đạt, chúng phải có điều kiện và kết quả khác nhau. QA và UAT cùng nhánh phải khớp về dữ liệu, kết quả và nguồn.',
  '',
  '| Kiểu diễn đạt | Trước | Sau | Đủ bốn yêu cầu |',
  '|---|---:|---:|---:|',
];
const labels = [
  'Phủ định trạng thái đối lập trong câu hỏi',
  'Phủ định nhóm điều kiện nối bằng “và”',
  'Phủ định nhóm điều kiện nối bằng “hoặc”',
  'Phủ định điều kiện trong quy tắc',
  'Hai lớp phủ định trong câu hỏi',
];
for (const [i, label] of labels.entries()) {
  const g = groups.filter((_, j) => j % labels.length === i);
  lines.push('| ' + [label, ratio(old(g.flat())), ratio(g.flat()), ratio(g, full)].join(' | ') + ' |');
}
lines.push(
  '',
  'Trong ' +
    trial.filter((r) => !pass(r)).length +
    ' câu chưa đạt, ' +
    ['Sai hoặc thiếu nguồn', 'Thiếu ca', 'Thiếu kết luận']
      .map((k) => trial.filter((r) => diag(r) === k).length + ' câu ' + k.toLowerCase())
      .join(', ') +
    '. Các câu thiếu kết luận đã khớp nguồn, thao tác và kết quả nhưng phản hồi vẫn ở trạng thái một phần. Không tính các câu này là đạt.',
  '',
  '## Những gì đã sửa',
  '',
  '- Xét chủ thể và trạng thái trong cùng mệnh đề. Tách phủ định của từng điều kiện khỏi phủ định của nhóm. Khi thiếu bằng chứng hoặc dữ kiện mâu thuẫn, không dùng nhánh còn lại làm mặc định.',
  '- Dùng thứ tự thao tác trong quy trình và phân biệt tên màn hình với lần bấm nút. Phân biệt tình trạng đã qua đào tạo với yêu cầu hướng dẫn đào tạo.',
  '- Đọc đúng tác động bật, tắt, giá trị số, danh sách để trống hoặc lựa chọn có tên. Kiểm tra phiên bản, kênh và nhà cung cấp trong tài liệu. Phân biệt việc đã làm trước khi đổi cấu hình với tác vụ cần kiểm tra.',
  '- Bộ cấu hình bổ sung ban đầu đạt ' +
    ratio(first.rows) +
    '. Lỗi dùng nhánh bật khi người dùng nhập 0 phút và trường hợp chọn “Không chặn” đã được chuyển thành hồi quy. Chỉ áp dụng tác động của giá trị 0 khi tài liệu quy định rõ cách nhập hoặc lưu 0.',
  '',
  '## Ví dụ từ một cặp nghiệm thu giả lập',
  '',
  '| Thành phần | Nhánh cho phép | Nhánh bị chặn |',
  '|---|---|---|',
);
const sample = uat(groups.find(full));
for (const [label, key] of [
  ['Điều kiện', 'given'],
  ['Dữ liệu', 'input'],
  ['Thao tác', 'when'],
  ['Kết quả', 'then'],
  ['Không đạt khi', 'fail'],
])
  lines.push('| ' + [label, ...sample.map((r) => r.rows[0][key])].join(' | ') + ' |');
lines.push(
  '',
  '## Kết quả theo phân hệ',
  '',
  '| Phân hệ | Cho phép QA | Cho phép UAT | Bị chặn QA | Bị chặn UAT |',
  '|---|---|---|---|---|',
);
for (const g of groups) lines.push('| ' + [g[0].module, ...g.map(diag)].join(' | ') + ' |');
for (const [label, a] of [
  ['Các trường hợp đã sửa từ vòng 5', retry],
  ['Cấu hình dùng để sửa thêm', data('options')],
  ['Các cấu hình kiểm tra sau cùng', data('configuration')],
]) {
  lines.push('', '## ' + label, '', '| Tình huống | Nguồn | QA | UAT |', '|---|---|---|---|');
  for (const r of qa(a)) {
    const other = a.find((x) => x.id === r.id.replace(/-QA$/, '-UAT'));
    lines.push('| ' + [r.question.split('. Viết một')[0], r.source, diag(r), diag(other)].join(' | ') + ' |');
  }
}
lines.push(
  '',
  '## Phương pháp và giới hạn',
  '',
  '- Chạy hai bản trên cùng câu hỏi, cùng nguồn và cùng tiêu chí. Kiểm tra câu hỏi và mã nguồn chưa dùng trong các bộ đối chiếu. Bộ giả lập loại các câu trùng nội dung theo phép chuẩn hóa và áp dụng ngưỡng Jaccard nhỏ hơn 0,60 so với lịch sử. Hai câu đối chứng trong một cặp cố ý gần nhau. Nhiều thuật ngữ trùng nguyên văn với tài liệu thử.',
  '- Người phát triển cũng soạn câu hỏi. Bộ 208 yêu cầu được soạn sau khi cố định phần xử lý quy trình. Kết quả này được giữ nguyên cho vòng 6 rồi chuyển thành hồi quy ở [vòng 7](QA_UAT_ROUND_7.md). Sau lần sửa cấu hình cuối, bộ được chạy lại nguyên vẹn. Bộ 24 yêu cầu cấu hình sau cùng có câu hỏi và mã tùy chọn mới, nhưng nghiệp vụ có thể từng xuất hiện trong tài liệu hỏi đáp.',
  '- Hệ thống còn hạn chế với hai lớp phủ định liên tiếp trong câu hỏi và một số cách diễn đạt điều kiện thay thế. Bộ đo tập trung vào một ca cho mỗi yêu cầu. Các câu đạt vẫn cần người phụ trách kiểm tra trước khi dùng.',
  '- Kho tri thức báo mã giao diện và máy chủ khác phiên bản lưu trong danh mục. Chưa xác nhận kết quả trên phiên bản CRM đang triển khai.',
  '- Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat` để phát lại 1.530 yêu cầu. Kiểm tra hồi quy chỉ xác nhận không mất tiêu chí đã đạt. Sau công bố, các câu mới được giữ làm hồi quy.',
  '',
  '[Dữ liệu đối chiếu từng yêu cầu](qa-uat-round-six.json.gz) · [Vòng 5](QA_UAT_ROUND_5.md)',
  '',
  'Mã bản trước `' +
    before +
    '`, lần kiểm tra cấu hình đầu `' +
    first.server +
    '` và bản cuối `' +
    after +
    '`.',
  '',
);
writeFileSync('reports/QA_UAT_ROUND_6.md', lines.join('\n'));
writeFileSync('reports/qa-uat-round-six.json.gz', gzipSync(JSON.stringify(archive)));
