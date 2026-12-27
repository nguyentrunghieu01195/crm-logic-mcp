import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { compare, sizes } from './comparison.mjs';
import { checkPanel } from './check-panel.mjs';

const dir = process.argv[2];
const added = ['remaining', 'allowed', 'recheck', 'grants'];
const { archive, rows, byId, before, after } = compare(dir, 'reports/qa-uat-round-seven.json.gz', added);
const stage = JSON.parse(gunzipSync(readFileSync(join(dir, 'stage.json.gz'))));
const middle = stage.allowed.after.server;
assert.equal(new Set([before, middle, after]).size, 3);
assert.equal(rows.length, 2204);
for (const [name, panel] of Object.entries(archive)) {
  const fresh = ['grants', 'recheck'].includes(name);
  if (!fresh) {
    const saved = stage[name];
    assert.deepEqual(saved.before, panel.before);
    assert.equal(saved.after.server, middle);
    checkPanel(name, saved.after, added.includes(name) ? saved.after : panel.before, sizes[name]);
    panel.intermediate = saved.after;
  }
  checkPanel(name, panel.after, fresh ? panel.after : panel.intermediate, sizes[name]);
}
const pass = (r) => r.result === 'PASS';
const ratio = (a) => a.filter(pass).length + '/' + a.length;
const role = (a, x) => a.filter((r) => r.role === x);
const label = (r) => (pass(r) ? 'Đạt' : r.result === 'PARTIAL' ? 'Một phần' : 'Chưa đạt');
const get = (k) => archive[k].after.rows;
const retry = (k) => get(k).filter((r) => !pass(byId.get(r.id)));
const old = Object.keys(archive)
  .filter((k) => !added.includes(k))
  .flatMap(get);
const focus = [...retry('polarity'), ...retry('scenarios')];
assert.equal(retry('polarity').length, 16);
assert.equal(retry('scenarios').length, 8);
assert(focus.every(pass));
const grants = get('grants');
const groups = [...Map.groupBy(grants, (r) => r.module).values()];
assert.equal(groups.length, 52);
const complete = groups.filter((g) => g.every(pass));
const failed = grants.filter((r) => !pass(r));
assert.equal(failed.length, 10);
assert(failed.every((r) => r.lost.join() === 'complete' && r.status === 'PARTIAL_ANSWER'));
const table = (...items) => '| ' + items.join(' | ') + ' |';
const testRow = (title, list) =>
  table(
    title,
    ratio(list.map((r) => byId.get(r.id))),
    ratio(list),
    ratio(role(list, 'QA')),
    ratio(role(list, 'UAT')),
  );
