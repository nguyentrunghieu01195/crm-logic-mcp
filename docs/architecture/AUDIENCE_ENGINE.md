# Trình bày theo vai trò

Mục đích đầu ra được ưu tiên khi người dùng yêu cầu rõ một sản phẩm, ví dụ lập bảng hoặc soạn tin gửi khách. Nếu không có yêu cầu rõ, dùng vai trò khai báo, lời tự giới thiệu và ngữ cảnh. Người thao tác, người tạo bản ghi và người nhận câu trả lời được lưu riêng. Vai trò không cấp quyền dữ liệu.

| Người đọc | Nội dung cần kiểm tra |
|---|---|
| Người dùng | Kết luận, bước thực hiện, giới hạn màn hình và cách kiểm tra lại. |
| Hỗ trợ | Tin gửi khách tách khỏi các bước nội bộ. Tin nhắn, email, cuộc gọi và chuyển cấp có cách trình bày riêng. |
| BA | Quyết định hoặc bảng nhiều đối tượng. Mỗi cột có nguồn và ghi rõ phần chưa biết. |
| QA | Mẫu thử có điều kiện, dữ liệu, thao tác, kết quả, mã nguồn công khai và trạng thái chưa chạy. |
| Phát triển | Truy vết công khai, phân hệ, điều kiện, quyền và giới hạn xác minh. |
| Sản phẩm | Hiện trạng, thay đổi cần duyệt, ảnh hưởng, giả thuyết rủi ro và tiêu chí kiểm tra hiện trạng. |
| Quản trị | Quyền, phạm vi bản ghi, ngoại lệ và cách thử không mở rộng đặc quyền. |
| Tư vấn bán hàng | Mục tiêu, dữ liệu mẫu, thao tác, lời thoại và điều kiện áp dụng. |
| Triển khai | Chuẩn bị, thao tác, tiêu chí đạt và không đạt, đối chiếu và bàn giao. |
| Điều hành | Chỉ số, rủi ro, điều kiện ghi nhận và cách kiểm soát. |
| AI Agent | Dữ kiện, phạm vi, trạng thái, điều kiện có nguồn và yêu cầu còn thiếu. |

Định dạng mới dùng dữ kiện của `RoleFactBundle` trong `deliverable.ts`. Gắn loại đầu ra ở `request-plan.ts`, cập nhật hợp đồng và thêm kiểm tra đổi vai trò, giữ nguyên nguồn. Các bước thực hiện được trích thận trọng từ tài liệu hoặc hồ sơ đã rà. Khi chỉ có hướng dẫn chung, cần xác minh kết quả trước khi nghiệm thu. Khuyến nghị kiểm soát trong `impact.ts` là giả thuyết để xem xét.
