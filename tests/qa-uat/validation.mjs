// Frozen after round three. The independent tasks use source documents and
// answer text absent from earlier tests. Module probes are reported separately.
import assert from 'node:assert/strict';
import { bank } from '../universal-eval/fixtures.mjs';
import { history, norm } from './history.mjs';
import { hash } from '../quality/fixtures.mjs';
import { modules, records, matrix } from './panel.mjs';
import { fresh } from './fresh.mjs';
import { independent } from './independent.mjs';
import { next } from './next.mjs';
const tasks = [
  [
    'vi-7321',
    'Ở thư viện mẫu Automation tôi đã gõ từ khóa và đang xem riêng một danh mục. Tôi chuyển sang Tất cả nhưng không xóa nội dung đã gõ',
    /tu khoa.*danh muc|danh muc.*tu khoa/,
    /tai lai ket qua theo tu khoa|giu.*tu khoa|van.*tu khoa/,
    /tai lai ket qua theo tu khoa/,
  ],
  [
    'vi-6649',
    'Chị An phụ trách khách, anh Quân là người liên quan. Tôi dùng cập nhật hàng loạt gỡ Quân và muốn kiểm tra danh sách nhận thông báo nội bộ của lần gỡ này',
    /nguoi lien quan|nguoi bi go|go.*hang loat/,
    /nguoi phu trach.*khong.*nguoi bi go/,
    /nguoi phu trach.*khong.*nguoi bi go/,
  ],
  [
    'vi-2087',
    'Thủ quỹ nhận một yêu cầu chi phí mới ở bước chờ duyệt và bấm Xuất quỹ ngay. Cần kiểm tra điều kiện trạng thái ở bước này',
    /cho duyet/,
    /cho duyet chua toi|khong (?:dat|the|cho)|bi chan/,
    /cho duyet chua toi/,
  ],
  [
    'vi-7658',
    'Từ màn cấu hình ngành nghề tôi tải file mẫu nhập danh mục về máy. Tôi muốn kiểm tra hàng tiêu đề trước khi giao file cho nhân viên điền',
    /nganh nghe|mau nhap|danh muc/,
    /ten nganh.*ma nganh|ma nganh.*ten nganh/,
    /ten nganh va ma nganh/,
  ],
  [
    'vi-7628',
    'Đơn đã liên kết đúng hóa đơn cũ trên WinInvoice. Kế toán chạy thay thế và cần kiểm tra thông tin tham chiếu đi cùng chứng từ mới',
    /wininvoice|hoa don cu/,
    /ma.*ky hieu.*loai hoa don cu/,
    /ma.*ky hieu.*loai hoa don cu/,
  ],
  [
    'vi-1708',
    'Trên đường Dòng tiền thu chi, đầu kỳ còn chênh lệch mười triệu. Tháng này chỉ thu ba triệu và chi hai triệu. Kế toán cần đối chiếu điểm cuối tháng',
    /10 trieu|10000000|muoi trieu/,
    /11 trieu|11000000|muoi mot trieu/,
    /11 trieu/,
  ],
  [
    'vi-230',
    'Hồ sơ hợp đồng VNPT có đầy đủ tên, số điện thoại và email của người ký nhưng bản in chỉ đặt một vị trí ký. Tôi bấm tạo',
    /mot vi tri ky|1 vi tri ky/,
    /it nhat hai vi tri ky|(?:thieu|khong du).*vi tri ky/,
    /it nhat hai vi tri ky/,
  ],
  [
    'vi-4730',
    'Quản trị viên chưa đặt yêu cầu quản lý phê duyệt Autofly, bước mới cũng chưa từng có cấu hình duyệt. Cần xác định chế độ được chọn khi chạy',
    /khong con cau hinh|chua.*cau hinh/,
    /che do tu dong/,
    /che do tu dong/,
  ],
  [
    'vi-1475',
    'Một ticket đang xử lý còn hiệu lực vừa tạo trong tháng. Khi xem KPI Tổng số ticket của tháng tôi để trống phần lọc trạng thái',
    /dang xu ly|khong.*loc trang thai/,
    /khong tu gioi han.*da dong|van.*tinh|duoc dem/,
    /khong tu gioi han.*da dong/,
  ],
  [
    'vi-6736',
    'Tôi nhận một công việc được lập tuần trước, trạng thái Mới và ngày bắt đầu là hôm nay. Muốn kiểm tra xem nó có thuộc diện xét nhắc theo ngày hay không',
    /bat dau.*hom nay/,
    /co the nam trong tap nhac|thuoc dien.*nhac|xet cong viec.*hom nay/,
    /co the nam trong tap nhac/,
  ],
  [
    'vi-5703',
    'Tôi đã nhập ba thông tin bắt buộc cho KiotViet Salon và bấm Kết nối. Cần xác định dấu hiệu trên màn hình để nghiệm thu kết nối lần đầu',
    /kiotviet|ket noi/,
    /tai lai.*da ket noi|da ket noi.*tai lai/,
    /tai lai.*da ket noi/,
  ],
  [
    'vi-1910',
    'Trong Trung tâm thông báo tôi kéo một tab xuống cuối rồi ẩn đi. Muốn đối chiếu thiết lập nhận tin trước và sau thao tác bố trí tab',
    /an tab|cau hinh tab|bo cuc/,
    /luu theo loai hanh dong.*kenh rieng|khong.*(?:huy|doi).*nhan thong bao/,
    /luu theo loai hanh dong.*kenh rieng/,
  ],
];
export function validation() {
  const h = history(),
    previous = [...matrix(), ...fresh(), ...independent(), ...next()];
  const ids = new Set([...h.ids, ...previous.map((r) => r.source)]);
  const answers = new Set([...ids].map((k) => norm(bank.get(k)?.answerVi)));
  const old = [...new Set([...h.old, ...previous.map((r) => norm(r.stem))])].map((s) => new Set(s.split(' ')));
  const known = new Set([...h.questions, ...previous.flatMap((r) => [norm(r.stem), norm(r.question)])]);
  const output = [];
  function add(key, stem, module, item) {
    assert(!known.has(norm(stem)), stem);
    known.add(norm(stem));
    for (const role of ['QA', 'UAT']) {
      const count = item.count ?? 2,
        qa = role === 'QA';
      const question =
        item.kind === 'workflow'
          ? stem +
            (qa ? '. Hãy soạn một ca kiểm thử kèm kết quả mong đợi.' : '. Hãy lập một kịch bản nghiệm thu UAT.')
          : (qa ? 'Viết ' + count + ' ca kiểm thử cho ' : 'Lập ' + count + ' tình huống UAT cho ') + stem + '.';
      assert(!known.has(norm(question)));
      known.add(norm(question));
      output.push({ ...item, id: key + '-' + role, role, question, stem, module, count, params: {} });
    }
  }
  for (const [source, stem, input, result, support] of tasks) {
    const doc = bank.get(source);
    assert(doc && !ids.has(source) && !answers.has(norm(doc.answerVi)), source);
    assert.match(norm(doc.answerVi), support);
    ids.add(source);
    answers.add(norm(doc.answerVi));
    const words = new Set(norm(stem).split(' '));
    let overlap = 0;
    for (const s of old) {
      let joint = 0;
      for (const w of words) if (s.has(w)) joint++;
      overlap = Math.max(overlap, joint / (s.size + words.size - joint));
    }
    assert(overlap < 0.6, source);
    add('scenario-' + source, stem, doc.moduleNameVi, {
      kind: 'workflow',
      count: 1,
      source,
      input,
      result,
      overlap,
      sourceHash: hash(doc.answerVi),
    });
  }
  for (const [i, m] of modules.entries()) {
    const pool = records(m).sort((a, b) =>
      hash('confirm|' + a.source + a.expected).localeCompare(hash('confirm|' + b.source + b.expected)),
    );
    const x = pool.find((x) => !ids.has(x.source)) ?? pool[0];
    let stem;
    if (x.kind === 'field')
      stem = [
        'chuyên viên đang kiểm tra trường “' + x.field + '” trong ' + m.nameVi + ' khi ' + x.action,
        'thao tác ' + x.action + ' ở ' + m.nameVi + ' với hai bộ dữ liệu khác nhau ở cột “' + x.field + '”',
        'người dùng đang đối chiếu dữ liệu trong ' +
          m.nameVi +
          ' lúc ' +
          x.action +
          ', xét riêng ô “' +
          x.field +
          '”',
      ][i % 3];
    if (x.kind === 'right')
      stem = [
        'tài khoản thử trong ' + m.nameVi + ' cần kiểm tra quyền lúc ' + x.action,
        'việc ' + x.action + ' ở ' + m.nameVi + ', đối chiếu điều kiện về quyền giữa hai người dùng',
        'nhân sự mới cần rà phân quyền trong ' + m.nameVi + ' cho thao tác ' + x.action,
      ][i % 3];
    if (x.kind === 'survey')
      stem = 'một bài trao đổi kèm khảo sát đã có hai người bình chọn, chủ bài bấm sửa nội dung bài đăng';
    if (x.kind === 'formula')
      stem = 'nhân viên đang rà phép tính tỷ lệ hoàn thành của chỉ số công việc với hai bộ số liệu';
    add('probe-' + m.id.slice(5, 9), stem, m.nameVi, { ...x, reusedSource: ids.has(x.source) });
  }
  assert.equal(output.length, 128);
  return output;
}
