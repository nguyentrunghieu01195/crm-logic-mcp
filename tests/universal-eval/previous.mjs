// Retired independent groups. These are now fixed regression inputs.
import { topic, expand } from './fixtures.mjs';

export function independent() {
  return expand(
    [
      topic(
        '7a58',
        'Giờ ra quản lý khi có đơn về sớm',
        2215,
        'Ca liền mạch không nghỉ trưa. Đã duyệt đơn về sớm, giờ ra trên bảng công quản lý so với lúc nhân viên bấm ra có gì khác?',
        [/gio (?:ra|ket thuc).{0,45}phieu/, /khong co nghia.{0,65}cham ra/, /khong co gio nghi trua/],
        { compare: true, related: /phieu ve som/ },
      ),
      topic(
        '7a58',
        'Khôi phục ca và danh sách nhân viên',
        2227,
        'Tổ cũ có sáu người. Xóa ca làm rồi khôi phục, có phải phân lại từng người vào ca hay danh sách tự về như cũ?',
        [/khong tu gan lai/, /doi tuong ap dung/, /bat\/tat/],
        { reject: /khoi phuc se tu gan lai/ },
      ),
      topic(
        '7a58',
        'Biên tháng chốt công',
        4848,
        'Hôm nay là 18 tháng 7. Chọn tháng 7 năm nay để chốt công có thỏa điều kiện thời gian của CRM không?',
        [/thang chot cong.{0,28}(?:nho hon|truoc) thang hien tai/],
        { reject: /thang 7 (?:duoc chap nhan|hop le|thoa dieu kien)/ },
      ),
      topic(
        '7a58',
        'Đổi chế độ phân công theo ca khi duyệt',
        6113,
        'Tôi đã phân ca và ghi công riêng theo ngày ở kết quả duyệt. Chuyển qua Áp dụng cho tất cả thì còn giữ số công và ca đã nhập chứ?',
        [/so cong.{0,18}(?:ve|bang) 0/, /ca chua chon/, /doi che do|dung lai danh sach/],
      ),
      topic(
        '7a58',
        'Chốt công và dữ liệu lương đã sửa',
        9412,
        'Kỳ công vừa chuyển sang đã chốt. Phần ngày công đã điều chỉnh tay ở bảng lương chốt hoàn tất có bị thay tự động không?',
        [/khong tu dong ghi de/, /tinh lai dong luong/, /giu gia tri nhap tay/],
        { related: /bang luong|dong luong/ },
      ),
      topic(
        'bb02',
        'Chênh lệch hai nhóm trên báo cáo bảo hiểm',
        6372,
        'Báo cáo bảo hiểm nhân sự mẫu mới có 8 người giữ nguyên, hai người báo tăng và một thay đổi lương. So sánh hai ô Tham gia tháng này và Đang làm việc.',
        [/tham gia thang nay.{0,42}bao tang/, /dang lam viec.{0,75}khong cong bao tang/, /11 va 9|11.{0,36}9/],
        { compare: true, related: /thay doi luong/ },
      ),
      topic(
        'bb02',
        'Quay lại làm nhưng chỉ có thử việc',
        9164,
        'Cuối kỳ trước còn nghỉ, kỳ này quay lại với hợp đồng thử việc duy nhất. Báo cáo bảo hiểm mẫu mới xếp tự động vào Báo tăng do đi làm lại không?',
        [/hop dong chinh thuc/, /khong tu vao nhom bao tang/, /khong sinh canh bao/],
        { related: /hop dong chinh thuc/ },
      ),
      topic(
        '781b',
        'Liên kết chứng từ của lượt tuyến',
        2244,
        'Cùng điểm bán, hai lần ghé khác nhau. So sánh danh sách đơn và báo giá liên quan trên lượt đi tuyến sau với danh sách trong hồ sơ khách.',
        [/gan voi chinh luot di tuyen|dung luot/, /cung khach khong du/, /ho so.{0,40}toan bo chung tu/],
        { compare: true, related: /don hang.{0,35}bao gia/ },
      ),
    ],
    'holdout',
  );
}
