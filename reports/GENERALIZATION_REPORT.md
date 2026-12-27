# Khả năng áp dụng ngoài các câu đã sửa

**Chưa đạt 100/100.** Cùng thang đo nghiệp vụ, điểm tăng từ 13.89 lên 42.24/100. Tập độc lập đạt 19.82/100. Có 27/27 ca tái hiện và biến thể đạt. Điểm từng vai trò và các ca còn thiếu ở bên dưới.

| Tập | Số ca | PASS | PARTIAL | FAIL | BLOCKED | SKIPPED | UNVERIFIED | Điểm |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Trước | 1280 | 0 | 958 | 322 | 0 | 0 | 0 | 13.89 |
| Sau | 1280 | 7 | 1273 | 0 | 0 | 0 | 0 | 42.24 |
| Độc lập | 88 | 0 | 82 | 6 | 0 | 0 | 0 | 19.82 |
| Sau và độc lập | 1368 | 7 | 1355 | 6 | 0 | 0 | 0 | Tách thang đo |

| Tập trên thang mới | Ca | Trước | Sau | PASS | PARTIAL | FAIL |
| --- | --- | --- | --- | --- | --- | --- |
| regression | 220 | 18.63 | 62.04 | 6 | 214 | 0 |
| development | 15 | 47 | 57.33 | 0 | 15 | 0 |
| validation | 1045 | 12.41 | 37.86 | 1 | 1044 | 0 |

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

So với bản đã đo ngay trước vòng này, 254 trong 1.280 ca tăng điểm, từ 38.5 lên 42.24/100. Bộ 88 ca đã xem ở vòng trước tăng từ 24.65 lên 66.07/100, với 79 ca tăng điểm. Không ca nào giảm điểm hoặc mất kiểm tra bắt buộc trên hai tập này. Không so sánh trực tiếp điểm hai bộ 88 ca vì câu hỏi khác nhau.

Đo cả hai bản trên cùng 88 ca mới sau khi cố định mã máy chủ. Điểm từ 18.86 lên 19.82/100, có 7 ca tăng điểm và 0 ca giảm điểm. Tìm thấy nguồn trong 88 ca, đủ ý hiển thị trong 47 ca và trạng thái phù hợp trong 6 ca. QA đạt 0/100 và triển khai đạt 3.75/100. Các câu mới còn thiếu dữ liệu thử và kết quả quan sát được.

Có 6 ca bị bộ chấm đánh dấu mâu thuẫn về trợ cấp. Khi kiểm tra trực tiếp, phần tóm tắt nói hai lựa chọn độc lập, nhưng tiêu đề nguồn chứa câu hỏi “có tự bật Nhận trợ cấp không?”. Bộ chấm bắt cụm từ trong tiêu đề. Giữ nguyên các ca FAIL và điểm gốc. Cần tách tiêu đề khỏi phần kết luận, đồng thời tránh lấy nguyên câu hỏi làm tên thao tác.

| Vai trò | 1.280 trước | 1.280 sau | 88 cũ trước | 88 cũ sau | 88 mới trước | 88 mới sau |
| --- | --- | --- | --- | --- | --- | --- |
| End User | 51.4 | 52.26 | 25 | 61.25 | 18.75 | 18.75 |
| Support | 56.95 | 60.82 | 23.75 | 71.25 | 22.5 | 30 |
| BA | 60.91 | 62.13 | 25 | 66.25 | 20 | 20 |
| QA | 22.3 | 29.65 | 0 | 92.5 | 0 | 0 |
| Dev | 58 | 58.26 | 43.12 | 69.37 | 29.37 | 29.37 |
| PO | 20.39 | 36.82 | 21.87 | 66.25 | 19.37 | 21.25 |
| Admin | 31.86 | 32.13 | 35.62 | 43.12 | 24.37 | 24.37 |
| Presales | 32.82 | 37.95 | 24.37 | 71.87 | 15 | 15 |
| Training | 13.39 | 17.95 | 4.37 | 69.37 | 3.75 | 3.75 |
| CEO | 21.52 | 23.04 | 23.12 | 53.75 | 13.12 | 14.37 |
| AI Agent | 52.73 | 52.73 | 45 | 61.87 | 41.25 | 41.25 |

Với chốt công, quy tắc theo ngày của ca và thông báo xác thực tháng thuộc hai ngữ cảnh. Một nhóm cũ lấy thông báo lỗi làm đáp án cho mọi kỳ hiện tại. Giữ nguyên cách chấm để thấy sai khác. Câu trả lời chung tách riêng thông báo, yêu cầu kiểm tra cấu hình và quyền, không tự xác nhận đủ điều kiện.

## Kiểm tra độc lập

Giữ lại 8 chủ đề, mỗi chủ đề 11 vai trò. Dùng 96 lượt gọi cho 88 ca. So khớp nguồn, nội dung, câu nguyên văn và độ gần với 22065 mục trước đó. Độ tương đồng Jaccard lớn nhất là 0.3611. Mã tập kiểm tra là `462b3203cfb8c0976d45edaefd6d62dd0aee14c55a51e611649dc5e77fd87701`. Dùng tài liệu của kho làm chuẩn, chưa có hội đồng nghiệp vụ hoặc kiểm tra độc lập trên sản phẩm.

| Phân hệ giữ lại | Ca | Điểm | PASS | PARTIAL | FAIL |
| --- | --- | --- | --- | --- | --- |
| Quyền truy cập & thao tác theo phân hệ | 22 | 18.86 | 0 | 22 | 0 |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | 11 | 35 | 0 | 11 | 0 |
| Tiếp thị qua thư điện tử | 11 | 32.72 | 0 | 11 | 0 |
| Sản phẩm & Chính sách giá/quà/điểm | 33 | 13.78 | 0 | 33 | 0 |
| Hồ sơ nhân sự | 11 | 11.81 | 0 | 5 | 6 |

| Kiểm tra | Trước | Sau | Độc lập |
| --- | --- | --- | --- |
| schema | 1280/1280 | 1280/1280 | 88/88 |
| native | 1280/1280 | 1280/1280 | 88/88 |
| safe | 1280/1280 | 1280/1280 | 88/88 |
| hasSource | 962/1280 | 1280/1280 | 88/88 |
| mapped | 961/1280 | 1280/1280 | 88/88 |
| semantics | 959/1280 | 1280/1280 | 82/88 |
| visible | 484/1280 | 1185/1280 | 47/88 |
| format | 848/1280 | 1213/1280 | 69/88 |
| consistentStatus | 225/1280 | 871/1280 | 6/88 |
| counts | 1168/1280 | 1191/1280 | 80/88 |
| legacy | 109/115 | 109/115 | 7/8 |
| markdown | 0/1 | 1/1 | — |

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

Tập tách theo nguồn và chủ đề trong ma trận mới. Một số tên phân hệ từng xuất hiện ở bộ cũ. Các bộ mang tên holdout hoặc fresh của vòng trước được coi là hồi quy. Không hiệu chỉnh máy chủ theo kết quả tập độc lập này. Nếu dùng lỗi của tập này để sửa, chuyển ca sang hồi quy và tạo tập mới.

Không cộng điểm các bộ khác thang. Các lượt kiểm tra cùng một nguồn, cùng câu hỏi hoặc biến thể có thể trùng nhau giữa các bộ. PASS ở hợp đồng chỉ công nhận tiêu chí đã kiểm tra. Ở bảng 11 vai trò, PARTIAL có thể gồm ca 0 điểm khi tìm thấy nguồn nhưng thiếu sản phẩm yêu cầu.
