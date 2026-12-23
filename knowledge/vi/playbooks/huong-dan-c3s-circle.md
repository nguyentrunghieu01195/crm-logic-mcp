# Circle (C3S): cấu hình cổng và đối soát trên CRM

Circle là cổng để khách hàng tương tác, còn CRM là nơi doanh nghiệp quản trị và xử lý hồ sơ. Mở đúng cổng của doanh nghiệp để kiểm tra trải nghiệm khách, không dùng mục Trợ giúp của CRM thay màn quản trị Circle. Tên mục và phạm vi hiển thị của cổng triển khai có thể khác theo phiên bản; dưới đây chỉ khẳng định phần đã kiểm chứng.

## Thiết lập từ CRM

Người có **Truy cập quản trị** vào **Cài đặt → Cấu hình hệ thống → Circle → Cài đặt Circle**. Kiểm tra công tắc **Đơn hàng, Sản phẩm, Báo giá**. Khi chưa từng lưu thiết lập, ba mục này bật mặc định; cấu hình tắt cả ba đã lưu không tự quay về mặc định. Thay đổi được lưu khi gạt công tắc, không có nút Lưu riêng. Chờ thông báo và mở lại màn để xác nhận. **Cài đặt Affiliate** là tab riêng; các công tắc bán hàng không bật/tắt Support Ticket và không xóa hồ sơ CRM.

## Yêu cầu hỗ trợ

- Khách chọn danh mục phù hợp và nhập nội dung yêu cầu trên cổng. Danh mục khách chọn do CRM cung cấp; danh mục hợp lệ cấp dưới mới xuất hiện trong danh sách đó. Nếu có trao đổi tiếp theo, ưu tiên mở đúng yêu cầu để phản hồi thay vì lập yêu cầu trùng.
- Nhân viên có quyền truy cập và đã bật phân hệ vào **Chăm sóc khách hàng → Support Ticket** để đối soát mã yêu cầu, tiêu đề, hồ sơ khách, liên hệ và trạng thái. Nếu chưa có trạng thái cho phiếu mới, Getfly lấy trạng thái đầu đã khai báo. Nếu có mức ưu tiên mà chưa có hạn, Getfly tính hạn dự kiến theo SLA; kiểm tra cấu hình của đúng mức ưu tiên.
- Khi so tổng số phiếu, dùng cùng bộ lọc và cùng liên hệ: Circle đếm trên liên hệ đang xem, không phải tất cả liên hệ của một doanh nghiệp. Phân biệt đóng yêu cầu, gửi đánh giá 1–5 sao và hai sao mặc định của phiếu đã hoàn thành nhưng chưa đánh giá.

## Đơn hàng và sản phẩm

- Đơn đặt trực tiếp từ cổng ghi **Nguồn đơn: C3S**, liên kết khách/liên hệ đặt, lấy ngày đơn theo thời điểm ghi nhận. Đối chiếu mã đơn và thời gian đặt trên CRM; đừng dùng Ngày đơn thay cho ngày giao. Người dùng CRM đang hoạt động có quyền xem đơn đó thuộc đối tượng nhận thông báo tạo đơn.
- Không lấy các điều kiện nhập đơn CRM áp nguyên cho Circle. Lúc tạo đơn Circle không yêu cầu gán nhân viên phụ trách hay kỳ thanh toán; cũng không tự áp cơ chế giá, quà tặng, điểm của luồng nhập đơn CRM. Tạo đơn không tự xác nhận đã thu tiền, xuất kho hoặc giao hàng: kiểm tra từng nghiệp vụ trong CRM.
- Danh sách sản phẩm Circle lọc theo Giá trực tuyến lớn hơn 0 và sản phẩm không khóa. Điều đó không có nghĩa toàn bộ danh mục đang dùng nội bộ phải hiện trên cổng.

## Báo giá và phản hồi khách

- Bên CRM mở **chi tiết báo giá → Circle** để đối soát phản hồi khách; tab **Thảo luận** riêng. Giao diện có cảnh báo khách không nhận thông báo từ bình luận tại đây: dùng kênh phù hợp nếu cần báo kịp thời.
- Phân biệt ba dấu vết: mở đường dẫn, bấm ưu đãi và xác nhận nhận báo giá. Ghi nhận mở hoặc bấm không thay cho trạng thái xác nhận, không phải số lần truy cập thật và không xác nhận đã có đơn.
- Xác nhận nhận báo giá cần số điện thoại hợp lệ, không ghi lặp khi đã xác nhận. Khi CRM thay đổi danh sách mặt hàng mà không đồng thời sửa Ngày báo giá hoặc Ngày hết hạn, trạng thái có thể về Chưa nhận. Đổi thứ tự hoặc sửa giá của cùng danh sách không phải thay đổi mặt hàng theo quy tắc này. Kiểm tra trạng thái trên đúng báo giá sau khi sửa.
- Bản in ưu tiên mẫu báo giá mặc định; nếu chưa có, dùng bản in chuẩn.

## Yêu cầu về bảo hành không phải phiếu bảo hành

Có thể mô tả vấn đề sản phẩm trong một yêu cầu hỗ trợ phù hợp. Trong phạm vi đã kiểm chứng, thao tác gửi yêu cầu không tạo Phiếu tiếp nhận bảo hành và chưa xác nhận có trình tạo/tra phiếu bảo hành riêng trên cổng. Nếu đủ điều kiện tiếp nhận, nhân viên dùng **Chăm sóc khách hàng → Quản lý bảo hành** trên CRM. Mục này cần bật phân hệ và có quyền truy cập; nút **Thêm phiếu tiếp nhận bảo hành** cần quyền thêm riêng. Đối chiếu mã ticket với mã phiếu tiếp nhận riêng, và chỉ chia sẻ thông tin phù hợp với khách.
