# Đối soát hóa đơn VNPT Invoice, Viettel Invoice và VNPay Invoice

## Cấu hình và lựa chọn đúng nhà cung cấp
- Vào Cài đặt → Tích hợp → Tích hợp hóa đơn điện tử. VNPT lấy mẫu và ký hiệu từ cấu hình; Viettel tách loại hóa đơn và ký hiệu theo quy cách đầu vào; VNPay lấy ký hiệu từ cấu hình. Không tự thay loại hóa đơn theo suy đoán. VNPay có các lựa chọn tự ký, tự phát hành, gửi cơ quan thuế và email riêng.
- Kiểm tra quyền trên đơn, nhà cung cấp đã kết nối và hóa đơn đã liên kết. Xem hóa đơn và tạo mới là thao tác riêng.

## So dữ liệu yêu cầu
| Nội dung | VNPT | Viettel | VNPay |
|---|---|---|---|
| Phương thức | Tên trên đơn hoặc Tiền mặt/Chuyển khoản | Tiền Mặt/Chuyển Khoản | TM/CK |
| Tên hàng | Kèm tên thuộc tính và giá trị biến thể | Kèm giá trị biến thể | Có thể kèm ghi chú dòng |
| Địa chỉ | Có bất thường ánh xạ tên phương thức; cần xác minh | Địa chỉ đơn, dự phòng khi trống; cần xác minh | Địa chỉ đơn |
| Chiết khấu toàn đơn | Dòng riêng nếu tiền giảm dương | Dòng riêng nếu tiền giảm dương; tổng giảm cộng cả dòng | Tổng giảm toàn đơn và từng dòng riêng |
| VAT | Dòng riêng VAT tổng khi dương | Nhóm thuế suất dương theo tiền gốc và VAT dòng; tổng VAT dòng | Nhóm thuế theo tiền sau giảm dòng và VAT |
| Tổng thanh toán | Tổng thực bằng số/chữ | Tổng thực sau thuế | Tổng thực sau thuế |

Các số trên mô tả cấu trúc chuẩn bị yêu cầu, không thay bản hóa đơn hợp lệ. Nếu địa chỉ khác thực tế hoặc tổng chưa khớp, đối chiếu hồ sơ/đơn và nhờ hỗ trợ, không tạo hóa đơn mới để thử.

## Kết quả và thay thế
- VNPT ghi liên kết khi phản hồi có mã tra cứu; thiếu mã trên CRM chưa đủ chứng minh chưa lập. Viettel thay thế tham chiếu số và ngày hóa đơn gốc bên phát hành.
- VNPay kết hợp trạng thái chứng từ và cơ quan thuế. Đã phát hành không đồng nghĩa cơ quan thuế đã chấp nhận. Xem đúng lịch sử và chứng từ bên phát hành; không lặp yêu cầu khi chưa đối soát.
- Không dùng tổng tiền hóa đơn như khoản còn nợ hoặc số tiền đã thu. Không suy việc kết nối thành công đồng nghĩa phát hành thành công.
