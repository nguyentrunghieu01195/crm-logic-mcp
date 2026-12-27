// New questions for the remaining option IDs in the archived QA / UAT panels.
// Parameters are synthetic test inputs, not recommendations or statutory rates.
import { settingValidation } from './setting-validation.mjs';
const samples = [
  [
    'ban-le-tai-quay',
    true,
    'Tôi bật Bán lẻ cho quầy cạnh cổng. Nhân viên đã được cấp quyền tạo đơn bán và có sẵn kho cùng bảng giá. Tôi cần kiểm tra lối bán trực tiếp',
    /cho phep su dung luong ban le.*kho.*quyen tao don/,
  ],
  [
    'muc-giam-tru-nguoi-phu-thuoc',
    true,
    'Tôi đặt Giảm trừ người phụ thuộc bằng 2300000 đồng. Trên bảng lương có tính giảm trừ, hồ sơ có hai người phụ thuộc còn hiệu lực. Cần rà quy tắc nhân mức đã lưu',
    /nhan muc da luu.*phu thuoc con hieu luc/,
    /giam tru nguoi phu thuoc.*2300000/,
  ],
  [
    'ty-le-bao-hiem-doanh-nghiep',
    true,
    'Tôi đặt Bảo hiểm doanh nghiệp trả là 7% trên bản áp dụng trọn tháng. Kế toán thử tính riêng phần công ty theo lương cơ bản',
    /tu dau den cuoi thang.*nhan voi luong co ban/,
    /bao hiem doanh nghiep tra.*7/,
  ],
  [
    'ty-le-bao-hiem-nguoi-lao-dong',
    false,
    'Không có bản Bảo hiểm người lao động trả phủ đủ tháng. Trong khi đó bản của công ty vẫn hiệu lực. Khi chạy lương tôi chỉ rà phần của cá nhân',
    /nguoi lao dong.*bang 0.*khong thay the/,
    /khong co ban.*nguoi lao dong tra.*phu du thang/,
  ],
  [
    'cau-hinh-khau-tru-vang-lai',
    false,
    'Tất cả các bản Thuế khấu trừ vãng lai đều hết hiệu lực trước đầu kỳ. Tôi lập bảng lương thường và muốn đối chiếu ngưỡng cùng tỷ lệ sẽ được lấy',
    /lay nguong va ty le mac dinh.*khong mac dinh khong khau tru/,
    /thue khau tru vang lai.*het hieu luc/,
  ],
  [
    'nguong-cong-phep-thang-dau',
    true,
    'Tôi đặt Điều kiện cộng phép tháng đầu bằng 65% cho nhóm mới nhận việc giữa tháng. Tôi rà cách chọn mẫu số khi quy đổi công',
    /ty le chia so cong du dieu kien cho cong chuan ca thang/,
    /dieu kien cong phep thang dau.*65/,
  ],
  [
    'so-tien-ghi-nhan-di-muon-ve-som',
    false,
    'Tôi đặt Cài đặt số tiền phạt đi muộn về sớm bằng 0 đồng. Kỳ thử có cả lượt ra sớm và lượt vào trễ. Tôi rà riêng khoản này trên phiếu lương',
    /dat 0.*ve som nay bang 0/,
    /di muon ve som.*0/,
  ],
];
export const remainingSettings = () => settingValidation(samples, 'reports/qa-uat-round-seven.json.gz');
