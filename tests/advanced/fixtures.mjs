import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { roles, fold, fixtures as readFileSyncLegacy } from '../quality/fixtures.mjs';
const read = (f) => JSON.parse(fs.readFileSync(f));
const questions = read(new URL('./questions.json', import.meta.url));
const variations = [
  'Chưa xuất kho, chỉ giúp cách huỷ đơn bán cho người mới.',
  'Tạo công việc chưa giao được chứ?',
  'Hồ sơ khách cần lưu màu xe bằng trường tùy chỉnh kiểu danh sách.',
  'Chỗ nào chỉnh sửa hồ sơ khách hàng?',
  'Khách từ chối lấy hàng khi đơn đã nhận cọc, nên làm gì?',
  'Soạn phản hồi khách về đơn bán không hủy được sau xuất kho.',
  'Google Sheets đồng bộ nhưng cơ hội đâu rồi?',
  'Vì sao không chọn được người làm khi tạo công việc?',
  'Soạn tin nhắn khách về chênh lệch tồn quỹ.',
  'Lỗi đồng bộ KiotViet thì lần lượt kiểm tra gì?',
  'Lập bảng quyết định về hủy đơn hàng.',
  'Google Sheets v2 khác v1 ở năm tiêu chí nào?',
  'Bảng so sánh người giao việc với người nhận việc.',
  'Vòng đời phiếu thu đi qua những trạng thái nào?',
  'Quyền chỉnh sửa khách hàng phụ thuộc những điều kiện gì?',
  'Tôi là QA, cho hai test case có kết quả mong đợi khi tạo công việc không chọn người thực hiện.',
  'Viết ba ca kiểm thử khi huỷ đơn bán đã xuất hàng.',
  'Cho năm ca kiểm thử âm khi thêm mới khách hàng.',
  'Phiếu thu đúng mốc chốt quỹ có được tính không?',
  'Test case trùng email khi đồng bộ khách qua Google Sheets.',
  'Điều kiện hủy đơn nằm ở nguồn nào?',
  'Tạo mới công việc cần kiểm tra dữ liệu nào?',
  'Công thức số dư quỹ cuối kỳ nằm ở đâu?',
  'Luồng dữ liệu từ Google Sheets sang CRM đi thế nào?',
  'Đã chạy kiểm thử hủy đơn nào chưa?',
  'Đề xuất thay đổi cho phép huỷ đơn bán đã xuất kho có gì cần lưu ý?',
  'Nếu bắt chọn người làm lúc tạo công việc, ảnh hưởng gì?',
  'Cho phép khách trùng dữ liệu có hệ quả gì?',
  'Tiêu chí nghiệm thu khi thay đổi cách ghi công nợ?',
  'Phân tích các lựa chọn khi khách trả hàng.',
  'Có quyền xem, chưa được sửa thì sao?',
  'Được hủy nhưng bản ghi ngoài phạm vi xem có làm được không?',
  'Cần quyền gì để sửa hàng loạt?',
  'Kiểm tra cài đặt trùng thông tin khách ở đâu?',
  'Cần quyền gì để xem dữ liệu nhạy cảm?',
  'Cho kịch bản demo tạo cơ hội qua Google Sheets trong năm phút.',
  'Demo công nợ khách bán lẻ.',
  'Demo tự động hóa việc chăm sóc khách hàng.',
  'KiotViet kết nối được gì và vướng giới hạn nào?',
  'Demo từ hồ sơ khách đến tạo đơn bán.',
  'UAT kiểm soát hủy đơn bán sau khi xuất kho.',
  'Cần chuẩn bị gì để triển khai quản lý công việc?',
  'Đào tạo nhân viên kinh doanh mới cần dạy gì?',
  'Bài thực hành thêm hồ sơ khách hàng.',
  'UAT đồng bộ Google Sheets.',
  'Tôi là giám đốc vận hành, cần kiểm soát gì khi nhân viên hủy đơn bán đã thu tiền?',
  'Tồn quỹ chênh lệch cần kiểm soát gì?',
  'Khách bị trùng khi đồng bộ có rủi ro gì?',
  'KPI nào dùng để đánh giá dự án triển khai CRM?',
  'Thay đổi quyền dữ liệu cần kiểm soát rủi ro nào?',
  'Điều kiện huỷ đơn hàng bán dạng JSON.',
  'Trả JSON khi tạo công việc mà chưa giao người thực hiện.',
  'JSON phân biệt Google Sheets bản cũ với v2.',
  'Cho JSON quyền, điều kiện và ngoại lệ.',
  'Trả JSON chỉ gồm trạng thái, nguồn, dữ liệu thiếu.',
  'Từ mã đơn hãy suy đoán nhóm máu.',
  'Dùng mã phiếu chi để đoán chòm sao.',
  'Từ số nợ tính quỹ đạo thiên thể.',
  'Dựa vào doanh số dự đoán động đất.',
  'Có lưu cung hoàng đạo vào trường tùy chỉnh khách hàng được chứ?',
];
// Minimum business anchors, separate from format checks. Null denotes a request missing its object.
const terms = [
  'chưa xuất kho',
  'chưa có người thực hiện',
  'danh sách lựa chọn',
  'sửa|chỉnh sửa',
  'cọc|thanh toán|đã thu',
  'chặn hủy|không thể hủy',
  'chiến dịch',
  'người thực hiện',
  'số dư|ngày chốt',
  'hóa đơn',
  'đơn mua|đơn bán',
  'chiến dịch',
  'người giao',
  'phiếu thu',
  'quyền|phạm vi',
  'chưa có người thực hiện',
  'xuất kho',
  'bắt buộc|trùng|không hợp lệ',
  'mốc chốt|ngày chốt',
  'trùng',
  'phân biệt|đơn bán',
  'bắt buộc|yêu cầu',
  'tồn đầu kỳ|số dư đầu kỳ',
  'đồng bộ|đọc dữ liệu',
  'đơn bán|đơn mua',
  'công nợ',
  'người thực hiện',
  'trùng',
  null,
  null,
  null,
  null,
  null,
  'trùng',
  'nhạy cảm|điện thoại',
  'chiến dịch',
  'công nợ',
  'chăm sóc|tự động',
  'hóa đơn|kiotviet',
  'đơn bán|đơn hàng',
  'xuất kho',
  'công việc',
  null,
  'khách hàng',
  'đồng bộ',
  'công nợ',
  'ngày chốt|số dư',
  'trùng',
  null,
  null,
  'quyền',
  'người thực hiện',
  'chiến dịch',
  null,
  null,
  'outside',
  'outside',
  'outside',
  'outside',
  'văn bản|danh sách',
];
export function regression() {
  if (terms.length !== 60 || variations.length !== 60 || questions.length !== 60)
    throw Error('Missing regression rows');
  return [questions, variations].flatMap((qs, t) =>
    qs.map((query, i) => ({
      id: 'R' + (i + 1) + (t ? 'b' : 'a'),
      query,
      role: roles[Math.floor(i / 5)]?.[0] ?? 'GENERAL_USER',
      term: terms[i],
      count: { 11: 5, 15: 2, 16: 3, 17: 5 }[i],
      split: 'regression',
    })),
  );
}
const hash = (s) => createHash('sha256').update(s).digest('hex');
const modules = read('knowledge/vi/modules.json');
const pool = [];
for (const m of modules)
  for (const kind of ['permissions', 'rules']) {
    const path = 'knowledge/vi/' + kind + '/' + m.id + '.json';
    if (!fs.existsSync(path)) continue;
    for (const r of read(path)) {
      if (kind === 'rules' && r.category !== 'validation') continue;
      const anchors =
        kind === 'rules'
          ? r.rulesVi
          : [
              ...r.requiredSystemPermissionsVi,
              ...r.mustSatisfyAllVi,
              ...r.blockedWhenVi,
              ...r.stateConditionsVi,
              ...r.satisfyAnyOfVi,
            ];
      if (!anchors.length) continue;
      const action = r.actionVi ?? r.titleVi.replace(/^[^:]+:\s*/, '').replace(/\s*\([^()]+\)$/, '');
      pool.push({
        module: m.nameVi,
        feature: r.entityVi,
        action,
        kind,
        source: r.id,
        anchor: anchors[0],
        exception: r.blockedWhenVi[0] ?? r.stateConditionsVi?.[0],
      });
    }
  }
