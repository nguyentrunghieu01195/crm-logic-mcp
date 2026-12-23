# Đối soát hóa đơn từ EasyInvoice, M-Invoice và WinInvoice

## Chuẩn bị
- Quản trị viên mở Cài đặt → Tích hợp → Tích hợp hóa đơn điện tử, chọn đúng nhà cung cấp. EasyInvoice có Ký hiệu hóa đơn và Serial mặc định riêng. Kiểm tra cấu hình hiện có, không đổi thử khi đang sử dụng.
- Với đơn bán, kiểm tra khách, người mua, mã số thuế và thông tin chứng từ. EasyInvoice và M-Invoice yêu cầu có mã số thuế nếu hồ sơ khách không có. Hỏi hỗ trợ nếu trường hợp nghiệp vụ không phù hợp với yêu cầu phần mềm, không điền dữ liệu tùy tiện.

## So dữ liệu trước khi xác nhận
| Thành phần | EasyInvoice | M-Invoice | WinInvoice |
| --- | --- | --- | --- |
| Ngày hóa đơn | Ngày tạo yêu cầu | Ngày tạo yêu cầu | Ngày tạo yêu cầu; ngày tham chiếu là ngày đơn |
| Thanh toán | Tên trên đơn hoặc Tiền mặt/Chuyển khoản | TM/CK | Tiền mặt/Chuyển khoản |
| Biến thể | Ghép giá trị thuộc tính vào tên hàng | Tương tự | Tương tự |
| Tiền dòng | Gốc, giảm, VAT, tổng riêng | Chưa VAT đã trừ giảm dòng | Tiền gốc và giảm riêng |
| Phí dương | Dòng riêng | Giá trị cấp hóa đơn | Dòng riêng |
| VAT phần tổng | VAT toàn đơn | VAT toàn đơn | Tổng VAT từng dòng |

- Nếu địa chỉ EasyInvoice xuất hiện giống tên phương thức thanh toán, giữ dữ liệu và liên hệ hỗ trợ xác minh ánh xạ. Không tự tạo lại chứng từ chỉ vì địa chỉ khác.
- M-Invoice phân biệt tổng chưa VAT và giá trị tiền hàng chưa tính phí; WinInvoice biểu diễn VAT toàn đơn riêng với VAT dòng. EasyInvoice đưa chiết khấu toàn đơn vào dòng riêng nếu dương. Không suy diễn quy tắc thuế từ cấu trúc dữ liệu.

## Đối soát thay thế
- Xác nhận đơn đã có hóa đơn liên kết đúng nhà cung cấp và bản cũ cần thay thế. Thao tác thành công cập nhật bản ghi liên kết hiện có sang Thay thế. So bản cũ và mới bên phát hành, không lấy số lượng liên kết CRM để kết luận.
- Các mô tả trên dựa vào phiên bản ứng dụng được đối chiếu, không thay cho xác nhận bản hóa đơn thực tế và hướng dẫn của bên phát hành.