const notes = [
  '# QA và UAT trên 52 phân hệ · Vòng 8',
  '',
  'Ngày 27/12/2026. **' +
    ratio(focus) +
    ' yêu cầu cần sửa đã đạt**. Bộ quy trình độc lập cuối vòng đạt **' +
    ratio(grants) +
    '**. Có ' +
    complete.length +
    '/52 phân hệ đạt đủ bốn yêu cầu. Bộ câu hỏi mới về các cấu hình Getfly đã biết đạt **' +
    ratio(get('recheck')) +
    '**.',
  '',
  '## So sánh hai phiên bản trên cùng câu hỏi',
  '',
  '| Nhóm yêu cầu | Đầu vòng | Cuối vòng | QA cuối vòng | UAT cuối vòng |',
  '|---|---:|---:|---:|---:|',
  testRow('16 yêu cầu quy trình cần sửa', retry('polarity')),
  testRow('8 yêu cầu cấu hình cần sửa', retry('scenarios')),
  testRow('Toàn bộ quy trình vòng 7', get('polarity')),
  testRow('Toàn bộ cấu hình mới của vòng 7', get('scenarios')),
  testRow('Tất cả bộ cũ, gồm các nhóm trên', old),
  testRow(
    'Quy trình cuối vòng, nhánh cho phép',
    grants.filter((r) => r.id.includes('-0-')),
  ),
  testRow(
    'Quy trình cuối vòng, nhánh từ chối',
    grants.filter((r) => r.id.includes('-1-')),
  ),
  testRow('Quy trình cuối vòng, cả hai nhánh', grants),
  testRow('Câu hỏi mới trên cấu hình đã biết', get('recheck')),
  '',
  'Các dòng có phạm vi chồng lấp. Không cộng các dòng để tính điểm. Mỗi tình huống được gửi hai lần, một lần cho QA và một lần cho UAT. Hệ thống không mất tiêu chí đã đạt trên các bộ hồi quy.',
  '',
  '## Cách sửa và kết quả giữa vòng',
  '',
  '- Gắn trạng thái với đúng đối tượng khi có phủ định. Tách quyền được thực hiện, việc gỡ một rào cản và kết quả đã thực hiện. Ví dụ, quyền xem trước chỉ xác nhận phạm vi xem trước. Một lệnh mang tên “cho phép” vẫn có thể bị từ chối.',
  '- Bốn cấu hình cần sửa gồm độ rộng cột, danh sách thuộc tính để trống, thời điểm bắt buộc xác thực hai lớp và ngày nhắc chốt công. Giữ đơn vị, mốc thời gian, tiền đề và phép tính có căn cứ. Ví dụ, độ rộng 3 với hệ số 100 tương ứng 300 điểm ảnh.',
  '- Sau lần sửa đầu, bộ quy trình bổ sung đạt ' +
    ratio(stage.allowed.after.rows) +
    ' và bộ cấu hình bổ sung đạt ' +
    ratio(stage.remaining.after.rows) +
    '. Đã chuyển cả hai thành hồi quy và giữ kết quả lần đầu trong dữ liệu đối chiếu. Sau lần sửa thứ hai, hai bộ này đạt ' +
    ratio(get('allowed')) +
    ' và ' +
    ratio(get('remaining')) +
    '.',
  '- Lần sửa thứ hai phân biệt người thao tác với trường dữ liệu, giữ ranh giới câu khi kiểm tra ngoại lệ, nhận diện quyền có giới hạn và giữ giá trị tiền dài. Tách trạng thái thiếu bản hiệu lực khỏi thao tác tắt tính năng. Các bước này dùng chung cho các phân hệ.',
  '',
  '## Điều còn thiếu trong bộ độc lập cuối vòng',
  '',
  'Cả ' +
    failed.length +
    ' yêu cầu chưa đạt đều có đúng nguồn, dữ liệu, thứ tự, kết quả và tiêu chí theo vai trò. Hệ thống vẫn kết luận một phần nên các yêu cầu này chưa được tính là đạt.',
  '',
  'Cả năm tình huống đều nêu trực tiếp “đã duyệt” và “đợt xử lý chưa đóng”, trong khi tài liệu diễn đạt bằng phủ định của nhóm “chưa duyệt hoặc đợt xử lý đã đóng”. Cần kiểm tra bước đối chiếu phạm vi khi chuyển từ điều kiện nhóm sang từng trạng thái. Chưa sử dụng các câu này để chỉnh bản cuối.',
  '',
  '## Ví dụ UAT về quyền có giới hạn',
  '',
  '| Nội dung | Được phép | Từ chối |',
  '|---|---|---|',
];
const sample = role(
  complete.find((g) => g[0].rows[0].then.includes('chỉ được phép')),
  'UAT',
);
notes.push(table('Yêu cầu', ...sample.map((r) => r.question)));
for (const [label, key] of [
  ['Tiền đề', 'given'],
  ['Thao tác', 'when'],
  ['Kết quả', 'then'],
  ['Không đạt khi', 'fail'],
])
  notes.push(table(label, ...sample.map((r) => r.rows[0][key])));