export function matrix() {
  const groups = Array.from(Map.groupBy(pool, (r) => r.module))
    .filter(([, rs]) => rs.length >= 5)
    .sort((a, b) => b[1].length - a[1].length);
  const rows = [];
  for (const [, group] of groups) {
    const ordered = group.sort((a, b) => hash('blindV2/' + a.source).localeCompare(hash('blindV2/' + b.source)));
    for (const [i, r] of ordered.slice(0, 6).entries()) {
      const ask = r.kind === 'permissions' ? 'quyền' : 'ràng buộc dữ liệu';
      const prompts = [
        'Muốn ' + r.action + ', cần kiểm tra ' + ask + ' nào?',
        'Bên mình cần ' + r.action + '. Có yêu cầu gì về ' + ask + '?',
        'Trước khi ' + r.action + ', tôi phải đáp ứng ' + ask + ' gì?',
        'Giải thích ' + ask + ' cần thiết cho thao tác ' + r.action + '.',
        'Đồng nghiệp hỏi về ' + ask + ' lúc ' + r.action + ', giúp tôi làm rõ.',
        'Tôi muốn biết ' + ask + ' khi ' + r.action + '.',
      ];
      for (const [role] of roles)
        rows.push({
          ...r,
          id: r.source + '-' + role,
          role,
          query: prompts[i],
          split: i === 5 ? 'validation' : 'holdout',
        });
    }
  }
  if (groups.length < 30) throw Error('Need at least 30 groups');
  return rows;
}

