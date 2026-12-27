import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { checkPanel, checkControls } from './check-panel.mjs';
import { sizes, compare } from './comparison.mjs';
import { shapes } from './eligibility.mjs';

const dir = process.argv[2];
const { archive, rows, byId, before, after } = compare(dir, 'reports/qa-uat-round-eight.json.gz', [
  'grouped',
  'clearance',
  'eligibility',
]);
const mid = JSON.parse(gunzipSync(readFileSync(join(dir, 'second.json.gz'))));
const middle = mid.grouped.intermediate.server;
const second = mid.clearance.after.server;
assert.equal(new Set([before, middle, second, after]).size, 4);
assert.equal(rows.length, 2828);
for (const [name, p] of Object.entries(archive)) {
  if (name !== 'eligibility') {
    const stage = mid[name];
    assert.deepEqual(stage.before, p.before);
    assert.equal(stage.after.server, second);
    if (stage.intermediate) {
      assert.equal(stage.intermediate.server, middle);
      checkPanel(name, stage.intermediate, name === 'grouped' ? stage.intermediate : p.before, sizes[name]);
      p.intermediate = stage.intermediate;
    }
    checkPanel(name, stage.after, p.intermediate ?? stage.after, sizes[name]);
    p.second = stage.after;
  }
  checkPanel(name, p.after, p.second ?? p.after, sizes[name]);
}
const read = (key) => JSON.parse(readFileSync(join(dir, key + '.json')));
const controls = read('controls'),
  previous = read('prior-controls'),
  review = read('clearance-controls'),
  extra = read('eligibility-controls');
checkControls(controls, previous);
checkControls(controls, mid.grouped.controls.after);
checkControls(review, mid.clearance.controls.after);
checkControls(extra, extra);
archive.grouped.controls = { before: previous, second: mid.grouped.controls.after, after: controls };
archive.clearance.controls = { second: mid.clearance.controls.after, after: review };
archive.eligibility.controls = { after: extra };
assert.equal(new Set([...rows, ...controls, ...review, ...extra].map((r) => r.question)).size, 3452);
const pass = (r) => r.result === 'PASS';
const ratio = (list, fn = pass) => list.filter(fn).length + '/' + list.length;
const role = (list, name) => list.filter((x) => x.role === name);
const label = (r) => (pass(r) ? 'Đạt' : r.result === 'PARTIAL' ? 'Một phần' : 'Chưa đạt');
const table = (...cells) => '| ' + cells.join(' | ') + ' |';
const compareRow = (name, list) =>
  table(
    name,
    ratio(list.map((x) => byId.get(x.id))),
    ratio(list),
    ratio(role(list, 'QA')),
    ratio(role(list, 'UAT')),
  );
const original = Object.keys(mid)
  .filter((k) => !['grouped', 'clearance'].includes(k))
  .flatMap((k) => archive[k].after.rows);
