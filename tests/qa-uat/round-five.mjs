import { compare } from './comparison.mjs';
import { gzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const dir = process.argv[2];
const { archive, rows, byId, before, after } = compare(dir, 'reports/qa-uat-round-four.json.gz', [
  'settings',
  'chains',
  'transfer',
]);
assert.equal(rows.length, 1274);
for (const name of ['settings', 'chains']) {
  const first = JSON.parse(readFileSync(join(dir, 'initial-' + name + '.json')));
  const panel = archive[name];
  assert.equal(first.panelHash, panel.after.panelHash);
  assert.equal(first.rows.length, panel.after.rows.length);
  assert.notEqual(first.server, after);
  for (const [i, r] of first.rows.entries()) {
    assert.equal(r.id, panel.after.rows[i].id);
    assert.notEqual(r.result, 'BLOCKED');
    assert.deepEqual(
      panel.after.rows[i].lost.filter((k) => !r.lost.includes(k)),
      [],
      r.id,
    );
  }
  panel.initial = first;
}
assert.equal(archive.chains.initial.server, archive.settings.initial.server);
writeFileSync('reports/qa-uat-round-five.json.gz', gzipSync(JSON.stringify(archive)));

const passed = (r) => r.result === 'PASS';
const count = (a, f = passed) => a.filter(f).length;
const ratio = (a, f) => count(a, f) + '/' + a.length;
const subset = (a, role) => a.filter((r) => r.role === role);
const beforeRows = (a) => a.map((r) => byId.get(r.id));
const data = (k) => archive[k].after.rows;
const previous = Object.keys(archive)
  .filter((k) => !['settings', 'chains', 'transfer'].includes(k))
  .flatMap(data);
const failedBefore = data('unseen').filter((r) => !passed(byId.get(r.id)));
const independent = data('transfer');
const negative = independent.filter((r) => r.question.includes(' không còn '));
assert.equal(negative.length, 18);
assert.equal(previous.length, 1040);
const lines = [
  '# QA và UAT từ quy trình nhiều bước · Vòng 5',
  '',
  'Ngày 27/12/2026. Đơn vị đo là yêu cầu tạo một kịch bản qua MCP. Mỗi tình huống có một câu QA và một câu UAT. Các phép đo đánh giá kịch bản được sinh ra. Chưa chạy các bước trên CRM thật và chưa có người dùng cuối nghiệm thu.',
  '',
  '**Kết quả chính.** Đã xử lý ' +
    ratio(failedBefore) +
    ' câu chưa đạt từ vòng 4. Bộ 18 câu nay là hồi quy. Bộ độc lập cuối đạt ' +
    ratio(independent) +
    ' trên quy trình giả lập. Riêng các điều kiện phủ định “không còn” đạt ' +
    ratio(negative) +
    '. Trên 13 tình huống từ tài liệu cài đặt Getfly, lần đo đầu đạt ' +
    ratio(archive.settings.initial.rows) +
    '. Cần người kiểm tra trước khi sử dụng.',
  '',
  '| Nhóm | Bản trước | Đo lần đầu | Bản cuối | QA cuối | UAT cuối |',
  '|---|---:|---:|---:|---:|---:|',
];
function summary(label, a, initial) {
  lines.push(
    '| ' +
      [
        label,
        ratio(beforeRows(a)),
        initial ? ratio(initial) : '—',
        ratio(a),
        ratio(subset(a, 'QA')),
        ratio(subset(a, 'UAT')),
      ].join(' | ') +
      ' |',
  );
}
summary('Hồi quy 18 câu vòng 4', data('unseen'));
summary('Toàn bộ hồi quy cũ, gồm 18 câu trên', previous);
summary('Cấu hình Getfly, 13 tình huống', data('settings'), archive.settings.initial.rows);
summary('Quy trình giả lập dùng để sửa, 52 phân hệ', data('chains'), archive.chains.initial.rows);
summary('Độc lập cuối, 52 quy trình giả lập khác', independent);
lines.push(
  '',
  'Bộ hồi quy cũ không mất tiêu chí nào từng đạt. Không cộng điểm quy trình mô phỏng vào kết quả trên tài liệu Getfly. Hai câu cùng tình huống dùng chung dữ kiện nghiệp vụ. 104 yêu cầu tương ứng với 52 quy trình.',
  '',
  '## Phạm vi thay đổi',
  '',
  '- Trong 16 câu trượt vòng trước, 8 câu thiếu hoặc sai nguồn và 8 câu đã có nguồn nhưng thiếu ca. Bộ tìm kiếm đối chiếu thao tác, đối tượng và bằng chứng về kết quả trong cùng tài liệu. Các quy tắc về giá trị biên, trạng thái, phép chia, trường dữ liệu và cấu hình được dùng chung giữa các phân hệ.',
  '- Bộ sinh kịch bản lưu điều kiện tiền đề, thứ tự thao tác, kết quả và tiêu chí không đạt. Khi không xác định được nhánh, hệ thống có thể trả lời một phần. Một yêu cầu không đủ dữ kiện không được tính đạt.',
  '- Lần chạy đầu của bộ 52 quy trình phát hiện sáu yêu cầu đưa thao tác cuối vào kết quả mong đợi. Đã tách nhãn nút khỏi kết quả, xử lý điều kiện mở đầu và phân biệt câu nêu mục tiêu với thứ tự thực hiện. Chuyển bộ này thành hồi quy trước khi đo lần cuối.',
  '- Chưa thay đổi quy tắc nghiệp vụ trong kho. Cơ chế tìm theo chuỗi được ưu tiên cho yêu cầu nêu rõ mục tiêu và số lượng một ca. Các phép đo này chưa kiểm chứng khả năng sinh nhiều ca từ cùng một quy trình.',
  '',
  '## Lỗi còn lại trên bộ mới',
  '',
  '| Bộ | Khác hoặc thiếu nguồn đầu | Đúng nguồn nhưng thiếu ca | Đúng nguồn, có ca nhưng chưa đạt | Đạt |',
  '|---|---:|---:|---:|---:|',
);
for (const [label, k] of [
  ['Cấu hình Getfly', 'settings'],
  ['Giả lập sau khi sửa', 'chains'],
  ['Độc lập cuối', 'transfer'],
]) {
  const a = data(k);
  lines.push(
    '| ' +
      [
        label,
        count(a, (r) => r.source !== r.actual),
        count(a, (r) => r.source === r.actual && !r.rows.length),
        count(a, (r) => r.source === r.actual && r.rows.length && !passed(r)),
        ratio(a),
      ].join(' | ') +
      ' |',
  );
}
lines.push(
  '',
  '- Với 18 câu có điều kiện “không còn”, phép đối chiếu có thể tìm thấy cả cụm khẳng định “còn…” bên trong cụm phủ định. Phần chọn nhánh cần nhận biết phạm vi phủ định theo từng điều kiện. Cả 24 câu trượt ở lần đo cuối đều chưa sinh được ca.',
  '- Bộ cấu hình còn khó với giá trị số, mốc thời gian và tích hợp có nhiều phiên bản. Một số ca đạt chỉ hướng dẫn thử lại nghiệp vụ sau khi thay đổi cấu hình. Vẫn cần bổ sung các bước đặc thù trước khi giao người dùng chạy thử.',
  '',
  '## Cách đo',
  '',
  '- Giữ nguyên tám tiêu chí cũ về cấu trúc phản hồi, vai trò, nguồn, số lượng, dữ liệu, kết quả, yêu cầu riêng của QA hoặc UAT và trạng thái trả lời. QA cần ghi rõ dữ liệu giả lập và chưa chạy. UAT cần mô tả trường hợp không đạt và bàn giao. Chấm đúng mã nguồn tham chiếu, nên tài liệu khác có nội dung tương đương vẫn có thể trượt.',
  '- Hai bộ giả lập mới kiểm tra thêm cả hai tiền đề, ba thao tác đúng thứ tự và việc loại bỏ kết quả của nhánh đối lập. Chỉ nạp quy tắc thử vào bản sao tạm của kho. Câu hỏi thường giữ nguyên tên thao tác và từ ngữ của tài liệu. Kết quả chưa đại diện cho cách diễn đạt tự do hoặc cho nghiệp vụ thật của cả 52 phân hệ.',
  '- Tách theo mã nguồn, nội dung trả lời chuẩn hóa và câu hỏi cũ. Loại câu có độ trùng tập từ Jaccard từ 0,60. Bộ cấu hình lấy mô tả tác động từ kho cài đặt, có thể trùng chủ đề với tài liệu khác. Bộ cuối so sánh thêm với các câu biên soạn trong vòng này. Người phát triển cũng biên soạn câu hỏi. Độc lập ở đây nghĩa là không dùng bộ cuối để chỉnh mã.',
  '- Cả hai phiên bản được đo với cùng câu hỏi và đáp án đối chiếu. Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat` để kiểm tra lại 1.274 yêu cầu. Việc phát lại chỉ kiểm tra không mất tiêu chí đã đạt. Các bộ đã công bố dùng để hồi quy ở vòng sau.',
  '- Kiểm tra đồng bộ nguồn báo khác phiên bản giao diện và máy chủ so với bản ghi của kho tri thức. Chưa xác nhận tương thích với mã CRM hiện tại.',
  '',
  '## 18 câu hồi quy từ vòng 4',
  '',
  '| Nguồn | Trước | Sau | Kết quả mong đợi đã sinh |',
  '|---|---:|---:|---|',
);
for (const r of subset(data('unseen'), 'QA')) {
  const pair = data('unseen').filter((t) => t.source === r.source);
  lines.push(
    '| ' +
      [
        r.source,
        ratio(beforeRows(pair)),
        ratio(pair),
        r.rows[0].then.replaceAll('|', '/').replaceAll(';', ','),
      ].join(' | ') +
      ' |',
  );
}
function diagnosis(r) {
  return passed(r)
    ? 'Đạt'
    : r.actual !== r.source
      ? 'Sai hoặc thiếu nguồn'
      : !r.rows.length
        ? 'Thiếu ca'
        : r.lost.includes('complete')
          ? 'Chưa kết luận'
          : 'Thiếu tiêu chí';
}
lines.push(
  '',
  '## Hai ví dụ UAT từ quy trình giả lập',
  '',
  'Dưới đây là nội dung hệ thống đã sinh cho một ca thành công và một ca bị chặn. Cả hai đều là tình huống kiểm thử giả lập.',
  '',
  '| Thành phần | Ca thành công trong bộ cuối | Ca bị chặn trong bộ hồi quy |',
  '|---|---|---|',
);
const examples = [independent, data('chains')].map((items, i) =>
  items.find((r) => r.role === 'UAT' && passed(r) && (!i || r.rows[0].then.includes('chặn'))),
);
for (const [label, field] of [
  ['Điều kiện', 'given'],
  ['Dữ liệu thử', 'input'],
  ['Các bước', 'when'],
  ['Kết quả mong đợi', 'then'],
  ['Không đạt khi', 'fail'],
]) {
  lines.push('| ' + [label, ...examples.map((r) => r.rows[0][field])].join(' | ') + ' |');
}
for (const [label, name] of [
  ['Cấu hình Getfly', 'settings'],
  ['Độc lập cuối theo từng phân hệ', 'transfer'],
  ['Quy trình đã chuyển sang hồi quy', 'chains'],
]) {
  const a = data(name);
  lines.push('', '## ' + label, '', '| Phân hệ | Tình huống | QA | UAT |', '|---|---|---|---|');
  for (const r of subset(a, 'QA')) {
    const u = a.find((t) => t.source === r.source && t.role === 'UAT');
    lines.push(
      '| ' + [r.module, r.question.split('. Viết một')[0], diagnosis(r), diagnosis(u)].join(' | ') + ' |',
    );
  }
}
lines.push(
  '',
  '[Dữ liệu cả ba lần đo](qa-uat-round-five.json.gz) · [Vòng 4](QA_UAT_ROUND_4.md)',
  '',
  'Mã đối chiếu của bản trước `' +
    before +
    '`, lần đầu `' +
    archive.chains.initial.server +
    '` và bản cuối `' +
    after +
    '`.',
  '',
);
writeFileSync('reports/QA_UAT_ROUND_5.md', lines.join('\n'));
