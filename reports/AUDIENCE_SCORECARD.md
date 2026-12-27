# Điểm theo người sử dụng

**Chưa đạt 100/100.** Cùng thang đo nghiệp vụ, điểm tăng từ 13.89 lên 42.24/100. Tập độc lập đạt 19.82/100. Có 27/27 ca tái hiện và biến thể đạt. Điểm từng vai trò và các ca còn thiếu ở bên dưới.

Điểm trên thang 100. Before và After dùng cùng 1.280 ca. Holdout dùng 88 ca độc lập. Các cột đếm bao gồm 1.368 ca sau thay đổi, không cộng bản gốc. Tiêu chí chưa xác minh nhận 0 điểm và vẫn nằm trong mẫu số. Điểm cắt xuống hai chữ số thập phân.

| Audience | Before | After | Holdout | Pass | Fail | Blocked | Partial | Skipped | Unverified |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| End User | 19.06 | 52.26 | 18.75 | 0 | 0 | 0 | 136 | 0 | 0 |
| Support | 24.56 | 60.82 | 30 | 0 | 0 | 0 | 123 | 0 | 0 |
| BA | 17.39 | 62.13 | 20 | 0 | 0 | 0 | 123 | 0 | 0 |
| QA | 3.16 | 29.65 | 0 | 5 | 0 | 0 | 120 | 0 | 0 |
| Dev | 11.95 | 58.26 | 29.37 | 0 | 1 | 0 | 122 | 0 | 0 |
| PO | 6.21 | 36.82 | 21.25 | 0 | 1 | 0 | 122 | 0 | 0 |
| Admin | 13.82 | 32.13 | 24.37 | 0 | 0 | 0 | 123 | 0 | 0 |
| Presales | 17.13 | 37.95 | 15 | 0 | 1 | 0 | 122 | 0 | 0 |
| Training | 3.08 | 17.95 | 3.75 | 2 | 1 | 0 | 120 | 0 | 0 |
| CEO | 2.6 | 23.04 | 14.37 | 0 | 1 | 0 | 122 | 0 | 0 |
| AI Agent | 33.39 | 52.73 | 41.25 | 0 | 1 | 0 | 122 | 0 | 0 |

| Vai trò | Ca độc lập | Đủ ý hiển thị | Đúng dạng | Trạng thái phù hợp | Tiêu chí chưa xác minh | Ca 0 điểm |
| --- | --- | --- | --- | --- | --- | --- |
| End User | 8 | 5 | 7 | 1 | Đường dẫn, Dễ hiểu | 3 |
| Support | 8 | 5 | 7 | 1 | Ngôn ngữ và bảo mật | 1 |
| BA | 8 | 5 | 5 | 0 | Quyền và validation, Liên phân hệ | 5 |
| QA | 8 | 0 | 0 | 0 | — | 8 |
| Dev | 8 | 4 | 7 | 1 | Phụ thuộc, API, Tham chiếu test | 2 |
| PO | 8 | 4 | 7 | 1 | Liên phân hệ | 2 |
| Admin | 8 | 5 | 7 | 1 | Quyền, Khôi phục | 1 |
| Presales | 8 | 4 | 7 | 0 | Lời thoại | 4 |
| Training | 8 | 4 | 7 | 0 | — | 2 |
| CEO | 8 | 4 | 7 | 0 | Ảnh hưởng, Tài chính | 4 |
| AI Agent | 8 | 7 | 8 | 1 | Kết luận, Xử lý lỗi | 1 |

Các tiêu chí thiếu xác minh được liệt kê khi ít nhất một ca không có chuẩn độc lập. Trạng thái phù hợp kiểm tra cả mức độ trả lời so với kỳ vọng. Điểm thấp ở đây có thể xuất phát từ việc máy chủ báo thiếu dữ liệu, kể cả khi đã lấy được đúng tài liệu.

## Theo dạng đầu ra

