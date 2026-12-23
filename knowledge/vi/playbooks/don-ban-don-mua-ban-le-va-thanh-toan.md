# Đơn hàng bán, đơn hàng mua và bán lẻ (POS)

## Đơn chờ duyệt, đơn tại quầy và đơn đã chốt
Khi dùng quy trình duyệt, đơn bán thường không tự duyệt theo luồng lập đơn. Không dùng quy trình thì đơn thường có thể được duyệt ngay sau khi lập. Đơn tại quầy đi qua bước duyệt tự động riêng. Khi đang giao hoặc đã hoàn thành, quyền hủy không vượt qua điều kiện trạng thái; nếu đã xuất hàng, cần đối chiếu hàng xuất và trả. Cài đặt không cho sửa sau duyệt áp dụng cả đơn mua: kiểm tra riêng trạng thái đã duyệt, đang giao và hoàn thành. Đơn hủy không được sửa; khôi phục là thao tác dành cho đơn đã hủy còn hiệu lực.

## Tiền đợt thanh toán và tiền thật trong quỹ
Với đơn doanh thu 2 triệu và kỳ chưa trả 25%, số tiền là 500.000 đồng. Số tiền của kỳ đã trả được bảo toàn khi sửa đơn. Nếu dùng Quỹ, đánh dấu kỳ đã thanh toán không tự tăng số đã trả của đơn. Khi kỳ mới có phiếu thu liên kết, chờ phiếu thu hoàn tất. Thanh toán điểm cần khách hợp lệ và hình thức được cấu hình; nếu số quy đổi vượt doanh thu, giao dịch điểm lấy doanh thu làm mức tối đa. Hoàn tiền trực tiếp trên đơn bán không dùng khi Quỹ đang bật; theo dõi chứng từ chi trả.

## Chọn đơn liên quan và cập nhật giao hàng
Thêm đơn liên quan yêu cầu quyền sửa đơn chính và khả năng xem đơn được thêm. Không chọn chính đơn đang sửa. Đơn đã hủy có thể giữ liên kết cũ, nhưng không thêm mới. Địa chỉ giao hàng được lưu cho lần giao của đơn, không đồng nghĩa phải lấy địa chỉ hiện tại của khách. Sau khi chọn vận đơn qua khung giao hàng, ô mã bị khóa trong phiên chỉnh sửa đó.

## Nhập và xuất bảng đơn
Chọn đúng mẫu Getfly hay MISA. Tệp nhập có một trang tính với dữ liệu ngoài tiêu đề. Mẫu Getfly kiểm tra tên cột không trùng và các cột bắt buộc về đơn, khách, phụ trách, sản phẩm, số lượng, đơn giá; kiểm tra thêm các trường đã đặt bắt buộc. Đơn trùng mã chỉ được xem xét ghi đè khi bật lựa chọn và người nhập xem được đơn. Nếu cần đối chiếu từng dòng hàng, dùng kiểu xuất kèm sản phẩm.