notes.push(
  '',
  '## Bộ độc lập theo phân hệ',
  '',
  '| Phân hệ | QA cho phép | UAT cho phép | QA từ chối | UAT từ chối |',
  '|---|---|---|---|---|',
);
for (const g of groups) notes.push(table(g[0].module, ...g.map(label)));
notes.push(
  '',
  '## Câu hỏi mới trên cấu hình Getfly đã biết',
  '',
  '| Tình huống | Mã tùy chọn | QA | UAT |',
  '|---|---|---|---|',
);
for (const [id, pair] of Map.groupBy(get('recheck'), (r) => r.source))
  notes.push(table(pair[0].question.split('. Viết một')[0], id, ...pair.map(label)));
notes.push(
  '',
  '## Kiểm tra hồi quy và các vai trò khác',
  '',
  'Tổng cộng ' +
    ratio(rows) +
    ' yêu cầu đã đạt trên 19 bộ QA và UAT. Con số này gồm cả câu đã dùng để sửa lỗi. Hai bộ cuối đã được phát lại và cho kết quả giống lần đo đầu tiên trên cùng bản cuối.',
  '',
  'Đối chiếu 1.280 và 88 trường hợp của 11 nhóm người dùng không ghi nhận tiêu chí bị mất. Đã kiểm tra 4.400 lượt theo vai trò trên 400 nguồn, 417 lượt đánh giá nâng cao và 162 bài kiểm tra cơ chế sinh và chấm ca. Các phép đo này không chứng minh mọi câu hỏi của 11 nhóm đều đã đạt.',
  '',
  '## Cách kiểm chứng và giới hạn',
  '',
  '- Đo qua MCP trên hai phiên bản bằng cùng câu hỏi, cùng tiêu chí và cùng tài liệu. Lưu thêm bản giữa vòng cho các bộ đã dùng để sửa lỗi. Kiểm tra vai trò, nguồn, số ca, dữ liệu, kết quả, trạng thái đầy đủ, tiêu chí không đạt và tính nhất quán giữa QA với UAT. Quy trình mới còn kiểm tra thứ tự bước, tiền đề, loại ca QA và đổi kết quả khi đảo điều kiện.',
  '- Bộ cuối dùng 52 tài liệu giả lập mới nạp vào bản sao tạm, mỗi tài liệu có hai nhánh và hai vai trò. Cố định mã trước khi soạn bộ cuối. Kiểm tra trùng mã, câu hỏi, nội dung và độ trùng tập từ dưới 0,60 với lịch sử. Người phát triển cũng soạn bộ kiểm tra. Một số mẫu câu lặp lại và thường giữ nguyên tên thao tác từ tài liệu.',
  '- Kho tiếng Việt phiên bản 3.0.0 có 6.129 mục hỏi đáp và 54 tùy chọn. Cả 54 mã tùy chọn đã xuất hiện trong các bộ trước lần đo cuối. 16 yêu cầu cấu hình cuối dùng câu hỏi mới trên 8 tùy chọn đã biết. Kết quả phản ánh khả năng sinh kịch bản, chưa xác nhận thao tác trên CRM thật hay nghiệm thu của người dùng. Phiên bản nguồn giao diện và máy chủ khác bản ghi đồng bộ nên kiểm tra kho tri thức chưa đạt.',
  '- Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat` để phát lại 2.204 yêu cầu và đối chiếu các tiêu chí đã đạt. Mã Git nền `70c9b89` có thay đổi trong thư mục làm việc. Mã nhận diện máy chủ đầu vòng, giữa vòng và cuối vòng lần lượt là `' +
    before +
    '`, `' +
    middle +
    '` và `' +
    after +
    '`.',
  '',
  '[Kết quả từng yêu cầu](qa-uat-round-eight.json.gz) · [Vòng 7](QA_UAT_ROUND_7.md)',
  '',
);
writeFileSync('reports/QA_UAT_ROUND_8.md', notes.join('\n'));
writeFileSync('reports/qa-uat-round-eight.json.gz', gzipSync(JSON.stringify(archive)));
console.log(notes.slice(0, 17).join('\n'));