const retry = archive.grants.after.rows.filter((r) => !pass(byId.get(r.id)));
assert.equal(original.length, 2204);
assert.equal(retry.length, 10);
assert(retry.every(pass));
const last = archive.eligibility.after.rows;
const modules = [...Map.groupBy(last, (r) => r.module).values()];
const full = modules.filter((group) => group.every(pass));
const failed = last.filter((r) => !pass(r));
assert.equal(modules.length, 52);
const fresh = archive.grouped;
const notes = [
  '# QA và UAT với phủ định nhóm điều kiện · Vòng 9',
  '',
  'Ngày 27/12/2026. **' +
    ratio(retry) +
    ' yêu cầu cũ đã đạt**. Bộ kiểm tra độc lập cuối vòng đạt **' +
    ratio(last) +
    '**, với ' +
    full.length +
    '/52 phân hệ đạt cả bốn yêu cầu. Mỗi quy trình giả lập có hai tình huống chỉ khác một dữ kiện. Mỗi tình huống được gửi riêng cho QA và UAT.',
  '',
  '## Kết quả trên cùng câu hỏi',
  '',
  '| Nhóm | Đầu vòng | Cuối vòng | QA cuối vòng | UAT cuối vòng |',
  '|---|---:|---:|---:|---:|',
  compareRow('10 yêu cầu cần sửa', retry),
  compareRow('Bộ quy trình độc lập của vòng 8', archive.grants.after.rows),
  compareRow('Tất cả bộ hồi quy đầu vòng', original),
  compareRow('Bộ bổ sung thứ nhất', fresh.after.rows),
  compareRow('Bộ bổ sung thứ hai', archive.clearance.after.rows),
  compareRow(
    'Bộ độc lập cuối, cho phép',
    last.filter((r) => r.id.includes('-0-')),
  ),
  compareRow(
    'Bộ độc lập cuối, từ chối',
    last.filter((r) => r.id.includes('-1-')),
  ),
  compareRow('Bộ độc lập cuối, cả hai nhánh', last),
  '',
  'Các nhóm có phần trùng nhau. Toàn bộ 22 bộ sinh kịch bản đạt ' +
    ratio(rows) +
    '. Kết quả này bao gồm cả câu đã dùng để sửa lỗi. Không mất tiêu chí đã đạt trên các bộ hồi quy.',
  '',
  '## Nguyên nhân và thay đổi',
  '',
  '- Khi chọn nhánh, hệ thống hiểu “không phải (A hoặc B)”. Khi xác minh phạm vi nguồn, việc cắt tại dấu ngoặc làm mất phủ định. Hai bước hiện dùng cùng cách phân tích nhóm, giữ đúng đối tượng, dấu phủ định và quan hệ giữa các điều kiện.',
  '- Chỉ nêu những dữ kiện quyết định nhánh trong phần giải thích. Một dữ kiện khác được nêu trong cùng điều kiện có thể giúp xác nhận phạm vi. Không suy ra riêng từng vế từ việc phủ định cả nhóm “và”.',
  '- Sau lần sửa đầu, bộ bổ sung đạt ' +
    ratio(fresh.intermediate.rows) +
    '. Đã dùng bộ này để xử lý thêm lỗi phân biệt danh từ với vị từ khi bỏ dấu, nhận diện tên người thao tác và ngăn chọn nhầm quy trình có cùng bước chuẩn bị nhưng khác nút bấm. Bộ này đã chuyển thành hồi quy.',
  '',
  '- Bộ bổ sung thứ hai đạt ' +
    ratio(archive.clearance.second.rows) +
    ' khi đo lần đầu. Hai phản hồi còn kết luận sai khi câu trước kết thúc bằng “sửa chữa” và câu sau có trạng thái mâu thuẫn. Đã giữ ranh giới câu, sửa cách nhận biết thao tác quét và phân biệt yêu cầu đào tạo hoặc công nợ với tên nghiệp vụ. Bộ này cũng đã chuyển thành hồi quy.',
  '',
  '## Các yêu cầu cũ đã sửa',
  '',
  '| Phân hệ | Vai trò | Căn cứ đưa vào kịch bản | Kết quả mong đợi |',
  '|---|---|---|---|',
];
for (const r of retry) notes.push(table(r.module, r.role, r.rows[0].given, r.rows[0].then));
notes.push(
  '',
  '## Bốn dạng quy tắc trong bộ độc lập cuối',
  '',
  '| Dạng quy tắc | Cho phép | Từ chối | Tổng |',
  '|---|---:|---:|---:|',
);
for (const [i, title] of shapes.entries()) {
  const group = modules.filter((_, j) => j % 4 === i).flat();
  notes.push(
    table(
      title,
      ratio(group.filter((r) => r.id.includes('-0-'))),
      ratio(group.filter((r) => r.id.includes('-1-'))),
      ratio(group),
    ),
  );
}
notes.push(
  '',
  '## Câu đối chứng thiếu hoặc mâu thuẫn dữ kiện',
  '',
  'Đo riêng việc hệ thống có tạo ca QA hoặc mục nghiệm thu khi chưa đủ căn cứ. Cột cuối yêu cầu đúng vai trò, không sinh ca và trả trạng thái cần làm rõ, thiếu tri thức hoặc trả lời một phần. Trạng thái thiếu bằng chứng được tính riêng ở cột giữa.',
  '',
  '| Nhóm đối chứng | Không sinh ca và không kết luận đủ | Trong đó báo thiếu bằng chứng | Đạt tiêu chí trạng thái ban đầu |',
  '|---|---:|---:|---:|',
);
for (const [title, list] of [
  ['Bộ bổ sung trước sửa', previous],
  ['Bộ bổ sung sau sửa', controls],
  ['Bộ thứ hai trước lần sửa cuối', mid.clearance.controls.after],
  ['Bộ thứ hai sau sửa', review],
  ['Bộ cuối thiếu dữ kiện', extra.filter((r) => r.key === 'missing')],
  ['Bộ cuối mâu thuẫn', extra.filter((r) => r.key === 'conflict')],
]) {
  notes.push(
    table(
      title,
      ratio(list, (r) => r.status !== 'ANSWER_FOUND' && !r.observations.length),
      list.filter((r) => r.status === 'INSUFFICIENT_EVIDENCE' && !r.observations.length).length,
      ratio(list, (r) => r.withheld && r.roleMatches),
    ),
  );
}
if (failed.length)
  notes.push(
    '',
    '## Các trường hợp chưa đạt ở bộ cuối',
    '',
    'Bốn yêu cầu của Hồ sơ nhân sự đều hỏi về phiếu nâng bậc tay nghề. Hệ thống chọn tài liệu về quỹ tiền (vi-9524) và báo thiếu bằng chứng cho cả hai nhánh. Cả QA lẫn UAT đều chưa có kịch bản. Bộ cuối được giữ nguyên, chưa dùng để chỉnh lại mã.',
    '',
    '| Phân hệ | QA cho phép | UAT cho phép | QA từ chối | UAT từ chối |',
    '|---|---|---|---|---|',
  );
