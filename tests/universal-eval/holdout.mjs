// Historical panel. Reuse for regression only. Current QA/UAT measurements live in tests/qa-uat.
// The references below were selected from unused documents after the server changes.
import { topic, expand } from './fixtures.mjs';
export function independent() {
  return expand(
    [
      topic(
        '2198',
        'Nút duyệt hạch toán của nguồn đơn lẻ',
        4322,
        'Kế toán được cấp Duyệt hạch toán, chứng từ hợp lệ và chưa kích hoạt nhưng chỉ xuất phát từ một phiếu chi. Có dùng được thao tác duyệt tổng hợp không?',
        [/quyen duyet.{0,18}hach toan/, /nguon tong hop nhieu chung tu/, /khong ap dung.{0,70}don le/],
        {
          permission: /duyet.{0,15}hach toan/,
          related: /phieu chi|chung tu thu.{0,20}chi/,
          reject: /duoc duyet ngay|chi can quyen duyet/,
        },
      ),
      topic(
        '2198',
        'Phạm vi truy cập hợp đồng nhân sự',
        4382,
        'Tôi muốn vào xem hợp đồng lao động của một nhân viên. Cần kiểm tra tên quyền nào và quyền đó có thay cho điều kiện của từng hồ sơ không?',
        [/truy cap .{0,3}hop dong/, /khong thay the.{0,55}tung ban ghi/],
        { permission: /truy cap .{0,3}hop dong/, reject: /duoc xem moi (?:ho so|hop dong)/ },
      ),
      topic(
        '25ab',
        'Kết nối và kiểm tra hội thoại OA',
        5622,
        'Điểm bán vừa có Zalo OA. Trong Getfly, cần thao tác ở đâu để chọn đúng OA, thử xem hội thoại và kiểm tra quy tắc tự động của kênh?',
        [
          /social crm.{0,10}zalo/,
          /chon tai khoan oa/,
          /tuong tac.{0,52}hoi thoai/,
          /cau hinh tu dong/,
          /quyen truy cap oa/,
        ],
        { permission: /quyen truy cap oa/, related: /tuong tac.{0,52}hoi thoai/ },
      ),
      topic(
        'e7fc',
        'Thông tin người gửi sau đổi phương thức',
        5979,
        'Vừa chuyển cách gửi thư của doanh nghiệp từ API sang SMTP. So sánh tên và địa chỉ hiện khi chọn Email hệ thống trước và sau lần đổi này, cần rà ô nào trước khi xác nhận?',
        [/api.{0,55}hien thi cua api/, /smtp.{0,55}hien thi cua smtp/, /kiem tra o email gui/],
        { compare: true, reject: /luon lay.{0,40}nguoi dang nhap/ },
      ),
      topic(
        'fc49',
        'Đổi nhãn đơn vị sau khi đã lập đơn',
        6397,
        'Đã bán ba hộp, mỗi hộp giá 120.000 đồng, quy cách một hộp gồm 12 cái. Nếu chuyển đơn vị sản phẩm sang cái, so sánh số trên đơn cũ với số quy đổi thủ công.',
        [/so luong 3.{0,24}120.000/, /36 cai.{0,35}thu cong/, /khong phai luong he thong tu doi/],
        { compare: true, related: /dong don|don cu/, reject: /don cu tu (?:doi|chuyen) (?:thanh )?36/ },
      ),
      topic(
        'dea2',
        'Thông tin gia đình và lựa chọn trợ cấp',
        7019,
        'Trong hồ sơ nhân sự, tôi vừa tích Người phụ thuộc cho con của nhân viên. Nhận trợ cấp có được chọn theo và từ đó có biết số tiền được hưởng không?',
        [/nguoi phu thuoc va nhan tro cap.{0,35}doc lap/, /khong suy ra quyen huong hay muc tro cap/],
        { reject: /tu (?:dong )?(?:bat|tich|chon) nhan tro cap/ },
      ),
      topic(
        'fc49',
        'Tệp ảnh cùng tên trong danh mục',
        7401,
        'Ảnh sản phẩm cũ tên mau-xanh.jpg. Tôi vừa tải bản chỉnh sửa cũng tên mau-xanh.jpg, vậy ảnh cũ đã bị thay chưa và cần xem gì sau khi lưu?',
        [/them phan phan biet.{0,40}anh moi/, /khong mac dinh.{0,44}thay the/, /kiem tra anh cu va anh moi/],
        { reject: /ghi de anh cu ngay/ },
      ),
      topic(
        'fc49',
        'Mã hàng bị từ chối trong tệp giá',
        7647,
        'Mã SP 07 đã dùng trong danh mục sản phẩm. Vì sao khi nhập bảng giá bán lẻ lại báo định dạng, có nên bỏ dấu cách ngay trong tệp cho nhanh không?',
        [
          /chu cai khong dau.{0,55}gach ngang/,
          /dau cach.{0,50}khong qua kiem tra/,
          /khong tu doi ma trong file/,
        ],
        { related: /danh muc/, reject: /nen tu doi ma trong file/ },
      ),
    ],
    'holdout',
  );
}
