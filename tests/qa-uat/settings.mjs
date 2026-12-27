// Holdout drawn from settings records, not from the QA bank. Assertions were
// authored against the effect text before either server processed the questions.
import assert from 'node:assert/strict';
import { read } from '../universal-eval/fixtures.mjs';
import { paired, isolation } from './unseen.mjs';
import { norm } from './history.mjs';
const examples = [
  [
    'bao-gia-khoa-sua-sau-duyet',
    true,
    'Tôi bật “Không cho phép sửa báo giá khi đã duyệt”. Trưởng nhóm duyệt báo giá quý hai, sau đó người đã tạo mở lại và thử thay ghi chú giao hàng',
    /bao gia da duyet khong duoc sua/,
  ],
  [
    'diem-thuong-bat-het-han',
    false,
    'Có hai lượt điểm đã qua hạn nhưng chưa xử lý. Tôi tắt “Cấu hình thời gian hết hạn điểm thưởng”, đợi tác vụ chạy rồi đọc số dư của hội viên',
    /tac vu.*khong tru diem/,
  ],
  [
    'truong-khach-du-lieu-nhay-cam',
    false,
    'Tôi tắt tùy chọn “Đánh dấu là dữ liệu nhạy cảm” trên một trường riêng. Tài khoản thử chưa được xem hồ sơ, tôi mở lại trường này và rà cả hai lớp kiểm tra',
    /khong ap dung kiem tra rieng.*van phai co quyen xem/,
  ],
  [
    'khach-phu-trach-xem-truong-nhay-cam',
    true,
    'Doanh nghiệp đang áp dụng dữ liệu nhạy cảm. Tôi bật Cho phép người phụ trách khách hàng xem dữ liệu nhạy cảm. Giao một hồ sơ cho nhân viên trực rồi cho họ đọc trường riêng trên chính hồ sơ đó',
    /nguoi phu trach.*dieu kien doc truong.*quyen sua xet rieng/,
  ],
  [
    'xac-thuc-hai-lop-he-thong',
    false,
    'Quản trị viên mở bảo mật và tắt tùy chọn “Bật bảo mật 2 lớp 2FA”. Trước khi lưu thay đổi cho toàn công ty, tôi kiểm tra bước xác nhận của quản trị viên',
    /khong ep xac thuc.*xac nhan mat khau hien tai/,
  ],
  [
    'phep-nam-trong-thu-viec',
    true,
    'Tôi bật Tính phép năm cho thời gian thử việc. Nhân viên mới chỉ có hợp đồng thử việc, chưa ký chính thức. Tôi chạy cộng phép để rà thời điểm xét lại',
    /chi co hop dong thu viec.*cho hop dong chinh thuc/,
  ],
  [
    'google-sheets-v1-enabled',
    false,
    'Bảng tính đã gửi thành công một lượt hồ sơ và tạo cơ hội. Tôi tắt “Kích hoạt Google Sheets (bản cũ)”. Gửi thêm dòng mới rồi rà cả khách và cơ hội đã có',
    /ngung nhan.*khong xoa khach.*co hoi/,
  ],
  [
    'google-sheets-v2-enabled',
    false,
    'Một tác vụ định kỳ đang xếp hàng với trang tính đã ghép cột. Tôi tắt Kích hoạt Google Sheets v2 trước khi đến lượt chạy và rà tác vụ đang chờ',
    /khong chay dong bo.*tac vu cho.*luc xu ly/,
  ],
  [
    'truong-khach-gioi-han-do-dai-dien-thoai',
    true,
    'Tôi đặt Độ dài số điện thoại là 10 trên hồ sơ khách. Tạo khách mới rồi gõ số gồm 11 chữ số, giữ nguyên những trường còn lại để rà giới hạn này',
    /tu choi do dai vuot qua gioi han/,
    /11|muoi mot|vuot.*gioi han/,
  ],
  [
    'muc-mien-thue-phu-cap-an-trua',
    true,
    'Nhân sự đổi Số tiền phụ cấp ăn trưa tối đa được miễn thuế giữa tháng. Kỳ lương còn mở và mức thứ hai còn hiệu lực đến hết tháng. Tính lại bảng lương chưa chốt rồi rà phần chịu thuế',
    /ngay cuoi thang.*tru muc mien.*khong nho hon 0/,
    /chua chot|ky luong con mo/,
  ],
  [
    'ty-le-luong-p3-theo-phong-ban',
    true,
    'Ở mục Cài đặt phần trăm lương P3 tôi chọn đúng phòng kinh doanh và đặt hiệu lực trọn tháng. Nhập tỷ lệ KPI tháng, chạy lương và rà phần P3 lấy từ hợp đồng',
    /p3 theo hop dong.*ty le kpi thang.*nhan ty le p3/,
    /phong.*thang|ty le.*p3/,
  ],
  [
    'kiotviet-doi-chieu-khach',
    true,
    'Trong Tìm kiếm khách hàng CRM KiotViet tôi chọn thêm email. Nhận một khách có mã chưa khớp nhưng trùng email rồi kiểm tra thứ tự dò trước khi lập hồ sơ',
    /do ma khach truoc.*email.*chua khop ma/,
    /ma.*email|email.*ma/,
  ],
  [
    'kiotviet-trang-thai-van-don',
    false,
    'Tôi mở Trạng thái vận đơn cho phép tạo đơn KiotViet tại gian hàng thử và để trống danh sách. Nhận một hóa đơn thường rồi kiểm tra phạm vi lọc trước khi chuyển thành đơn',
    /khong dung danh sach.*loc hoa don.*dieu kien tao don khac/,
    /de trong|danh sach rong/,
  ],
];
export function settings() {
  const options = read('settings/options'),
    check = isolation('reports/qa-uat-round-four.json.gz');
  return examples.flatMap(([id, on, stem, result, data]) => {
    const row = options.find((r) => r.id === id);
    assert(row, id);
    const answerVi = on ? row.effectWhenEnabledVi : row.effectWhenDisabledVi;
    assert.match(norm(answerVi), result);
    assert.doesNotMatch(norm(on ? row.effectWhenDisabledVi : row.effectWhenEnabledVi), result);
    const input =
      data ??
      new RegExp(
        (on ? 'bat' : 'tat') +
          ' (?:tuy chon |cai dat |cau hinh |che do |tinh nang )?' +
          norm(row.settingNameVi),
      );
    assert.match(norm(stem), input);
    return paired('switch-' + id, stem, row.moduleNameVi, { ...check(stem, { id, answerVi }), input, result });
  });
}
