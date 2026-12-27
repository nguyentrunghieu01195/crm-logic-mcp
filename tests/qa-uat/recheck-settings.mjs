// All option IDs have now been used. Verify new questions on known controls
// separately from the unseen workflow documents.
import assert from 'node:assert/strict';
import { read } from '../universal-eval/fixtures.mjs';
import { hash } from '../quality/fixtures.mjs';
import { norm, history } from './history.mjs';
import { paired } from './unseen.mjs';
import { remainingSettings } from './remaining-settings.mjs';
import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
const samples = [
  [
    'duyet-bao-gia',
    true,
    'Tôi bật Sử dụng quy trình duyệt Báo giá cho nhóm kinh doanh dự án. Tổ trưởng lập báo giá đầu tiên trong buổi bàn giao và kiểm tra trạng thái ngay sau lúc tạo',
    /bat su dung quy trinh duyet bao gia/,
    /khong di qua buoc tu duyet.*can duoc duyet/,
  ],
  [
    'kho-gia-in-theo-quyen-xem-don',
    false,
    'Tôi tắt Giới hạn xem giá in phiếu kho theo quyền xem đơn hàng. Thủ kho có quyền in, không xem được đơn liên kết và chọn mẫu có đơn giá. Cần tách điều kiện xem đơn với điều kiện in',
    /tat gioi han xem gia in/,
    /bo dieu kien.*quyen in.*van ap dung/,
  ],
  [
    'khoa-doi-nguon-khach',
    true,
    'Tôi bật Cho phép thay đổi nguồn khách hàng. Nhân viên sửa nguồn của khách từ tờ rơi sang giới thiệu. Tôi muốn kiểm tra riêng điều kiện của công tắc, giữ nguyên quyền hiện tại',
    /bat cho phep thay doi nguon khach hang/,
    /khong chan rieng.*quyen doi du lieu/,
  ],
  [
    'truong-danh-sach-chon-nhieu',
    false,
    'Tôi tắt Cho phép chọn nhiều giá trị cho danh sách phương tiện liên hệ. Nhân viên chọn lần lượt thư giấy và gọi điện rồi rà số lựa chọn có thể giữ',
    /tat cho phep chon nhieu gia tri/,
    /chi nhan mot lua chon/,
  ],
  [
    'xac-thuc-hai-lop-thoi-diem',
    true,
    'Đã chọn chế độ bắt buộc. Tôi đặt Thời điểm bắt buộc xác thực hai lớp lúc 16:45. Thử hai phiên đăng nhập cách nhau một phút ở hai bên mốc này',
    /thoi diem bat buoc.*16 45/,
    /o gio da dat hoac sau do.*truoc moc/,
  ],
  [
    'autofly-yeu-cau-quan-ly-duyet',
    false,
    'Tôi tắt Yêu cầu quản lý phê duyệt Autofly. Bước vừa dựng chưa từng có thiết lập duyệt riêng. Tôi muốn kiểm tra cơ chế chọn chế độ và các lượt dùng còn lại',
    /tat yeu cau quan ly phe duyet autofly/,
    /che do tu dong.*luot dung va quyen/,
  ],
  [
    'ty-le-bao-hiem-doanh-nghiep',
    false,
    'Không có cấu hình Bảo hiểm doanh nghiệp trả phủ trọn tháng. Nhóm lương chạy thử riêng phần công ty nhằm đối chiếu tỷ lệ trên phần mềm',
    /khong co ban bao hiem doanh nghiep tra phu du thang|khong co cau hinh bao hiem doanh nghiep tra phu tron thang/,
    /ty le.*doanh nghiep bang 0/,
  ],
  [
    'phep-nam-trong-thu-viec',
    true,
    'Tôi bật Tính phép năm cho thời gian thử việc. Một nhân viên mới chỉ ký hợp đồng thử việc và chưa có bản chính thức. Đối chiếu lúc bộ cộng phép xét lại mốc',
    /bat tinh phep nam cho thoi gian thu viec/,
    /cho hop dong chinh thuc.*tinh lai/,
  ],
];
export function recheckSettings() {
  const previous = Object.values(JSON.parse(gunzipSync(readFileSync('reports/qa-uat-round-seven.json.gz'))))
    .flatMap((p) => p.after.rows)
    .concat(remainingSettings());
  const used = new Set([...history().questions, ...previous.map((r) => norm(r.question))]);
  const options = read('settings/options');
  return samples.flatMap(([source, on, stem, input, result]) => {
    const r = options.find((s) => s.id === source);
    const answer = on ? r.effectWhenEnabledVi : r.effectWhenDisabledVi;
    assert.match(norm(answer), result);
    assert.doesNotMatch(norm(on ? r.effectWhenDisabledVi : r.effectWhenEnabledVi), result);
    assert.match(norm(stem), input);
    const pair = paired('recheck-' + source, stem, r.moduleNameVi, {
      source,
      sourceHash: hash(answer),
      input,
      result,
    });
    for (const row of pair) {
      assert(!used.has(norm(row.question)));
      used.add(norm(row.question));
    }
    return pair;
  });
}
