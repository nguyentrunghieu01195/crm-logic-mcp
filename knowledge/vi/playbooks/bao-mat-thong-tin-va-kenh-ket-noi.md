# Kiểm soát kênh kết nối và nhật ký trên Getfly

| Khu vực | Đối chiếu | Điều kiện/phạm vi | Chưa xác nhận |
|---|---|---|---|
| Cài đặt MCP | PARTIAL | Cài đặt → Tích hợp → Tích hợp AI → MCP; nếu đã mở tính năng, quản trị xem 4 thẻ | Quyền thực thi mọi API hoặc tenant, chi tiết xác thực |
| Danh sách người dùng MCP | PARTIAL | Chế độ Chỉ người được chọn áp dụng danh sách; lọc tên không sửa quyền; cần lưu | Kết quả trên mọi phiên bản/mobile |
| Công cụ MCP | PARTIAL | Bật/tắt riêng, phân biệt đọc/ghi; công cụ mới mặc định tắt; quyền nghiệp vụ vẫn cần | Danh sách công cụ của từng tenant |
| MCP cá nhân | PARTIAL | Hồ sơ → MCP; quản lý phạm vi, thời hạn, trạng thái, thu hồi; không chia sẻ mã truy cập | Hỗ trợ mọi ứng dụng AI, mọi gói |
| Lịch sử MCP | PARTIAL | Tra riêng thay đổi cài đặt/lượt công cụ, lọc và mở chi tiết; không hiện giá trị tham số hoặc kết quả | Nhật ký của ứng dụng AI bên ngoài, thời hạn lưu của hệ thống khác |
| Webhook | PARTIAL | Kiểm tra kết nối khác lưu cấu hình; lịch sử nhận diện lỗi, chờ, thành công | Bảo mật truyền tải và toàn bộ điều kiện nhận ở hệ thống bên kia |
| Public API khác | PARTIAL | Tài liệu mô tả v6/v6.1 và các nhóm khách hàng, chứng từ, người dùng và quỹ; không suy danh mục cho phép đọc mọi bản ghi, trường hoặc đồng bộ mọi dữ liệu | Phạm vi quyền thực tế, tính nhất quán trường/đầu ra và nhật ký từng kênh |
| Mobile | PARTIAL | Có đối chiếu một số luồng trả tệp PDF chứng từ và Excel công nợ/chấm công cho thiết bị di động; bố cục web nhỏ khác ứng dụng Mobile | Phạm vi quyền trường, phiên, nhật ký và tính nhất quán từng bản app |
| Kết nối nhà cung cấp ngoài | PARTIAL | Cấu hình tích hợp khác quyền nghiệp vụ, quản trị kiểm tra trạng thái từng đối tác (các cẩm nang riêng) | Phạm vi quyền thực tế trên dịch vụ đối tác |

## Thực hành an toàn
- Chỉ cấp những người và công cụ cần, ưu tiên đọc nếu mục đích là tra cứu. Mỗi thay đổi phải lưu và kiểm tra lại; không chia sẻ thông tin xác thực.
- Khi kết nối mất quyền hoặc hết hạn, nhờ quản trị kiểm tra; thu hồi kết nối không cần sử dụng. Trạng thái còn hạn không tự xác nhận quyền truy cập.
- Tra nhật ký theo loại sự kiện, người, công cụ, kết quả và thời gian; tránh chia sẻ mã bản ghi hoặc dữ liệu khách không cần thiết. Không suy từ nhật ký của MCP sang nhật ký ứng dụng ngoài.
- Kiểm tra trạng thái webhook và xác nhận bên nhận trước khi gửi lại; không thử trên dữ liệu thật chỉ để kiểm tra cấu hình.
