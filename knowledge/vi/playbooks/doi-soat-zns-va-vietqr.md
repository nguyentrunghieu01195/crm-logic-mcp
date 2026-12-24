# Đối soát chiến dịch ZNS và ảnh thanh toán VietQR

## ZNS: chọn người gửi, tập khách và thời gian
- Cấu hình ZNS hiển thị nhà cung cấp đã kết nối hoặc mặc định một hãng; chọn trên màn không phải chứng cứ kết nối. Khi soạn, OA xác định thông tin người gửi và nhà cung cấp, mẫu phải khả dụng; nếu mở lại đợt mất mẫu, kiểm tra kết nối và mẫu cũ.
- Kiểm tra tập khách thực tế. Màn kiểm tra OA, mẫu, phạm vi nhận, rồi số dự kiến dương trước khi xác nhận. Dùng đúng khoảng thời gian; Gửi sau khởi tạo giờ hiện tại nên cần đặt giờ mong muốn, Gửi ngay bỏ lịch trước và đợt vẫn bắt đầu chờ gửi.
- Mã chiến dịch ZNS nhóm các đợt; nhóm chưa có có thể được tạo, dùng mã cũ không cập nhật mô tả nhóm. Mở chi tiết tin thành công/thất bại từ thống kê nhóm.

## ZNS: tránh tác động lặp
- ZNS gốc đã bắt đầu xử lý khi sửa có thể tạo đợt mới. Quyền sửa và quyền gửi lại toàn đợt khác nhau. Gửi lại toàn đợt không lọc riêng tin lỗi, nên kiểm tra từng tin trước và tránh gửi trùng.
- Xóa nhóm hoặc đợt gốc không chứng minh xóa hay thu hồi tin đã gửi đến người nhận.
- Danh sách đợt lọc theo thời gian gửi, không theo ngày tạo. Chưa gửi trong phép tính lại gồm Chờ gửi và Đang gửi. Trạng thái và số đếm không tự xác nhận khách đã đọc.

## VietQR: ảnh toàn đơn khác với mã kỳ thanh toán
- Trong cấu hình ngân hàng, chỉ một mặc định; dòng mới không mặc định, xóa mặc định chuyển sang dòng đầu còn lại rồi cần cập nhật. Nội dung chuyển khoản có mã đơn, mã khách, tên khách.
- Luồng lưu đơn giữ QR cũ nếu tổng thực không đổi. Khi in biến QR đơn, hệ thống có thể tạo lại theo tài khoản mặc định hiện tại; thành công ghi ảnh mới vào đơn. Nếu tắt tích hợp hoặc lỗi tạo mới, có thể trả ảnh cũ, nếu không có ảnh thì báo lỗi.
- Ảnh toàn đơn dùng tổng thực, không tự trừ tiền đã thu. Kiểm tra mã đúng kỳ và tài khoản nhận trước khi cung cấp khách, đặc biệt sau đổi cấu hình hoặc đã thu một phần.

## Giới hạn
Theo nghiệp vụ đã đối chiếu, không xác nhận trạng thái bên ngoài hay kết quả giao dịch thực tế.
