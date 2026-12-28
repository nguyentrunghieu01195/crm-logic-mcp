// Run after measuring each panel through MCP. An intermediate panel becomes
// regression data as soon as a failure in it informs a product change.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { checkPanel, checkControls } from './check-panel.mjs';
import { sizes, compare } from './comparison.mjs';

const dir = process.argv[2];
const base = 'reports/qa-uat-round-nine.json.gz';
const previous = JSON.parse(gunzipSync(readFileSync(base)));
const middle = JSON.parse(gunzipSync(readFileSync(join(dir, 'first.json.gz'))));
const read = (name) => JSON.parse(readFileSync(join(dir, name + '.json')));
const { archive, rows, byId, before, after } = compare(dir, base, ['lexical', 'handoff']);
const interim = middle.lexical.after.server;
assert.equal(new Set([before, interim, after]).size, 3);
assert.equal(rows.length, 3244);
assert.deepEqual(new Set(Object.keys(archive)), new Set(Object.keys(sizes)));
const controls = [];
for (const [name, p] of Object.entries(archive)) {
  const mid = middle[name];
  if (name !== 'handoff') {
    assert.deepEqual(mid.before, p.before);
    assert.equal(mid.after.server, interim);
    checkPanel(name, mid.after, mid.before, sizes[name]);
    p.intermediate = mid.after;
  }
  checkPanel(name, p.after, p.intermediate ?? p.before, sizes[name]);
  if (!previous[name]?.controls && !['lexical', 'handoff'].includes(name)) continue;
  const b = previous[name]?.controls.after ?? read('prior-' + name + '-controls');
  const a = read(name + '-controls');
  checkControls(a, b);
  p.controls = { before: b, after: a };
  if (mid) {
    p.controls.intermediate = mid.controls.after;
    checkControls(a, mid.controls.after);
  }
  // The conflict question contains both states. Recover the expected fact
  // from the authored prompt, independently of the generated clarification.
  const conflicts = new Map(
    a.filter((r) => r.key === 'conflict').map((r) => [r.id, r.question.toLowerCase().split('. ')]),
  );
  for (const r of a) {
    const facts = conflicts.get(r.id.replace(/-missing$/, '-conflict'));
    const target = facts.find((s) => (r.subject ? s.startsWith(r.subject + ' ') : s.endsWith(' chưa duyệt')));
    assert(target, r.id);
    const subject = r.subject ?? target.slice(0, -' chưa duyệt'.length);
    const alternatives = facts.filter((s) => s.startsWith(subject + ' '));
    assert.equal(new Set(alternatives).size, 2, r.id);
    r.requiredFact = alternatives.find((s) =>
      r.clarification.some((note) => note.toLowerCase().includes('“' + s + '”')),
    );
    assert(r.requiredFact, r.id);
    assert(r.withheld && r.roleMatches && r.status === 'NEED_CLARIFICATION' && !r.observations.length, r.id);
  }
  checkControls(a, a);
  controls.push(...a);
}
assert.equal(controls.length, 1040);
assert.equal(new Set([...rows, ...controls].map((r) => r.question)).size, 4284);
const pass = (r) => r.result === 'PASS';
const ratio = (arr, test = pass) => arr.filter(test).length + '/' + arr.length;
const role = (list, role) => list.filter((r) => r.role === role);
const table = (...cols) => '| ' + cols.join(' | ') + ' |';
const compareRow = (label, list) =>
  table(
    label,
    ratio(list.map((r) => byId.get(r.id))),
    ratio(list),
    ratio(role(list, 'QA')),
    ratio(role(list, 'UAT')),
  );
