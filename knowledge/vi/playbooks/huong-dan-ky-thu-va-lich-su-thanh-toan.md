# Theo dõi kỳ thu và đối soát lịch sử thanh toán của đơn bán

## Kỳ dự kiến và giao dịch thực nhận

1. Mở danh sách Đơn bán → Kỳ thanh toán. Chọn dạng Bảng hoặc Lịch. Lịch có chế độ theo tháng, tuần, ngày và danh sách tuần, tự dùng khoảng ngày đang hiển thị. Mỗi mục là một kỳ, nên cùng mã đơn có thể lặp. Lịch không cho kéo thả để sửa ngày.
2. Ở dạng Bảng, bấm Xem kỳ thanh toán để mở tất cả kỳ của đơn liên quan, hoặc bấm mã để mở chi tiết đơn. Tên dưới mã đơn là người thực hiện đơn, không phải người trực tiếp thu. Bộ lọc phòng ban theo người thực hiện đơn; lọc sản phẩm khoanh các đơn liên quan, không phân bổ tiền riêng cho mặt hàng.
3. Đối chiếu ngày dự kiến của kỳ với ngày giao dịch ở Lịch sử thanh toán. Kiểm tra phiếu thu/chi liên quan nếu có. Trạng thái đã thanh toán của kỳ không luôn đồng nghĩa tiền đã vào quỹ; nhất là khi có cấu hình Quỹ. Nếu tiền bị che, liên hệ quản trị viên kiểm tra quyền đọc dữ liệu nhạy cảm.
4. Từng khoản có thể được in qua Lịch sử thanh toán. Mẫu theo loại chứng từ phiếu thu/chi nếu liên kết phiếu quỹ; không coi việc in được thông tin là xác nhận tiền đã vào quỹ.

## Nhập lịch sử thu trực tiếp từ Excel

- Tải mẫu đúng loại thu trực tiếp của đơn bán. Tệp phải có dữ liệu ngoài tiêu đề và không lặp tiêu đề. Mỗi dòng có mã đơn đang tồn tại, số tiền dương, ngày thanh toán thực tế và các trường tùy mẫu như phương thức, ghi chú. Không dùng số âm để ghi hoàn tiền và không để ngày trống.
- Có thể nhập nhiều giao dịch cho một đơn trong file, mỗi dòng là một khoản. Đây là luồng tạo khoản, không phải cập nhật khoản đã có. Đối chiếu lịch sử trước khi nhập, nhất là khi file đã từng dùng.
- Khi kiểm tra hợp lệ, màn hình đang xét tự bắt đầu nhập; chỉ chọn file thật sự đã sẵn sàng. Khi kiểm tra báo lỗi, sửa đúng cột/dòng rồi tải lại. Phân biệt kiểm tra định dạng với kết quả ghi: bước ghi còn kiểm tra quyền, đơn còn tồn tại, và kết quả từng giao dịch.
- Khi thông báo tạo một phần, lấy số tạo và số bỏ qua, mở lỗi từng dòng, đối chiếu mã đơn, ngày, tiền với lịch sử. Chỉ nhập lại phần chưa được ghi sau khi xử lý đúng nguyên nhân. Không nhập lại toàn bộ vì có thể tạo thêm khoản trùng. Không chỉnh số liệu thật để thử nghiệm.
- Với giao dịch cần điều chỉnh, xác định là trả trực tiếp hay qua phiếu quỹ, kiểm tra liên kết với kỳ và quyền trước khi chọn nghiệp vụ xử lý. Không nhập số âm hoặc nhập lại file với mục đích sửa khoản cũ.

Hướng dẫn giới hạn ở các màn hình đã xác nhận và luồng thu trực tiếp đơn bán; không suy ra toàn bộ luồng hoàn tiền, đơn mua hoặc mọi phiên bản có giao diện giống nhau.
