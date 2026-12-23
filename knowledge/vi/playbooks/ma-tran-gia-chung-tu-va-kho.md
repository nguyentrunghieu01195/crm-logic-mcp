# Ma trận chính sách giá, chứng từ bán mua và kho

## Sản phẩm khóa và thay đổi dòng chứng từ

- Khi sửa đơn bán có sản phẩm khóa, hệ thống cộng số lượng cùng mặt hàng trên các dòng để đối chiếu tổng cũ và mới; giữ hoặc giảm số lượng có thể qua bước kiểm tra khóa. Dòng bán và dòng quà được kiểm tra riêng, không bù trừ.
- Báo giá phân cấp chỉ cộng hạng mục cuối khi đối chiếu; không cộng lặp hạng mục cha. Hợp đồng bán và mua cũng kiểm tra tăng lượng mặt hàng khóa.
- Xóa dòng bán có thể bị chặn nếu quà liên kết đã phát sinh kho; đối chiếu đồng thời chứng từ hàng bán và quà.

## Giá, VAT và điều kiện áp dụng

- Luồng chọn một chính sách đích danh không tự tìm chính sách khác nếu chính sách được chọn không phù hợp.
- Điều kiện khoảng số lượng gồm hai đầu mốc; điều kiện lớn hơn là phép so khác. Chọn nhóm cha không mặc định áp xuống nhóm con trong phép giảm chung đang xét.
- Chính sách hiệu lực xét ngày hệ thống tính giá, không mặc định theo ngày nhập trên chứng từ.
- Dòng báo giá không có hạng mục con và không cho sửa giá lấy VAT từ sản phẩm; luồng tính giá của đơn bán đọc VAT dòng.
- Tổng tiền báo giá trên màn soạn và khi lưu có thể không được đưa giống nhau vào bước chọn giá. Mở lại bản đã lưu để xác minh chính sách thực sự ghi nhận.
- Tạo đơn từ báo giá có áp dụng giá: cần so từng dòng về mặt hàng, số lượng, đơn giá, VAT và mức giảm, không chỉ xem tổng tiền.

## Đơn mua và phát sinh kho

- Sao chép đơn mua không mang theo lượng đã nhập hoặc trả; khởi tạo lại lượng chờ nhập và ghi nhận kho của bản sao riêng.
- Hạn mức hợp đồng mua xét từng biến thể khi kiểm tra này bật; số dư màu khác không bù số lượng của biến thể đang mua. Đơn đang sửa không được cộng hai lần.
- Bảng xuất nhập tồn cần tháng, năm và phạm vi kho. Mặt hàng đã xóa có thể không hiện ở bảng kỳ cũ cả trên màn và tệp xuất; không suy diễn lịch sử bị xóa từ việc thiếu dòng.
- Phiếu chuyển không nhận mặt hàng dịch vụ; trạng thái kho đi/kho đến và quyền duyệt từng bước khác nhau.