| Loại yêu cầu | Trước | Sau | Độc lập | Số ca sau | PASS | PARTIAL | FAIL |
| --- | --- | --- | --- | --- | --- | --- | --- |
| steps | 19.06 | 52.26 | 18.75 | 128 | 0 | 128 | 0 |
| support_message | 24.56 | 60.82 | 30 | 115 | 0 | 115 | 0 |
| decision_table | 17.67 | 63.21 | 26.66 | 112 | 0 | 112 | 0 |
| test_cases | 3.16 | 29.65 | 0 | 117 | 5 | 112 | 0 |
| trace | 11.95 | 58.26 | 29.37 | 115 | 0 | 115 | 0 |
| acceptance_criteria | 6.21 | 36.82 | 21.25 | 115 | 0 | 115 | 0 |
| checklist | 13.82 | 32.13 | 24.37 | 115 | 0 | 115 | 0 |
| demo | 17.13 | 37.95 | 15 | 115 | 0 | 115 | 0 |
| uat | 3.08 | 17.95 | 3.75 | 115 | 2 | 113 | 0 |
| executive_summary | 2.6 | 23.04 | 14.37 | 115 | 0 | 115 | 0 |
| json | 33.39 | 52.73 | 41.25 | 115 | 0 | 115 | 0 |
| comparison | 6.66 | 21.66 | 0 | 3 | 0 | 3 | 0 |

Không cộng điểm các bộ khác thang. Các lượt kiểm tra cùng một nguồn, cùng câu hỏi hoặc biến thể có thể trùng nhau giữa các bộ. PASS ở hợp đồng chỉ công nhận tiêu chí đã kiểm tra. Ở bảng 11 vai trò, PARTIAL có thể gồm ca 0 điểm khi tìm thấy nguồn nhưng thiếu sản phẩm yêu cầu.

## Tiêu chí và trọng số

| Vai trò | Tiêu chí và điểm |
| --- | --- |
| End User | Nghiệp vụ 25 · Tình huống 15 · Thao tác 20 · Đường dẫn 10 · Điều kiện 10 · Tự xử lý 10 · Dễ hiểu 10 |
| Support | Chẩn đoán 20 · Nguyên nhân 15 · Xử lý 20 · Mẫu trả lời 15 · Thứ tự 10 · Chuyển cấp 10 · Ngôn ngữ và bảo mật 10 |
| BA | Quy tắc 20 · Điều kiện 15 · Luồng 10 · Bảng 15 · Quyền và validation 10 · Liên phân hệ 10 · Nghiệm thu 10 · Truy vết 10 |
| QA | Kết quả 25 · Dữ liệu 15 · Điều kiện 10 · Các bước 15 · Biên 10 · Số lượng và loại 10 · Nguồn 10 · Trạng thái 5 |
| Dev | Nghiệp vụ 20 · Nguồn công khai 20 · Xử lý 15 · Phụ thuộc 10 · API 10 · Tham chiếu test 10 · Giới hạn 10 · Bảo mật 5 |
| PO | Hiện tại 15 · Thay đổi 15 · Đối tượng 10 · Liên phân hệ 15 · Rủi ro 15 · Phương án 10 · Nghiệm thu 15 · Giả định 5 |
| Admin | Quyền 20 · Phạm vi 15 · Đối tượng 10 · Điều kiện chặn 15 · Cấu hình 15 · Kiểm tra 10 · Khôi phục 5 · An toàn 10 |
| Presales | Nhu cầu 10 · Khả năng 20 · Giá trị 10 · Dữ liệu 10 · Kịch bản 20 · Kết quả 10 · Giới hạn 15 · Lời thoại 5 |
| Training | Điều kiện 10 · Cấu hình 15 · Dữ liệu 10 · Thực hành 15 · Kết quả 15 · UAT 20 · Ngoại lệ 10 · Bàn giao 5 |
| CEO | Vấn đề 20 · Kết luận 15 · Ảnh hưởng 15 · Tài chính 10 · Rủi ro 15 · Kiểm soát 10 · Hành động 10 · Minh bạch 5 |
| AI Agent | Schema 15 · Ngữ nghĩa 20 · Trường bắt buộc 15 · Điều kiện 15 · Bằng chứng 10 · Trạng thái 10 · Kết luận 5 · Xử lý lỗi 5 · Tương thích 5 |

Mỗi vai trò có 8 ca độc lập. Không đánh đồng điểm thấp với trả lời sai toàn bộ, hoặc coi điểm 0 do thiếu ca thử là đã đạt. Dữ liệu từng tiêu chí nằm trong [bản ghi nén](universal-results.jsonl.gz).
