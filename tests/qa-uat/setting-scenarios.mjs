// Fresh configuration requests, authored after freezing round seven. Other
// documents in the FAQ bank may have described the same effects.
import { settingValidation } from './setting-validation.mjs';
const samples = [
  [
    'cau-hinh-tai-khoan-doi-ung',
    true,
    'Kế toán bật Cấu hình tự động hạch toán. Hai quy tắc cùng trả về một tài khoản ghi có cho cùng mã ghi nợ. Tôi mở danh sách đối ứng để rà trường hợp lặp',
    /cap tai khoan.*doi ung.*bo ket qua trung/,
  ],
  [
    'duyet-don-hang',
    true,
    'Tôi bật Sử dụng quy trình duyệt Đơn hàng và lưu. Hai nhân viên lần lượt tạo đơn mua và đơn bán thông thường. Rà bước đầu tiên, loại riêng bán lẻ khỏi lần thử',
    /don hang mua.*don hang ban thong thuong.*cho duyet.*ban le.*rieng/,
  ],
  [
    'duyet-kho',
    false,
    'Tôi tắt Sử dụng quy trình duyệt Kho, tạo phiếu nhập bằng tay rồi kiểm tra bước duyệt lúc tạo. Nhóm kho cũng cần phân biệt với quyền xuất âm',
    /nhap kho.*tu duyet.*khong phai quyen xuat am/,
  ],
  [
    'diem-thuong-so-ngay-het-han',
    true,
    'Cơ chế hết hạn đang hoạt động. Tôi đặt Số ngày hết hạn điểm thưởng là 45. Tạo một lượt sát mốc đầu ngày và đọc cách xét các lượt chưa xử lý',
    /lui so ngay.*moc dau ngay.*truoc moc.*chua xu ly/,
    /het han diem thuong.*45/,
  ],
  [
    'truong-chinh-do-rong-cot',
    true,
    'Tôi đặt Độ rộng hiển thị của cột bằng 3 cho một trường mô tả. Mở danh sách khách để kiểm tra đơn vị tính và giới hạn độ dài dữ liệu',
    /nhan.*100 diem anh.*khong doi kieu.*do dai/,
    /do rong.*3/,
  ],
  [
    'thuoc-tinh-chi-tiet-don-hang',
    false,
    'Tôi để trống Cài đặt thuộc tính chi tiết đơn hàng, lưu và lập đơn bán mới. Khi rà các cột mặc định cần phân biệt với thuộc tính bổ sung',
    /khong nhan them.*thuoc tinh.*mac dinh khong tu mat/,
    /de trong.*thuoc tinh/,
  ],
  [
    'di-tuyen-ban-kinh-sai-so',
    true,
    'Chế độ nghiêm ngặt đang hoạt động. Tôi đặt Bán kính sai số (m) bằng 120 rồi thử ghi nhận ngay ranh giới 120 mét và xa hơn một mét',
    /chan.*lon hon.*dung bang.*khong bi chan/,
    /ban kinh.*120/,
  ],
  [
    'xac-thuc-hai-lop-thoi-diem',
    true,
    'Hệ thống đã chọn chế độ bắt buộc. Tôi đặt Thời điểm bắt buộc xác thực hai lớp là 14 giờ. Kiểm tra một lần trước mốc rồi thử lại đúng 14 giờ',
    /ap dung.*gio da dat.*sau do.*truoc moc/,
    /xac thuc hai lop.*14/,
  ],
  [
    'moc-ngay-nhac-chot-cong-theo-ca',
    false,
    'Tôi để trống mục Thời gian cho phép nhắc chốt công. Tài khoản thử có đủ quyền, mở kỳ này rồi chuyển sang kỳ tương lai để so hai trường hợp',
    /de trong.*ky hien tai.*quyen van ap dung.*ky tuong lai/,
    /de trong.*nhac chot cong/,
  ],
  [
    'cach-tinh-quy-cong-doan',
    false,
    'Tôi đặt Quỹ công đoàn bằng 0 sau khi chọn cách tính phần trăm. Lương cơ bản vẫn dương. Chạy lại bảng lương để rà khoản này',
    /phan tram.*luong co ban.*gia tri 0.*bang 0/,
    /quy cong doan.*0/,
  ],
];
export const settingScenarios = () => settingValidation(samples, 'reports/qa-uat-round-six.json.gz');
