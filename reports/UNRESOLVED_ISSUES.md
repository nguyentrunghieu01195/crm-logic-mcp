# Phần chưa xác minh và lỗi còn lại

**Chưa đạt 100/100.** Cùng thang đo nghiệp vụ, điểm tăng từ 13.89 lên 42.24/100. Tập độc lập đạt 19.82/100. Có 27/27 ca tái hiện và biến thể đạt. Điểm từng vai trò và các ca còn thiếu ở bên dưới.

- Kiểm tra đối chiếu kho với mã sản phẩm (npm run test:knowledge) cho kết quả FAIL. Có 2 cảnh báo. Cần đối chiếu lại hai bản mã và các thành phần chưa tải trước khi phát hành.
- Đo cả hai bản trên cùng 88 ca mới sau khi cố định mã máy chủ. Điểm từ 18.86 lên 19.82/100, có 7 ca tăng điểm và 0 ca giảm điểm. Tìm thấy nguồn trong 88 ca, đủ ý hiển thị trong 47 ca và trạng thái phù hợp trong 6 ca. QA đạt 0/100 và triển khai đạt 3.75/100. Các câu mới còn thiếu dữ liệu thử và kết quả quan sát được.
- Có 6 ca bị bộ chấm đánh dấu mâu thuẫn về trợ cấp. Khi kiểm tra trực tiếp, phần tóm tắt nói hai lựa chọn độc lập, nhưng tiêu đề nguồn chứa câu hỏi “có tự bật Nhận trợ cấp không?”. Bộ chấm bắt cụm từ trong tiêu đề. Giữ nguyên các ca FAIL và điểm gốc. Cần tách tiêu đề khỏi phần kết luận, đồng thời tránh lấy nguyên câu hỏi làm tên thao tác.
- Nhóm thấp nhất trên tập sau thay đổi là Training với 17.95/100. Cần thêm tình huống có dữ liệu đầu vào, kết quả quan sát được và tác động đã kiểm chứng. Thang phụ thuộc vai trò còn 11.13 điểm chưa xác minh trung bình mỗi ca độc lập.
- Bộ 10.000 còn 7 lỗi. Mã ca gồm advanced-vi-5515, cross-vi-732, cross-vi-9359, cross-vi-6514, calculation-vi-705, cross-vi-9372, integration-vi-5991. Ca KPI yêu cầu trích nguyên văn cả nhánh V2 dù người dùng hỏi riêng V3. Giữ giới hạn phiên bản và ghi nhận ca không đạt. Các câu về kênh Excel, API và chứng từ liên kết cần đối chiếu thêm.
- Bộ truy xuất 5.000 còn 41 lỗi. Tập xác nhận cũ có 99 lỗi so với 99 trước thay đổi. Cần rà cả những ca giảm điểm. Danh sách mã cụ thể nằm trong từng mục diffs của tệp kết quả.
- Kho và bản mã sản phẩm tại chỗ chưa cùng phiên bản. Các cảnh báo kiểm kê là BE_STALE, BE_INCOMPLETE, FE_STALE, PERMISSION_REVIEW. Chưa xác minh tự động nhập kho, hoàn tiền hay điều chỉnh công nợ từ chứng từ trả hàng KiotViet riêng.
- Chưa có phiên nội bộ được xác thực để kiểm tra bằng chứng kỹ thuật riêng. Chưa đo văn bản cuối từ ứng dụng AI, số token qua dịch vụ mô hình, bản triển khai Vercel hay giao dịch thử trên CRM. Các mục này được báo riêng và không tính đạt.

| Hạng mục ngoài các bộ đo | Tình trạng | Giới hạn |
| --- | --- | --- |
| Nguồn kỹ thuật nội bộ theo danh tính | BLOCKED | Chưa có phiên cấp quyền riêng và bộ bằng chứng được phép công bố. |
| Câu trả lời cuối của ứng dụng AI | UNVERIFIED | Chỉ đo máy chủ, dữ liệu cấu trúc và văn bản MCP. |
| Triển khai Vercel và phiên bản đang chạy | UNVERIFIED | Đối chiếu cấu hình và truy vết tệp cục bộ. |
| Số token của mô hình | UNVERIFIED | Không gọi mô hình trong phép đo. |
| Thực thi ca UAT trên dữ liệu doanh nghiệp | UNVERIFIED | Các ca sinh ra chưa chạy trên sản phẩm. |

## Theo mức độ ưu tiên

1. Kiểm tra từng câu trả lời đủ nguồn nhưng thiếu đầu ra. Tách sai nghiệp vụ và sự khác biệt do yêu cầu trích nguyên văn. Không nới điều kiện để làm tăng điểm.
2. Bổ sung kết quả sau thao tác, cặp dữ liệu hợp lệ và vi phạm, phạm vi quyền và điều kiện thất bại trước khi ký UAT.
3. Rà cảnh báo nguồn, kiểm tra hành vi sản phẩm và duyệt cập nhật kho theo phiên bản. Đo lại trên tập độc lập mới sau khi sửa.

Để đạt 100, từng vai trò phải có đầu ra đúng nghiệp vụ và đủ bước, từng điều kiện và kết quả phải có nguồn, không có ca sai, thiếu hoặc chưa xác minh. Cần kiểm tra quyền nội bộ trên phiên hợp lệ, thực thi nghiệm thu trên dữ liệu mẫu kiểm soát, đối chiếu mã nguồn cùng phiên bản và chấm độc lập đầu ra ứng dụng AI.
