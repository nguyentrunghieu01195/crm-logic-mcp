# Khoảng trống và tiêu chí xác minh

| Ưu tiên | Vấn đề | Điều kiện để đóng |
|---|---|---|
| P0 | Mô tả hủy đơn mua đã nhập đủ khác điều kiện trên từng dòng | Kiểm thử nhập đủ, trả một phần, nhiều dòng, đơn đã hủy và quyền khác nhau. Giữ CONFLICTING_EVIDENCE khi chưa xác nhận. |
| P0 | Hủy đơn bán và chứng từ liên quan | Đối chiếu quyền, trạng thái giao, xuất, trả, thu tiền và khóa kỳ trên dữ liệu thử. Không mặc định xóa chứng từ hoặc hoàn tiền. |
| P1 | 20 mẫu Excel và 1 mẫu SMTP/API thiếu thông tin cụ thể cho kênh | Lấy nguồn import hoặc export đúng mẫu, phiên bản, quyền và điều kiện. Kiểm tra chiều chuyển kênh. Xem danh sách mã ở ../reports/REGRESSION_REPORT.md. |
| P1 | Tắt kho khi sửa đơn thay đổi theo bản Ordering | Xác nhận commit thực tế và kiểm tra sửa đơn bán, mua, tạo mới, nhập tệp khi bật và tắt kho. |
| P1 | Báo cáo theo kỳ và số dư sau cập nhật | Chạy kiểm tra so sánh với CRM tại các ranh giới ngày và giờ. Đối soát tiền âm, 0, null, sửa, hủy, xóa và quy tắc làm tròn từng báo cáo. |
| P2 | Tích hợp, phiên bản sản phẩm và thiết bị | Xác minh chiều đồng bộ, khóa trùng, tạo và sửa, hủy, xóa, retry, đối soát lỗi và khác biệt Web, Mobile, API, thao tác hàng loạt. |
| P2 | Phạm vi 52 nhóm, 221 mục con | Ánh xạ từng chức năng đến điều kiện BE và điều khiển FE. Tên trùng một phần chưa đủ chứng minh đúng hành vi. |
| P2 | Hỏi lại và mâu thuẫn nhiều lượt | Gắn nhãn độc lập các trường hợp thiếu dữ kiện, câu rõ nhưng nguồn trống, nguồn xung đột và đổi chủ đề. |
| P3 | Đánh giá người dùng thật | Bộ 10.000 có 9.400 ca đối chiếu tài liệu và 600 ca theo chính sách. Chưa có bộ 10.000 đáp án do chuyên gia độc lập nghiệm thu. |

Chưa truy cập môi trường chạy thực tế của khách hàng, client AI bên ngoài, dữ liệu thử do chuyên gia gắn nhãn, phiên bản mobile và hệ thống đối tác thực. deployments và templator của BE chưa được khởi tạo. Không dùng các khoảng trống này để kết luận sản phẩm thiếu chức năng.
