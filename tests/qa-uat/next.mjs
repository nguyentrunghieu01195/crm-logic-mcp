// Round two, regression only after publication. No MCP/server imports. The first group uses previously unused
// articles, the second checks new phrasing across the full module directory.
import assert from 'node:assert/strict';
import { bank } from '../universal-eval/fixtures.mjs';
import { history, norm } from './history.mjs';
import { modules, matrix, records } from './panel.mjs';
import { fresh } from './fresh.mjs';
import { independent as former } from './independent.mjs';
import { hash } from '../quality/fixtures.mjs';
const stories = [
  [
    'vi-333',
    'Hùng chỉ được thêm vào danh sách người liên quan. Anh ấy thử sửa trực tiếp tiến độ từ 30 lên 60 phần trăm trên công việc của đồng nghiệp',
    /nguoi lien quan|khong (?:la|phai).*nguoi (?:giao|nhan)/,
    /khong (?:duoc|the)|tu choi|danh cho nguoi giao hoac nhan/,
    /danh cho nguoi giao hoac nhan/,
  ],
  [
    'vi-428',
    'Tôi lập ngân sách nhưng người khác quản lý khoản này. Hãy thử cho tôi tự duyệt ngân sách còn nguyên ở trạng thái chờ',
    /nguoi (?:tao|lap)|khong.*quan ly/,
    /chi tao ngan sach khong du|khong (?:du|cho|dat)|tu choi/,
    /chi tao ngan sach khong du/,
  ],
  [
    'vi-1277',
    'Một bạn chỉ có quyền xem đơn bán. File thu tiền vừa qua kiểm tra dữ liệu, giờ bạn đó bấm chạy nhập thanh toán',
    /nguoi nhap|thieu quyen|chi co quyen xem/,
    /kiem tra.*quyen lap khoan thanh toan|khong dat.*thanh toan/,
    /kiem tra.*quyen lap khoan thanh toan/,
  ],
  [
    'vi-2525',
    'Trong tệp nhập khách hàng, ô Loại khách ghi hai giá trị, một loại đã tạo và một loại đánh sai tên. Tôi muốn thử bước kiểm tra file',
    /nhieu gia tri|hai (?:loai|gia tri)|khong ton tai/,
    /bao.*khong ton tai|khong.*hop le/,
    /bao thanh phan khong ton tai/,
  ],
  [
    'vi-4252',
    'Hợp đồng bán mới chọn phương thức chuyển khoản và chưa thu tiền. Mở chi tiết hợp đồng, người phụ trách muốn kiểm tra tên hình thức thanh toán',
    /hinh thuc thanh toan|chuyen khoan/,
    /hien thi ten hinh thuc thanh toan/,
    /hien thi ten hinh thuc thanh toan/,
  ],
  [
    'vi-4645',
    'Bên kế toán thiết lập hai dòng trùng cặp ghi nợ và ghi có trong cấu hình tự động hạch toán. Khi tra tài khoản đối ứng, cần kiểm tra danh sách trả về',
    /cap tai khoan|ghi no.*ghi co/,
    /bo ket qua trung|khong.*trung/,
    /bo ket qua trung/,
  ],
  [
    'vi-5141',
    'Mở biểu mẫu hóa đơn điện tử từ đơn bán có sẵn email, điện thoại, địa chỉ và mã số thuế. Tôi muốn so dữ liệu được điền lúc mở với đơn gốc',
    /dia chi|ma so thue|don ban/,
    /dia chi.*dien thoai.*email.*ma so thue/,
    /dia chi.*dien thoai.*email.*ma so thue/,
  ],
  [
    'vi-6068',
    'Tôi đang lọc báo cáo Thời gian mua hàng từ tháng ba tới tháng tư theo một người phụ trách. Bấm Khôi phục mặc định rồi kiểm tra lại hai ô ngày',
    /khoi phuc mac dinh|moc ngay|khoang ngay/,
    /xoa hai moc ngay|bo ca hai.*ngay/,
    /xoa hai moc ngay/,
  ],
  [
    'vi-6154',
    'Trưởng nhóm mở Thống kê ticket theo nhân viên với phòng ban và ngày tạo đã lọc. Chị bấm vào số tổng của một người để rà phạm vi danh sách con',
    /nguoi xu ly|phong ban|ngay tao/,
    /giu nguoi xu ly.*phong ban.*ngay tao/,
    /giu nguoi xu ly.*phong ban.*ngay tao/,
  ],
  [
    'vi-6921',
    'Thủ kho chuyển từ kho A sang kho B trên màn lọc phiếu nhập. Tôi cần đối chiếu các bước duyệt được nạp cho kho vừa chọn',
    /chon kho|kho (?:a|b)|phieu nhap/,
    /tai rieng theo kho.*loai phieu|theo kho.*phieu nhap/,
    /tai rieng theo kho va loai phieu/,
  ],
  [
    'vi-7331',
    'Quản lý muốn xem tên người tạo, thời gian và tiêu đề nhật ký chung của quy trình. Tôi vào Logs và mở tab Automation để kiểm tra các cột',
    /nguoi tao|tieu de|nhat ky/,
    /nguoi tao.*thoi gian.*tieu de.*noi dung/,
    /nguoi tao.*thoi gian.*tieu de.*noi dung/,
  ],
  [
    'vi-9398',
    'Bật quy trình duyệt kho và lập một phiếu nhập còn chờ cấp cuối phê duyệt. Tôi cần đối chiếu tồn thực tế trước khi người này ký',
    /bat.*duyet|cho.*duyet/,
    /chi thay doi khi.*hoan tat duyet|chua.*(?:cap nhat|thay doi).*ton/,
    /chi thay doi khi phieu hoan tat duyet/,
  ],
];
export function next() {
  const h = history();
  const previous = [...matrix(), ...fresh(), ...former()];
  const seen = new Set(previous.map((r) => r.source));
  const prior = new Set([...h.ids, ...seen]);
  const answers = new Set([...prior].map((key) => norm(bank.get(key)?.answerVi)));
  const earlier = [...new Set([...h.old, ...previous.map((r) => norm(r.stem))])].map(
    (s) => new Set(s.split(' ')),
  );
  const known = new Set([...h.questions, ...previous.flatMap((r) => [norm(r.question), norm(r.stem)])]);
  const output = [];
  function emit(pair, module, stem, item) {
    assert(!known.has(norm(stem)), stem);
    known.add(norm(stem));
    for (const role of ['QA', 'UAT']) {
      const qa = role === 'QA';
      const count = item.count ?? 2;
      const question = pair.startsWith('article')
        ? stem + (qa ? '. Viết một ca kiểm thử có kết quả mong đợi.' : '. Soạn một tình huống UAT.')
        : (qa ? 'Lập ' + count + ' ca kiểm thử cho ' : 'Thiết kế ' + count + ' kịch bản nghiệm thu cho ') +
          stem +
          '.';
      assert(!known.has(norm(question)), question);
      known.add(norm(question));
      output.push({ ...item, id: pair + '-' + role, role, count, module, question, stem, params: {} });
    }
  }
  for (const [source, stem, input, result, support] of stories) {
    const doc = bank.get(source);
    assert(doc && !prior.has(source) && !answers.has(norm(doc.answerVi)), source);
    assert.match(norm(doc.answerVi), support);
    const words = new Set(norm(stem).split(' '));
    let overlap = 0;
    for (const old of earlier) {
      let common = 0;
      for (const w of words) if (old.has(w)) common++;
      overlap = Math.max(overlap, common / (old.size + words.size - common));
    }
    assert(overlap < 0.6, source);
    emit('article-' + source, doc.moduleNameVi, stem, {
      kind: 'workflow',
      source,
      count: 1,
      input,
      result,
      overlap,
      sourceHash: hash(doc.answerVi),
    });
  }
  for (const [i, m] of modules.entries()) {
    const pool = records(m);
    const shuffled = pool
      .slice()
      .sort((a, b) => hash(a.source + a.expected + 'next').localeCompare(hash(b.source + b.expected + 'next')));
    const x =
      shuffled.find((x) => !prior.has(x.source)) ?? shuffled.find((x) => !seen.has(x.source)) ?? shuffled[0];
    let stem;
    if (x.kind === 'survey')
      stem = 'tác giả thử sửa bài trao đổi có khảo sát sau khi đồng nghiệp gửi bình chọn đầu tiên';
    if (x.kind === 'formula')
      stem = 'phòng vận hành rà cách tính tỷ lệ hoàn thành của chỉ số công việc bằng số liệu minh họa';
    if (x.kind === 'right')
      stem = [
        'phòng vận hành rà phân quyền lúc ' + x.action + ' trong ' + m.nameVi,
        'bước ' + x.action + ' trong ' + m.nameVi + ', tách riêng kiểm tra quyền của tài khoản thử',
        m.nameVi + ' với mục tiêu đối chiếu quyền của tài khoản A và B khi ' + x.action,
        'nhóm phụ trách ' + m.nameVi + ' muốn kiểm tra quyền thực hiện thao tác ' + x.action,
      ][i % 4];
    if (x.kind === 'field')
      stem = [
        'một nhân viên đang thử ' +
          x.action +
          ' tại ' +
          m.nameVi +
          ', mỗi lần chỉ thay giá trị trường “' +
          x.field +
          '”',
        m.nameVi + ', hai bản ghi thử chỉ khác dữ liệu ở ô “' + x.field + '” lúc ' + x.action,
        'tổ vận hành kiểm tra dữ liệu khi ' +
          x.action +
          ' trong ' +
          m.nameVi +
          ', tập trung vào cột “' +
          x.field +
          '”',
        'người dùng ' + m.nameVi + ' cần xác nhận ràng buộc trường “' + x.field + '” lúc ' + x.action,
      ][i % 4];
    emit('module-' + m.id.slice(5, 9), m.nameVi, stem, { ...x, usedInPreviousPanel: seen.has(x.source) });
  }
  assert.equal(output.length, 128);
  return output;
}
