// Authored after freezing the production build. No production imports or
// generated responses. Sources, conditions and results come from the KB.
import assert from 'node:assert/strict';
import { hash } from '../quality/fixtures.mjs';
import { history, norm } from './history.mjs';
import { bank } from '../universal-eval/fixtures.mjs';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const cases = [
  [
    'vi-085',
    'Tôi giao chỉ tiêu KPI cho hai người cùng mục tiêu nhưng trọng số khác nhau. Khi rà kết quả tổng hợp cần đối chiếu ý nghĩa của cột trọng số',
    /trong so/,
    /trong so.*dong gop/,
  ],
  [
    'vi-4311',
    'Nhóm khách hàng có tên đã nhập là Hội viên tháng tư. Tôi mở phần chi tiết nhóm để kiểm tra tên đã khai báo',
    /ten nhom|hoi vien/,
    /ten nhom khach hang.*chi tiet|hien thi.*ten nhom/,
  ],
  [
    'vi-4871',
    'Nhân viên thêm sản phẩm và thử nhập chiết khấu phần trăm bằng âm hai. Tôi chỉ kiểm tra ràng buộc giá trị của mục này',
    /am hai|am 2|chiet khau.*2/,
    /toi thieu 0|khong.*am|khong dat.*chiet khau/,
  ],
  [
    'vi-5134',
    'Kế toán tạo mới cấu hình ghép dòng Ecount, mở danh sách nguồn để tìm đơn giá chưa thuế sau giảm. Chưa từng lưu bảng ghép cũ',
    /nguon.*sau giam|ghep.*moi|sau giam/,
    /khong nam trong danh sach.*chon moi|khong.*chon moi.*sau giam/,
  ],
  [
    'vi-5648',
    'Nhóm tiếp thị có quyền và đã bật tính năng. Tôi muốn chèn Autofly vào một quy trình Marketing Automation rồi rà phần thiết kế trước khi vận hành',
    /autofly|marketing automation/,
    /buoc autofly.*cau hinh dau vao/,
  ],
  [
    'vi-6357',
    'Tháng này chưa khai báo công chuẩn nên tổng công chuẩn của tháng bằng 0. Tôi chạy tự tính phụ cấp ăn trưa và muốn rà bước tính tỷ lệ',
    /cong chuan.*(?:0|khong)/,
    /khong.*phep chia|bo qua.*chia/,
  ],
  [
    'vi-8373',
    'KiotViet vừa tiếp nhận hóa đơn trước khi tôi tắt nhận thông báo. Tôi muốn kiểm tra riêng trạng thái cấu hình sau khi tắt và đối soát chứng từ đã tiếp nhận',
    /tat.*thong bao|da tiep nhan/,
    /trang thai cau hinh.*chua thay.*xoa|chua.*ket luan.*huy/,
    /tat.*tu dong huy tat ca/,
  ],
  [
    'vi-9384',
    'Một đề nghị chi đang xử lý duyệt. Người lập mở lại phiếu và cố sửa trực tiếp diễn giải mà chưa thu hồi',
    /dang.*duyet/,
    /chan sua truc tiep|khong.*sua truc tiep/,
  ],
  [
    'vi-9455',
    'Nhân sự đã chốt hoàn tất dòng bảng lương, sau đó muốn thay thông số mức miễn thuế ăn trưa đã lưu. Cần rà trạng thái thông số chốt',
    /chot hoan tat|hoan tat chot/,
    /khoa.*thong so chot/,
  ],
];
export function paired(id, stem, module, item) {
  return ['QA', 'UAT'].map((role) => ({
    ...item,
    id: id + '-' + role,
    role,
    stem,
    module,
    kind: 'workflow',
    count: 1,
    params: {},
    question:
      stem + (role === 'QA' ? '. Viết một ca kiểm thử có kết quả mong đợi.' : '. Soạn một tình huống UAT.'),
  }));
}
export function isolation(archive = 'reports/qa-uat-round-three.json.gz', extra = []) {
  const h = history(),
    prior = Object.values(JSON.parse(gunzipSync(readFileSync(archive))))
      .flatMap((d) => d.after.rows)
      .concat(extra);
  const ids = new Set([...h.ids, ...prior.map((r) => r.source)]);
  const used = new Set([...ids].map((id) => norm(bank.get(id)?.answerVi)));
  for (const r of extra) if (r.doc) used.add(norm(r.doc.answerVi));
  const known = new Set([...h.questions, ...prior.map((r) => norm(r.question))]);
  const old = [...new Set([...h.old, ...prior.map((r) => norm(r.question))])].map((s) => new Set(s.split(' ')));
  return (stem, doc) => {
    assert(!ids.has(doc.id) && !used.has(norm(doc.answerVi)), doc.id);
    assert(!known.has(norm(stem)), stem);
    const words = new Set(norm(stem).split(' '));
    let max = 0;
    for (const other of old) {
      let both = 0;
      for (const w of words) if (other.has(w)) both++;
      max = Math.max(max, both / (other.size + words.size - both));
    }
    assert(max < 0.6, stem);
    known.add(norm(stem));
    ids.add(doc.id);
    used.add(norm(doc.answerVi));
    return { source: doc.id, sourceHash: hash(doc.answerVi), overlap: max };
  };
}
export function unseen() {
  const check = isolation();
  return cases.flatMap(([source, stem, input, result, reject]) => {
    const doc = bank.get(source);
    assert(doc, source);
    assert.match(norm(doc.answerVi), result);
    return paired('unseen-' + source, stem, doc.moduleNameVi, { ...check(stem, doc), input, result, reject });
  });
}