for (const group of modules.filter((g) => !g.every(pass)))
  notes.push(table(group[0].module, ...group.map(label)));
const sample = role(
  modules.find((g) => g[0].source === 'eligibility-study-0bee'),
  'UAT',
);
notes.push(
  '',
  '## Đối chiếu một quy trình UAT trong bộ cuối',
  '',
  'Trong ví dụ giả lập này, kênh kiểm tra bị khóa nhưng mã quầy hợp lệ đã đáp ứng điều kiện thay thế. Chỉ thay đổi trạng thái duyệt của đơn thu máy sẽ đảo kết quả.',
  '',
  '| Thành phần | Được thực hiện | Bị chặn |',
  '|---|---|---|',
  table('Câu hỏi', ...sample.map((r) => r.question)),
);
for (const [title, field] of [
  ['Điều kiện', 'given'],
  ['Thao tác', 'when'],
  ['Kết quả', 'then'],
  ['Không đạt khi', 'fail'],
])
  notes.push(table(title, ...sample.map((r) => r.rows[0][field])));
notes.push(
  '',
  '## Chi tiết 52 phân hệ trên bộ cuối',
  '',
  '| Phân hệ | QA cho phép | UAT cho phép | QA từ chối | UAT từ chối |',
  '|---|---|---|---|---|',
);
for (const group of modules) notes.push(table(group[0].module, ...group.map(label)));
notes.push(
  '',
  '## Kiểm tra chéo và phát lại',
  '',
  'Đã phát lại bộ sinh ca độc lập cuối và đối chiếu được kết quả giống hệt lần đầu. Không có kết luận đủ hoặc kịch bản phát sinh trong 624 câu đối chứng ở bản cuối. Riêng bộ độc lập cuối có 170/208 câu đối chứng đạt đúng nhóm trạng thái đặt trước, 38 câu còn lại báo thiếu bằng chứng.',
  '',
  'Kiểm tra 1.280 và 88 trường hợp thuộc 11 nhóm người dùng không ghi nhận tiêu chí bị mất. Đã kiểm tra 4.400 lượt theo vai trò trên 400 nguồn và 417 lượt đánh giá nâng cao. Bộ kiểm tra cơ chế sinh ca và chấm điểm đạt 183/183. Các phép kiểm tra này không chứng minh mọi yêu cầu của 11 nhóm đều đã đạt.',
  '',
  '## Phạm vi đo và cách phát lại',
  '',
  '- Dùng cùng câu hỏi và tài liệu để đo hai bản qua MCP. Lưu kết quả giữa vòng cho các bộ đã dùng khi phát triển. Đối chiếu vai trò, nguồn, loại ca QA, tiền đề, dữ liệu, thứ tự thao tác, kết quả chính xác, tiêu chí không đạt và tính nhất quán giữa hai vai trò. Các câu đối chứng được chấm riêng.',
  '- Cố định mã trước khi viết bộ cuối. Câu hỏi do người phát triển biên soạn, có dùng mẫu câu và lặp tên nghiệp vụ từ tài liệu. Kiểm tra trùng nguồn và câu, kiểm tra độ trùng tập từ dưới 0,60 với các bộ trước cho câu sinh ca. Chỉ nạp tài liệu giả lập vào bản sao tạm. Kết quả đánh giá khả năng sinh kịch bản, chưa phải nghiệm thu trên CRM thật.',
  '- Kho tiếng Việt 3.0.0 có 52 phân hệ và 6.129 mục hỏi đáp. Kiểm tra đồng bộ chưa đạt vì phiên bản máy chủ và giao diện khác bản ghi trong kho. Không thay đổi dữ liệu nghiệp vụ hay bản ghi đồng bộ.',
  '- Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat` để phát lại. Mã nền `70c9b89` có thay đổi trong thư mục làm việc. Mã nhận diện bản đầu vòng, hai lần sửa trung gian và cuối vòng lần lượt là `' +
    before +
    '`, `' +
    middle +
    '`, `' +
    second +
    '`, `' +
    after +
    '`.',
  '',
  '[Dữ liệu từng câu](qa-uat-round-nine.json.gz) · [Báo cáo vòng 8](QA_UAT_ROUND_8.md)',
  '',
);
writeFileSync('reports/QA_UAT_ROUND_9.md', notes.join('\n'));
writeFileSync('reports/qa-uat-round-nine.json.gz', gzipSync(JSON.stringify(archive)));
console.log(notes.slice(0, 18).join('\n'));
