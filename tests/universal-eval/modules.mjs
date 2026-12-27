// Five distinct questions for each catalog gap outside the held-out attendance module.
// These document-derived questions measure reproduction of documented behavior, not novelty.
import { fold } from '../quality/fixtures.mjs';
const ids = {
  f4a4: [1417, 4700, 4701, 8509, 8515],
  e9b4: [1173, 1174, 1351, 1368, 2267],
  e0f9: [1931, 1932, 1933, 2091, 3114],
  2546: [5558, 5559, 5561, 5562, 5563],
  f442: [656, 657, 952, 1322, 1323],
  b1c4: [5701, 5702, 5704, 5705, 5706],
  cec6: [1782, 1901, 1903, 1908, 3135],
  '275b': [392, 425, 426, 427, 429],
  '40a5': [402, 403, 404, 409, 410],
  '5b01': [378, 379, 1902, 2723, 6564],
  '76c7': [70, 71, 304, 806, 1448],
  '3de2': [443, 4493, 7010, 7011, 7014],
  7828: [511, 512, 513, 514, 515],
  f2eb: [4340, 4362, 4435, 4552, 4470],
  bf2e: [533, 4400, 4463, 4477, 4514],
  '5ccf': [540, 541, 542, 543, 544],
};
const facets = [
  [
    '9093',
    9711,
    'Trao đổi tại quỹ cha có gộp cả trao đổi từ những quỹ khác không?',
    /quy dang mo, khong gop tat ca quy/,
  ],
  [
    '9093',
    9711,
    'Muốn đọc tiếp trao đổi cũ trong chi tiết quỹ thì nhấn mục nào?',
    /hien thi them ket qua.{0,30}tai cac muc/,
  ],
  [
    '9093',
    9712,
    'Gửi trao đổi ở quỹ cần quyền và phạm vi như thế nào?',
    /quyen truy cap phan he quy va pham vi truy cap quy do/,
  ],
  [
    '9093',
    9712,
    'Khi ghi bình luận quỹ thì kiểm tra loại dữ liệu của phần mô tả ra sao?',
    /quy hop le va mo ta dang van ban/,
  ],
  [
    '9093',
    9712,
    'Sau khi gửi trao đổi thành công trên quỹ, giao diện thay đổi thế nào?',
    /them trao doi moi vao danh sach/,
  ],
  [
    'c288',
    1929,
    'Quyền nhật ký hệ thống có đủ để mở nhật ký dữ liệu nhạy cảm nhân sự không?',
    /khong tu cap quyen mo nhat ky/,
  ],
  [
    'c288',
    1929,
    'Muốn mở nhật ký truy cập dữ liệu nhạy cảm nhân sự, quyền nào được kiểm tra?',
    /quyen truy cap du lieu nhay cam nhan su rieng/,
  ],
  [
    'c288',
    1930,
    'Nhật ký nhạy cảm HRM ghi những thông tin nào về sự kiện truy cập?',
    /nguoi thuc hien.{0,50}thoi diem/,
  ],
  [
    'c288',
    1930,
    'Từ nhật ký truy cập dữ liệu nhạy cảm nhân sự có đọc lại giá trị lương được không?',
    /khong phai noi xem lai gia tri du lieu/,
  ],
  [
    'c288',
    9296,
    'Phân biệt nhật ký đọc dữ liệu nhân sự HRM với che thông tin khách hàng CRM.',
    /ho so khach hang crm.{0,145}phan he nhan su/,
    true,
  ],
  [
    '6c8f',
    4457,
    'Cần quyền gì để sửa nhóm chỉ tiêu KPI bản cũ còn hiệu lực?',
    /quyen chinh sua .chi tieu hieu suat. va nhom con hieu luc/,
  ],
  [
    '6c8f',
    4457,
    'Tại sao có quyền sửa nhóm chỉ tiêu KPI cũ nhưng ở thẻ Thư viện mẫu KPI không có nút sửa?',
    /bieu tuong sua.{0,72}khong o the thu vien mau/,
  ],
  [
    '6c8f',
    4573,
    'Xóa nhóm chỉ tiêu KPI cũ khi có quyền sửa đã đủ chưa?',
    /quyen xoa .chi tieu hieu suat. va nhom con hieu luc/,
  ],
  [
    '6c8f',
    4573,
    'Ở bước chọn mẫu, khi nào hiển thị biểu tượng xóa nhóm chỉ tiêu KPI phiên bản cũ?',
    /bieu tuong xoa.{0,72}khong o the thu vien mau/,
  ],
  [
    '6c8f',
    4573,
    'Khi xóa nhóm chỉ tiêu KPI bản cũ, bước nào phải hoàn tất trước khi thực hiện?',
    /khi xoa phai xac nhan roi moi thuc hien/,
  ],
];

export function supplement(bank, topic) {
  const result = [];
  for (const [key, list] of Object.entries(ids)) {
    for (const n of list) {
      const r = bank.get('vi-' + String(n).padStart(3, '0'));
      // Preserve polarity and calculation qualifiers. A one-word yes/no never suffices.
      const sentences = fold(r.answerVi)
        .replace(/\s+/g, ' ')
        .split(/(?<=[.!?])\s+/);
      let clause = sentences.shift();
      while (clause.length < 34 && sentences.length) clause += ' ' + sentences.shift();
      const literal = new RegExp(clause.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      result.push(topic(key, r.questionVi, n, r.questionVi, [literal], { literal: true }));
    }
  }
  for (const [key, n, q, match, compare] of facets) result.push(topic(key, q, n, q, [match], { compare }));
  return result;
}