const retry = archive.eligibility.after.rows.filter((r) => !pass(byId.get(r.id)));
assert.equal(retry.length, 4);
assert(retry.every(pass));
const regression = Object.keys(previous).flatMap((k) => archive[k].after.rows);
const last = archive.handoff.after.rows;
const modules = Map.groupBy(last, (r) => r.module);
assert.equal(modules.size, 52);
const full = [...modules.values()].filter((rs) => rs.every(pass)).length;
const withheld = (r) => r.withheld && r.roleMatches;
const note = archive.eligibility.controls.after.find((r) => r.id === retry[0].id + '-missing');
const oldControls = Object.values(previous).flatMap((p) => p.controls?.after ?? []);
const example = last.find((r) => r.role === 'QA' && r.id.includes('-0-') && r.question.includes('nấu ăn'));
const rejected = last.find((r) => r.id === example.id.replace('-0-', '-1-'));
const gaps = rows.filter((r) => !pass(r));
const labels = {
  right: 'Quyền thao tác',
  workflow: 'Quy trình',
  field: 'Trường dữ liệu',
  survey: 'Khảo sát',
  formula: 'Công thức',
};
const lines = [
  '# QA và UAT trên 52 phân hệ · Vòng 10',
  '',
  'Ngày 28/12/2026. Đã xử lý **' +
    ratio(retry) +
    ' yêu cầu còn lại của vòng 9**. Bộ mới cuối vòng đạt **' +
    ratio(last) +
    '**, có ' +
    full +
    '/52 phân hệ đạt cả hai nhánh cho cả QA và UAT. Trên cùng bộ mới, bản đầu vòng đạt ' +
    ratio(archive.handoff.before.rows) +
    '.',
  '',
  '## Kết quả qua MCP',
  '',
  '| Phạm vi | Đầu vòng | Cuối vòng | QA cuối vòng | UAT cuối vòng |',
  '|---|---:|---:|---:|---:|',
  compareRow('Nâng bậc tay nghề', retry),
  compareRow('Bộ độc lập cuối vòng 9', archive.eligibility.after.rows),
  compareRow('Toàn bộ 22 bộ cũ', regression),
  compareRow('Bộ bổ sung đã dùng để sửa lỗi', archive.lexical.after.rows),
  compareRow(
    'Bộ mới cuối vòng, cho phép',
    last.filter((r) => r.id.includes('-0-')),
  ),
  compareRow(
    'Bộ mới cuối vòng, từ chối',
    last.filter((r) => r.id.includes('-1-')),
  ),
  compareRow('Bộ mới cuối vòng, tổng cộng', last),
  compareRow('Toàn bộ 24 bộ', rows),
  '',
  'Các hàng có phần trùng nhau. Chỉ tính yêu cầu đạt toàn bộ tiêu chí. Trong ' +
    rows.length +
    ' yêu cầu có ' +
    rows.filter((r) => !pass(r)).length +
    ' yêu cầu cũ chưa đạt đầy đủ. Không ghi nhận mất tiêu chí đã đạt.',
  '',
  '## Nguyên nhân và cách xử lý',
  '',
  '- Khi bỏ dấu để tìm kiếm, “khí” trong “tổ cơ khí” trùng với “khi”. Bộ phân tích đã loại bước hợp lệ rồi chuyển sang tài liệu quỹ tiền. Nay bước kiểm tra liên từ và trạng thái giữ thông tin dấu tiếng Việt. Không đổi quy tắc nghiệp vụ theo từng phân hệ.',
  '- Khi màn hình và lệnh xác định được một quy trình nhưng thiếu trạng thái quyết định hoặc có dữ kiện mâu thuẫn, hệ thống hỏi về điều kiện cụ thể. Ví dụ từ quy trình nâng bậc tay nghề, “' +
    note.clarification[0].replaceAll('“', '‘').replaceAll('”', '’') +
    '”',
  '- Bộ bổ sung đạt ' +
    ratio(middle.lexical.after.rows) +
    ' sau lần sửa đầu. Cụm “chọn những hộ trồng hoa” khiến bộ phân loại loại bỏ quy trình tiếp thị qua thư. Với yêu cầu tạo một ca QA hoặc UAT, hệ thống kiểm tra tên màn hình, bước chọn và lệnh trong cùng tài liệu. Yêu cầu ngoài phạm vi đi kèm vẫn được kiểm tra. Sau khi dùng để sửa lỗi, bộ này được chuyển thành hồi quy.',
  '',
  '### Ví dụ từ bộ cuối',
  '',
  '> ' + example.question,
  '',
  'Kết quả cho phép là “' +
    example.rows[0].then +
    '” Khi đổi một trạng thái, kết quả là “' +
    rejected.rows[0].then +
    '” Hai vai trò phải cho cùng kết quả và cùng nguồn.',
  '',
  '## Đối chứng khi chưa thể xác định nhánh',
  '',
  '| Bộ | Đầu vòng giữ đúng vai trò và dừng trong nhóm trạng thái cho phép | Cuối vòng hỏi đúng dữ kiện và không sinh ca |',
  '|---|---:|---:|',
  table(
    'Ba bộ cũ',
    ratio(oldControls, withheld),
    ratio(controls.slice(0, 624), (r) => !!r.requiredFact),
  ),
  ...['lexical', 'handoff'].map((k, i) =>
    table(
      i ? 'Bộ cuối' : 'Bộ bổ sung',
      ratio(archive[k].controls.before, withheld),
      ratio(archive[k].controls.after, (r) => !!r.requiredFact),
    ),
  ),
  '',
  'Các câu đối chứng được chấm riêng. Đầu vòng chấp nhận NEED_CLARIFICATION, PARTIAL_ANSWER hoặc KNOWLEDGE_GAP khi đúng vai trò và không sinh kịch bản. Trong ba bộ cũ, ' +
    oldControls.filter((r) => r.status === 'INSUFFICIENT_EVIDENCE').length +
    ' câu báo thiếu bằng chứng, gồm 38 câu của bộ cuối vòng 9. Ở bản cuối, cả 1.040 câu trả về NEED_CLARIFICATION và nêu đúng một trong hai trạng thái của dữ kiện quyết định. Mỗi bộ có 104 câu thiếu dữ kiện và 104 câu mâu thuẫn.',
  '',
  '## Kết quả theo phân hệ trên bộ cuối',
  '',
  '| Phân hệ | QA cho phép | UAT cho phép | QA từ chối | UAT từ chối |',
  '|---|---|---|---|---|',
  ...[...modules].map(([name, group]) =>
    table(
      name,
      ...[0, 1].flatMap((v) =>
        ['QA', 'UAT'].map((role) =>
          pass(group.find((r) => r.role === role && r.id.includes('-' + v + '-'))) ? 'Đạt' : 'Chưa đạt',
        ),
      ),
    ),
  ),
  '',
  '## Phần còn thiếu trên các bộ cũ',
  '',
  '| Bộ | Đạt | Chưa đạt đầy đủ |',
  '|---|---:|---:|',
  ...Object.entries(archive)
    .filter(([, p]) => p.after.rows.some((r) => !pass(r)))
    .map(([k, p]) => table(k, ratio(p.after.rows), p.after.rows.filter((r) => !pass(r)).length)),
  '',
  '| Nội dung cần rà lại | Chưa đạt | Đạt một phần | Tổng |',
  '|---|---:|---:|---:|',
  ...[...Map.groupBy(gaps, (r) => r.kind)]
    .sort((a, b) => b[1].length - a[1].length)
    .map(([kind, list]) =>
      table(
        labels[kind],
        list.filter((r) => r.result === 'FAIL').length,
        list.filter((r) => r.result === 'PARTIAL').length,
        list.length,
      ),
    ),
  '',
  'Ưu tiên kiểm tra ' +
    gaps.filter((r) => r.status === 'ANSWER_FOUND').length +
    ' yêu cầu đã báo tìm thấy câu trả lời nhưng không đạt toàn bộ tiêu chí sinh ca. Các mã đối chiếu là ' +
    gaps
      .filter((r) => r.status === 'ANSWER_FOUND')
      .map((r) => '`' + r.id + '`')
      .join(', ') +
    '.',
  '',
  '## Phạm vi kiểm chứng',
  '',
  '- Bộ cuối do người phát triển biên soạn sau khi cố định mã. Có 52 quy trình giả lập, mỗi quy trình có hai nhánh khác nhau ở đúng một dữ kiện, mỗi nhánh được hỏi riêng cho QA và UAT. Có dùng mẫu diễn đạt và lặp tên trong tài liệu. Đã kiểm tra trùng câu, trùng mã nguồn tài liệu và độ trùng tập từ dưới 0,60 cho tình huống sinh ca so với các bộ trước. Chỉ nạp tài liệu thử vào bản sao tạm.',
  '- Kiểm tra đúng vai trò, nguồn, dữ liệu, tiền đề, thứ tự thao tác, kết quả chính xác, loại ca và tiêu chí không đạt. Đã phát lại bộ cuối và các câu đối chứng của bộ này, kết quả trùng từng byte. Đây là phép đo khả năng sinh kịch bản qua MCP. Chưa thực thi các kịch bản trên CRM thật.',
  '- Kiểm thử cơ chế sinh ca và chấm điểm đạt 199/199. Hai bộ 1.280 và 88 trường hợp của 11 nhóm người dùng không mất tiêu chí. Đã kiểm tra 4.400 lượt theo vai trò trên 400 nguồn và 417 lượt đánh giá nâng cao.',
  '- Kiểm tra đồng bộ kho chưa đạt. Bản máy chủ và giao diện đang mở khác mốc của 6.129 mục hỏi đáp tiếng Việt. Giữ nguyên tài liệu và mốc đã kiểm chứng. Chưa thể xác nhận mọi quy tắc cho phiên bản đang mở.',
  '- Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat` để phát lại. Mã nền `e8be616`. Mã nhận diện của ba bản lần lượt là `' +
    before +
    '`, `' +
    interim +
    '` và `' +
    after +
    '`.',
  '',
  '[Dữ liệu từng yêu cầu](qa-uat-round-ten.json.gz) · [Vòng 9](QA_UAT_ROUND_9.md)',
  '',
];
writeFileSync('reports/QA_UAT_ROUND_10.md', lines.join('\n'));
writeFileSync('reports/qa-uat-round-ten.json.gz', gzipSync(JSON.stringify(archive)));
console.log(ratio(rows), ratio(last), controls.length);
