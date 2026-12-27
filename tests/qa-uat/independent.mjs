// Round one independent panel, now held fixed for regression testing.
import { fresh } from './fresh.mjs';
import { matrix } from './panel.mjs';
import { history, norm } from './history.mjs';
import { bank } from '../universal-eval/fixtures.mjs';
import assert from 'node:assert/strict';
const topics = [
  [
    'vi-009',
    'Tôi chuyển một việc con đang làm dở từ nhánh A qua nhánh B. Cần kiểm tra lại tiến độ ở cả hai việc cha',
    /viec con|nhanh cu/,
    /tinh lai tien do.*nhanh cu va nhanh moi/,
  ],
  [
    'vi-652',
    'Bộ phận tiếp thị dời lịch gửi đợt tin nhắn điện thoại từ sáng sang chiều. Muốn chắc tùy chọn giữ dấu tiếng Việt vẫn như cũ',
    /gio gui|thoi diem gui/,
    /khong dong nghia doi cach dung dau|giu nguyen.*dau/,
  ],
  [
    'vi-907',
    'Ticket có người tiếp nhận khác người đang xử lý và vừa quá giờ phản hồi. Hãy kiểm tra ai nhận cảnh báo đầu tiên',
    /qua thoi gian phan hoi/,
    /uu tien bao nguoi dang xu ly/,
  ],
  [
    'vi-2193',
    'Khách lỡ đóng cửa sổ chuyển khoản khi đơn vẫn chờ trả tiền và thông tin thanh toán còn hiệu lực, giờ vào tra cứu đơn cũ',
    /chuyen khoan.*cho/,
    /hien thi lai phan thanh toan/,
  ],
  [
    'vi-6348',
    'Nhân sự bấm gửi lại phiếu lương mang trạng thái Đã gửi. Tôi muốn kiểm tra có phát sinh xác nhận thay nhân viên hay không',
    /gui lai/,
    /khong tu chuyen sang nhan vien da chot|khong xac nhan thay/,
  ],
  [
    'vi-8494',
    'Thử lập hóa đơn thay thế qua BKAV với chứng từ thiếu cả mẫu, ký hiệu lẫn số hóa đơn gốc',
    /ca ba deu thieu|thieu ca/,
    /khong tim thay hoa don ban dau/,
  ],
  [
    'vi-4452',
    'Đội chăm sóc đang rà quyền cho người mới. Cần thử hai tài khoản khi sửa mối quan hệ khách hàng',
    'Truy cập cài đặt CRM',
  ],
  [
    'vi-4467',
    'Trước buổi hướng dẫn cho nhân viên cửa hàng, tôi muốn đối chiếu quyền khi sửa sản phẩm bằng hai tài khoản khác nhau',
    'Chỉnh sửa (CRM sản phẩm)',
  ],
  [
    'vi-4516',
    'Thu ngân mới được giao thu tiền. Hãy thử riêng bước kiểm tra quyền lúc tạo phiếu thu với hai tài khoản cùng phạm vi',
    'Thêm mới (Phiếu thu)',
  ],
];
export function independent() {
  const h = history(),
    prior = [...matrix(), ...fresh()];
  const known = new Set([...h.ids, ...prior.map((r) => r.source)]);
  const earlier = [...h.old, ...prior.map((r) => norm(r.stem))].map((s) => new Set(s.split(' ')));
  const output = [];
  for (const [source, stem, input, outcome] of topics) {
    const doc = bank.get(source);
    assert(doc && !known.has(source) && !h.answers.has(doc.answerVi) && !h.questions.has(norm(stem)), source);
    const a = new Set(norm(stem).split(' '));
    let overlap = 0;
    for (const b of earlier) {
      let n = 0;
      for (const k of a) if (b.has(k)) n++;
      overlap = Math.max(overlap, n / (a.size + b.size - n));
    }
    assert(overlap < 0.6, source);
    const right = typeof input === 'string',
      count = right ? 2 : 1;
    if (right) assert(doc.answerVi.includes(input));
    else {
      assert.match(norm(doc.answerVi), input);
      assert.match(norm(doc.answerVi), outcome);
    }
    for (const role of ['QA', 'UAT']) {
      const question =
        stem +
        '. ' +
        (role === 'QA' ? 'Thiết kế ' + count + ' kịch bản kiểm thử.' : 'Lập ' + count + ' ca nghiệm thu.');
      assert(!h.questions.has(norm(question)));
      output.push({
        id: 'blind-' + source + '-' + role,
        module: doc.moduleNameVi,
        source,
        question,
        stem,
        overlap,
        role,
        count,
        params: {},
        ...(right ? { kind: 'right', expected: input } : { kind: 'workflow', input, result: outcome }),
      });
    }
  }
  return output;
}
