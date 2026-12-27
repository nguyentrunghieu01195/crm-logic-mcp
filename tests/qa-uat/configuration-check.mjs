// Remaining settings sampled after the last change. New requests and IDs,
// though an older FAQ can discuss the same business rule.
import { settingValidation } from './setting-validation.mjs';
const choices = [
  [
    'su-dung-quy-trinh-duyet-quy',
    true,
    'Quỹ công đoàn đã thiết kế hai bước xử lý. Sau khi bật Sử dụng quy trình duyệt Quỹ, kế toán lập một phiếu thu mới. Kiểm tra liệu phiếu có đi theo đường chuyển trạng thái của quỹ không dùng quy trình nữa không',
    /luu cac buoc.*phieu thu moi khong di theo nhanh tu chuyen/,
  ],
  [
    'kho-gia-in-theo-quyen-xem-don',
    false,
    'Tôi tắt Giới hạn xem giá in phiếu kho theo quyền xem đơn hàng. Người trực kho chưa xem được đơn nguồn nhưng có quyền in. Họ thử in bản kèm giá để rà các ràng buộc còn lại',
    /bo dieu kien.*xem duoc don.*quyen in.*van ap dung/,
  ],
  [
    'tich-diem-bo-phan-tra-bang-diem',
    false,
    'Tôi tắt Chỉ tích điểm cho số tiền thanh toán thực tế. Một khách vừa trả một phần bằng điểm. Tính thử tỷ lệ thưởng cho đơn và rà điều kiện để khách được thưởng',
    /khong giam ty le.*tra bang diem.*du dieu kien/,
  ],
  [
    'khoa-doi-nguon-khach',
    true,
    'Tôi bật Cho phép thay đổi nguồn khách hàng. Người lập chưa được phân quyền sửa đầy đủ, họ thử đổi nguồn trong hồ sơ. Rà riêng vai trò của công tắc này',
    /khong chan rieng.*quyen doi du lieu.*van ap dung/,
  ],
  [
    'truong-danh-sach-chon-nhieu',
    true,
    'Tôi bật Cho phép chọn nhiều giá trị cho ô sở trường. Người nhập chọn đồng thời hai mục rồi bỏ hết lựa chọn. Mở lại hồ sơ ở cả hai lần lưu để kiểm tra',
    /luu nhieu lua chon.*danh sach rong/,
  ],
  [
    'di-tuyen-kiem-tra-vi-tri',
    false,
    'Điểm ghé ở bên ngoài bán kính. Tôi tắt Kiểm tra vị trí đi tuyến nghiêm ngặt và thử ghi nhận từ điểm đó. Rà riêng điều kiện khoảng cách và những yêu cầu khác',
    /bo phep kiem tra khoang cach.*khong dong nghia.*yeu cau khac/,
  ],
  [
    'xac-thuc-hai-lop-dang-xuat-ngay',
    true,
    'Tôi bật Buộc đăng nhập lại khi áp dụng xác thực hai lớp trong lúc nhóm tư vấn còn phiên làm việc. Lưu thay đổi rồi rà mốc yêu cầu đăng nhập lại',
    /khi luu.*ghi moc buoc dang xuat/,
  ],
  [
    'hop-dong-dung-quy-trinh',
    false,
    'Sau khi tắt Sử dụng quy trình duyệt hợp đồng, tôi tạo hợp đồng mua vật tư. Cần phân biệt việc không gắn bước mới với việc chứng từ đã được duyệt',
    /khong gan cac buoc moi.*khong ket luan.*duyet tu dong/,
  ],
  [
    'so-ngay-phep-hang-thang',
    false,
    'Tôi đặt Số ngày phép hàng tháng bằng 0 rồi lưu cho kỳ tới. Một nhân viên đủ điều kiện cả tháng. Khi chạy cộng phép cần phân biệt mức đã lưu với trường chưa khai báo',
    /mac dinh 1 ngay.*luu 0.*khong sinh ngay phep/,
    /so ngay phep.*0/,
  ],
  [
    'so-phut-di-muon-cho-phep',
    false,
    'Tôi đặt Cho phép đi muộn là 0. Bản ghi quẹt thẻ nằm ngay sau giờ vào ca. Chạy thống kê và rà cách giải quyết phần giây cuối phút',
    /dat 0.*khong cong phut.*lam tron.*van duoc ap dung/,
    /di muon.*0/,
  ],
  [
    'chi-tieu-kpi-theo-thang-chon',
    true,
    'Trưởng nhóm bật Dùng một mức chỉ tiêu KPI cho mọi tháng. Cùng chức danh có một phiếu khác chỉ giao tháng chín. Kích hoạt phiếu năm để rà những tháng được kiểm tra trùng',
    /cung muc muc tieu.*trung ky.*12 thang/,
  ],
  [
    'khung-gio-tu-tiep-nhan-ho-tro',
    false,
    'Bộ phận trực không còn giới hạn ca đêm. Tôi tắt Giới hạn khung giờ tự động tiếp nhận, giữ tính năng tự nhận. Tạo yêu cầu ngoài giờ cũ rồi kiểm tra trường hợp quy tắc còn chạy',
    /co the chay ca ngay.*tu tiep nhan van bat.*khong chay/,
  ],
];
export function configurationCheck() {
  return settingValidation(choices);
}
