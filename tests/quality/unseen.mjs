// New wording after the last implementation freeze. No matching source ID in development or regression.
import { connect } from '../../evaluation/client.mjs';
import { roles, fixtures, fold } from './fixtures.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const samples = [
  [
    'vi-007',
    'Dự án đã khóa nhưng công việc vẫn là việc mới giao cho tôi. Vì sao tôi nhấn nhận việc lại không được?',
    /chưa khóa/i,
  ],
  [
    'vi-288',
    'Khách báo nhập danh sách gặp mã khách hàng trùng. Tìm trong hồ sơ hiện có chẳng ra mã đó, còn phải dò ở đâu?',
    /đã xóa/i,
  ],
  [
    'vi-784',
    'Đối chiếu điều kiện kéo thẻ công việc đổi vị trí trong cột với kéo qua bước khác trên bảng dự án.',
    /đổi vị trí.*đổi bước/i,
  ],
  [
    'vi-610',
    'Chia cơ hội theo phần trăm cho hai người 55% và 35% thì có đạt điều kiện về tổng tỷ lệ để lưu không?',
    /bằng 100%/i,
  ],
  [
    'vi-5676',
    'Đơn thường đồng bộ từ Nhanh.vn v3, không khớp liên kết nhân viên bán hàng. Tài khoản nào sẽ nhận đơn?',
    /tài khoản hệ thống mặc định/i,
  ],
  [
    'vi-176',
    'Nếu bỏ qua chọn khách khi bán thì bộ lọc phạm vi áp dụng chính sách quà tặng theo nhóm khách tính thế nào?',
    /tất cả khách hàng/i,
  ],
  [
    'vi-930',
    'Tài khoản chỉ xem được quy trình tự động hóa. Cần bổ sung quyền nào để sao chép quy trình đó?',
    /quyền sửa/i,
  ],
  [
    'vi-4714',
    'Để demo đi tuyến, tôi cần chỉnh bán kính sai số theo mét. Tham số này nằm trong thiết lập nào?',
    /thiết lập lịch đi tuyến/i,
  ],
  [
    'vi-1273',
    'Khi chuẩn bị tệp nhập phiếu thu tự lập thì cần cột mã khách hay mã đơn, đối chiếu với phiếu theo đơn hàng giúp tôi.',
    /mã đơn.*mã khách hàng/i,
  ],
  [
    'vi-1549',
    'Đổi người phụ trách khách và yêu cầu chuyển luôn cơ hội, nhưng chiến dịch đã khóa. Vì sao cơ hội vẫn nằm lại?',
    /chiến dịch chưa khóa|chiến dịch đã khóa/i,
  ],
  [
    'vi-442',
    'Nhân sự còn liên kết người dùng đăng nhập, việc xóa hồ sơ nhân sự bị chặn do đâu?',
    /gắn người dùng|ràng buộc liên kết/i,
  ],
];
const development = fixtures();
const bank = JSON.parse(fs.readFileSync('knowledge/vi/qa/qa-bank.json'));
const sourceIds = new Set(development.map((r) => r.reference_source));
const clean = (s) =>
  fold(s)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const seen = new Set(
  [
    ...development.map((r) => r.query),
    ...bank.flatMap((r) => [r.questionVi, ...(r.alternativeQuestionsVi ?? [])]),
  ].map(clean),
);
const sets = development.map((r) => new Set(clean(r.query).split(' ')));
const cases = samples.map(([id, question, term], i) => {
  assert(!sourceIds.has(id) && !seen.has(clean(question)), id);
  const ref = bank.find((r) => r.id === id);
  assert(term.test(ref.answerVi), id);
  const tokens = new Set(clean(question).split(' '));
  const maxJaccard = sets.reduce((max, s) => {
    let same = 0;
    for (const token of tokens) if (s.has(token)) same++;
    return Math.max(max, same / (s.size + tokens.size - same));
  }, 0);
  assert(maxJaccard < 0.7, id);
  return { id, question, term, role: roles[i][0], kind: roles[i][2], maxJaccard };
});
const { client } = await connect();
const rows = [];
for (const c of cases) {
  const r = await client.callTool({
    name: 'ask_universal_intelligence',
    arguments: { question: c.question, outputFormat: 'json', audience: c.role, limit: 5 },
  });
  const p = JSON.parse(r.content[0].text);
  const ids = p.evidence.map((e) => e.evidence_id);
  const checks = {
    role: p.audience === c.role,
    format: p.deliverable?.kind === c.kind && !!r.structuredContent,
    status: ['ANSWER_FOUND', 'PARTIAL_ANSWER'].includes(p.status),
    source: ids[0] === c.id,
    content: c.term.test(p.answer.summary),
  };
  rows.push({
    ...c,
    term: c.term.source,
    checks,
    actual: p.status,
    ids,
    summary: p.answer.summary,
    result: Object.values(checks).every(Boolean) ? 'PASS' : 'FAIL',
  });
}
await client.close();
console.log(JSON.stringify(rows));