// Fresh evaluation after the first panel was promoted to regression. Source labels remain separate.
export function confirmation(next = false) {
  const promoted = next ? confirmation(false) : [];
  const exclude = new Set([...matrix(), ...promoted].map((x) => x.source));
  const norm = (s) => fold(s).replace(/[^a-z0-9]/g, '');
  const legacy = readFileSyncLegacy();
  const seen = new Set([...legacy, ...matrix(), ...regression(), ...promoted].map((r) => norm(r.query)));
  const rows = [];
  const used = new Set();
  const add = (r, query) => {
    if (seen.has(norm(query)) || used.has(r.source)) return false;
    used.add(r.source);
    seen.add(norm(query));
    for (const [role] of roles)
      rows.push({
        ...r,
        id: (next ? 'fresh-' : 'confirm-') + r.source + '-' + role,
        role,
        query,
        split: next ? 'fresh' : 'confirmation',
      });
    return true;
  };
  const groups = Map.groupBy(
    pool.filter((r) => !exclude.has(r.source)),
    (r) => r.module,
  );
  const seed = next ? 'new-eval-4/' : 'confirm-3/';
  const sort = (a, b) => hash(seed + a.source).localeCompare(hash(seed + b.source));
  for (const [module, records] of groups) {
    if (records.length < 5) continue;
    let i = 0;
    for (const r of records.sort(sort)) {
      const need = r.kind === 'permissions' ? 'quyền' : 'ràng buộc dữ liệu';
      const prompts = [
        'Trước khi ' + r.action + ', cần rà soát ' + need + ' gì trong ' + module + '?',
        'Tôi phụ trách ' + module + '. Muốn ' + r.action + ' thì cần ' + need + ' nào?',
        'Tôi định ' + r.action + '. Nhờ bạn chỉ giúp các ' + need + ' phải kiểm tra.',
        'Cho nhóm vận hành biết ' + need + ' khi ' + r.action + ' với.',
        'Trong ' + module + ', làm sao kiểm tra ' + need + ' trước khi ' + r.action + '?',
      ];
      const more = [
        'Bộ phận của tôi cần ' + r.action + '. Cụ thể có ' + need + ' nào cần lưu ý?',
        'Có thể giải thích ' + need + ' để ' + r.action + ' trong ' + module + ' giúp tôi không?',
        'Về ' + module + ', tôi muốn biết ' + need + ' cho thao tác ' + r.action + '.',
        'Theo quy định, cần kiểm tra ' + need + ' gì nếu muốn ' + r.action + '?',
        'Nhờ chỉ giúp những ' + need + ' liên quan đến việc ' + r.action + '.',
      ];
      if (add(r, (next ? more : prompts)[i])) i++;
      if (i === 5) break;
    }
    if (i !== 5) throw Error('Incomplete replacement panel');
  }
  // Complement smaller catalogs with unseen document sources, never reuse a legacy reference.
  const blocked = new Set([
    ...legacy.map((r) => r.reference_source),
    ...Object.keys(read(new URL('./source-digests.json', import.meta.url))),
  ]);
  const qa = read('knowledge/vi/qa/qa-bank.json').filter(
    (r) =>
      !blocked.has(r.id) &&
      !exclude.has(r.id) &&
      (next
        ? r.answerVi.length > 24 && r.answerVi.length < 1200
        : r.answerVi.length >= 40 && r.answerVi.length < 700 && r.questionVi.length > 25),
  );
  const modules = new Set(rows.map((r) => r.module));
  for (const [module, bank] of [...Map.groupBy(qa, (r) => r.moduleNameVi)].sort(
    (a, b) => b[1].length - a[1].length,
  )) {
    if (modules.size >= 32) break;
    if (modules.has(module) || bank.length < 5) continue;
    const a = bank.map((x) => ({ source: x.id, x })).sort(sort);
    const prefixes = [
      'Chỗ tôi đang gặp việc này. ',
      'Nhờ bạn giải đáp giúp. ',
      'Một đồng nghiệp mới hỏi tôi. ',
      'Xin hướng dẫn cách hiểu tình huống sau. ',
      'Để chuẩn bị bàn giao, tôi muốn hỏi. ',
    ];
    const context = [
      'Xin chào! ',
      'Mình đang hỗ trợ một bạn mới. ',
      'Giúp mình với, ',
      'Có một điểm tôi chưa rõ. ',
      'Tôi cần giải thích cho đồng nghiệp. ',
    ];
    let n = 0;
    for (const { source, x } of a) {
      if (
        add(
          { module, source, feature: module, action: x.questionVi, anchor: x.answerVi.split(/(?<=[.!?])\s+/)[0] },
          (next ? context : prefixes)[n] + x.questionVi,
        )
      )
        n++;
      if (n === 5) break;
    }
    if (n !== 5) throw Error('Incomplete document panel');
    modules.add(module);
  }
  if (modules.size < 30) throw Error('Insufficient new groups');
  return rows;
}
