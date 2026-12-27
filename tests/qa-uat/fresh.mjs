// This panel is now regression data. The transfer set used new wording across
// all modules. The editorial set additionally excluded prior QA sources.
import { bank } from '../universal-eval/fixtures.mjs';
import { history, norm } from './history.mjs';
import { matrix, records, modules } from './panel.mjs';
import assert from 'node:assert/strict';
const editorial = [
  [
    'vi-023',
    'Hợp đồng có một đợt đã thu đủ tiền. Nhân viên thử bỏ kỳ thanh toán này ngay trên danh sách',
    /ky.*thanh toan|da tra tien/,
    /khong cho xoa|chan xoa|khong xoa duoc/,
  ],
  [
    'vi-833',
    'Kế toán đính kèm một đơn mua đã hủy vào yêu cầu chi phí, nhà cung cấp trên cả hai nơi trùng nhau',
    /don mua.*huy|don da huy/,
    /chan don da huy|khong cho.*lien ket/,
  ],
  [
    'vi-6444',
    'Hợp đồng có ba cấp xét duyệt. Cấp hai vừa từ chối, cần kiểm tra việc chuyển lượt lên cấp ba',
    /tu choi/,
    /khong chon buoc duyet tiep theo|khong chuyen.*tiep/,
  ],
  [
    'vi-5813',
    'Tôi để trống tỉnh trong hồ sơ khách rồi xem doanh thu của mã hàng trên biểu đồ theo địa bàn',
    /tinh.*trong/,
    /nhom khong xac dinh/,
  ],
  [
    'vi-7179',
    'Trong Kanban hỗ trợ, tôi thả ticket về chính cột cũ nhưng cao hơn hai dòng',
    /cung.*trang thai|cung.*cot/,
    /dung thao tac|khong cap nhat/,
  ],
  [
    'vi-8913',
    'Quản trị viên vừa thêm đồng nghiệp vào nhóm xem mối quan hệ khách hàng, đóng cửa sổ mà quên bấm Cập nhật',
    /dong.*(?:bieu mau|cua so)|chua luu/,
    /bo thay doi chua luu|khong luu/,
  ],
  [
    'vi-4415',
    'Đội marketing sắp bàn giao chiến dịch, tôi cần so quyền của hai tài khoản khi mở trang đích',
    'Truy cập (trang đích)',
  ],
  [
    'vi-4585',
    'Bên quản trị danh mục muốn kiểm tra quyền xóa thuộc tính biến thể bằng một cặp tài khoản thử',
    'Xóa (CRM sản phẩm)',
  ],
  [
    'vi-4406',
    'Để rà lại danh sách địa chỉ, tôi cần đối chiếu quyền khi mở quốc gia bằng hai người dùng thử',
    'Truy cập (Quản lý quyền)',
  ],
  [
    'vi-6173',
    'Trong kho Tài liệu có cả tệp lẫn thư mục, nhân viên đánh dấu đồng thời hai khoảng dung lượng',
    /hai khoang|dung luong/,
    /it nhat mot trong hai khoang|khong tra.*thu muc/,
  ],
];
const set = (s) => new Set(norm(s).split(' '));
export function fresh() {
  const h = history(),
    dev = matrix(),
    seen = new Set(dev.map((r) => r.source));
  const result = [];
  const questions = new Set([...h.questions, ...dev.flatMap((r) => [norm(r.question), norm(r.stem)])]);
  function pair(panel, code, module, item, stem, count) {
    assert(!questions.has(norm(stem)), stem);
    for (const role of ['QA', 'UAT']) {
      const qa = role === 'QA';
      const question =
        panel === 'editorial'
          ? stem +
            '. ' +
            (qa
              ? 'Viết ' + count + ' ca kiểm thử, kèm dữ liệu và kết quả mong đợi.'
              : 'Soạn ' + count + ' ca UAT để người dùng tự đối chiếu khi nghiệm thu.')
          : (qa
              ? 'Thiết kế ' + count + ' kịch bản kiểm thử cho '
              : 'Viết giúp tôi ' + count + ' tình huống UAT về ') +
            stem +
            '.';
      assert(!questions.has(norm(question)), question);
      questions.add(norm(question));
      result.push({
        ...item,
        id: panel + '-' + code + '-' + role,
        panel,
        module,
        role,
        question,
        stem,
        count,
        params: {},
        reused: seen.has(item.source),
      });
    }
  }
  for (const [i, m] of modules.entries()) {
    const pool = records(m);
    const x = pool.find((r) => !seen.has(r.source)) ?? pool.at(-1);
    let stem;
    if (x.kind === 'survey')
      stem = 'bài có khảo sát vừa nhận lượt bình chọn đầu tiên, tác giả bấm sửa nội dung bài trao đổi';
    if (x.kind === 'formula')
      stem =
        'nhóm vận hành tự đối chiếu công thức tỷ lệ hoàn thành của chỉ số công việc bằng hai bộ số khác nhau';
    if (x.kind === 'right')
      stem = [
        'hai tài khoản cùng phạm vi dữ liệu, kiểm tra quyền khi ' + x.action + ' ở ' + m.nameVi,
        'nhân viên thử ' + x.action + ' tại ' + m.nameVi + ', cần đối chiếu riêng bước phân quyền',
        'bước kiểm soát quyền trong ' + m.nameVi + ' lúc người dùng muốn ' + x.action,
      ][i % 3];
    if (x.kind === 'field')
      stem = [
        'nhân viên nhập trường “' +
          x.field +
          '” lúc ' +
          x.action +
          ' trong ' +
          m.nameVi +
          ', các mục khác đều hợp lệ',
        m.nameVi + ', chỉ thay dữ liệu ở cột “' + x.field + '” lúc ' + x.action,
        'nhóm vận hành thử ' + x.action + ' tại ' + m.nameVi + ', cần xét riêng trường “' + x.field + '”',
      ][i % 3];
    pair('transfer', m.id.slice(5, 9), m.nameVi, x, stem, x.count ?? 2);
  }
  const old = [...h.old, ...dev.map((r) => r.stem)].map(set);
  for (const [source, stem, input, resultRe] of editorial) {
    const row = bank.get(source);
    assert(row && !seen.has(source) && !h.ids.has(source) && !h.answers.has(row.answerVi), source);
    const a = set(stem);
    let maxOverlap = 0;
    for (const b of old) {
      let common = 0;
      for (const word of a) if (b.has(word)) common++;
      maxOverlap = Math.max(maxOverlap, common / (a.size + b.size - common));
    }
    assert(maxOverlap < 0.6, source);
    const right = typeof input === 'string';
    if (right) assert(row.answerVi.includes(input));
    else {
      assert.match(norm(row.answerVi), resultRe);
      assert.match(norm(row.answerVi), input);
    }
    const spec = right ? { kind: 'right', expected: input } : { kind: 'workflow', input, result: resultRe };
    pair('editorial', source, row.moduleNameVi, { source, ...spec, maxOverlap }, stem, right ? 2 : 1);
  }
  assert.equal(result.length, 124);
  return result;
}
