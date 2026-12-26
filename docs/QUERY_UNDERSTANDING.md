# Hiểu câu hỏi và ngữ cảnh

## Trình tự quyết định

- Đọc cả lịch sử và câu mới để kiểm tra yêu cầu vượt quyền, kể cả khi câu mới chuyển chủ đề. Sau bước này mới dùng phần rút gọn cho tìm kiếm.
- Chuẩn hóa Unicode và đối chiếu cả dạng có dấu và không dấu. Bảo lưu phủ định, phiên bản và những từ phân biệt loại chứng từ. Chỉ mở rộng “đơn” trong ngữ cảnh đơn hàng thích hợp.
- Ưu tiên mục đích cuối. Suy đoán thuộc tính từ mã chứng từ có thể nằm ngoài CRM. Lưu thuộc tính vào hồ sơ là thao tác CRM, còn quyền thu thập dữ liệu phải được kiểm tra riêng. Phân biệt “giai đoạn” với “đoán” và “quy trình duyệt” với “trình duyệt”.
- Tách phân hệ, thực thể, kênh, điều kiện, đối tượng bị loại, trạng thái hiện tại và hành động mong muốn. Ưu tiên đúng đơn bán hoặc đơn mua, không gộp hai luồng trừ khi người dùng yêu cầu so sánh.
- Câu chuẩn hoặc biến thể đã lập chỉ mục được ưu tiên khi khớp trực tiếp. Từ trong câu hỏi mẫu không tự chứng minh rằng nội dung trả lời có hỗ trợ API, Excel hoặc Mobile.

## Hội thoại

Client truyền history theo thời gian tăng dần. Khi người dùng nói đã xuất một nửa, giữ loại đơn và thay điều kiện số lượng. Khi nói đã thu tiền, cập nhật thông tin thanh toán. Khi chuyển sang hồ sơ khách hàng, loại bỏ điều kiện đơn hàng. Với đổi chủ đề rõ ràng có thể gửi context rỗng. Máy chủ không lưu lịch sử giữa hai lần gọi.

Ví dụ chuỗi đơn đã xuất, xuất một nửa, đã thu tiền, ảnh hưởng báo cáo rồi viết ca kiểm thử được kiểm tra tại tests/quality/scenarios.mjs. Chưa có căn cứ xác nhận ảnh hưởng cụ thể tới báo cáo thì giữ PARTIAL_ANSWER. Nếu chưa biết người dùng muốn hủy đơn hay ghi nhận hàng trả, hỏi lại.

## Kiểm tra và giới hạn

query_understanding chứa ý định chính và phụ, hành động, điều kiện, trạng thái, phiên bản, thời gian, kênh, tích hợp và cờ mơ hồ. Trường vắng để null hoặc mảng trống tùy schema. Quy tắc nhận dạng dùng mẫu tiếng Việt, có thể nhầm phủ định lồng nhau, câu thiếu dấu và đại từ xa. Đối chiếu loại biên tập QA chỉ là phép đo gần đúng. Mẫu thiếu dữ liệu trong bộ lớn là câu cắt ngắn. Mâu thuẫn do phiên bản hoặc do nhiều nguồn cần kiểm thử riêng.
