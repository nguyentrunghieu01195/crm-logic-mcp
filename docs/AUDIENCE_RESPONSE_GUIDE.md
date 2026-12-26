# Trình bày theo 11 nhóm người dùng

Giữ nguyên trạng thái, điều kiện, ngoại lệ, quyền và ID bằng chứng. Độ dài lời giải thích có thể thay đổi. JSON dùng chung giới hạn trích dẫn cho mọi vai trò khi cùng tham số limit. Thông tin định hướng trong audience_guidance và đề xuất trong deliverable không bổ sung sự thật mới.

| Người dùng | audience | Dạng mặc định khi có căn cứ | Cách sử dụng |
|---|---|---|---|
| End User | end_user | steps | Đọc điều kiện trước, kiểm tra bước thực hiện và kết quả. |
| CSKH | support | support_message | Soạn phản hồi, xác nhận trạng thái, chuyển hỗ trợ với dữ liệu đã ẩn thông tin cá nhân. |
| BA | business_analyst | decision_table | Tách từng điều kiện chặn, kết quả hiện tại và phần chưa rõ. |
| QA | qa | test_cases | Kiểm tra dữ liệu đầu vào, bước tái hiện, nhánh dương và âm phù hợp bằng chứng. |
| Developer | developer | trace | Theo ID quy tắc, đối chiếu quyền và điều kiện. Không suy ra endpoint. |
| Product Owner | product_owner | acceptance_criteria | Phân biệt hiện trạng, thay đổi đề xuất, tiêu chí và câu hỏi mở. |
| Admin | administrator | checklist | Xác nhận phạm vi quyền, cấu hình ban đầu và tài khoản thử. |
| Presales | presales | demo | Dùng dữ liệu mẫu, nêu giới hạn tính năng, tránh hứa kết quả chưa kiểm chứng. |
| Implementation | implementation | uat | Chuẩn bị dữ liệu, nghiệm thu tình huống, ghi nhận sai khác. |
| Executive | executive | executive_summary | Tóm tắt điều kiện và kiểm soát, không suy ra thiệt hại. |
| AI Agent | ai_agent | json | Đọc status, claims, evidence, missing_information và warnings trước khi trả lời. |

Mục tiêu thể hiện cụ thể như test_cases có thể ưu tiên hơn vai trò được khai báo. Tiếp theo xét audience, vai trò trong câu mới rồi vai trò của ngữ cảnh. Các tên cũ dạng chữ hoa vẫn được hỗ trợ. Người dùng chung có thể nhận văn bản cũ. Khi không đủ bằng chứng, ưu tiên hỏi lại hoặc nêu giới hạn, không bắt buộc dựng bảng cho đủ hình thức.

Bộ 400 câu chung qua 11 góc nhìn kiểm tra chữ ký dữ kiện và phần trình bày. Một nửa dùng tham số, một nửa khai báo trong câu. Thang điểm và giới hạn tại ../reports/AUDIENCE_SCORECARD.md. Cần thêm đánh giá mù với ít nhất một người thực hành mỗi nhóm trước khi công nhận chất lượng nghiệp vụ.
