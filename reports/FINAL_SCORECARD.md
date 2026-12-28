# Getfly CRM v6 · Kết quả kiểm chứng

> Đây là kết quả của vòng trước. Xem [kết quả QA và UAT mới nhất trên 52 phân hệ](QA_UAT_ROUND_10.md). Bộ 88 câu độc lập của vòng này đã chuyển thành bộ hồi quy.

**Chưa đạt 100/100.** Cùng thang đo nghiệp vụ, điểm tăng từ 13.89 lên 42.24/100. Tập độc lập đạt 19.82/100. Có 27/27 ca tái hiện và biến thể đạt. Điểm từng vai trò và các ca còn thiếu ở bên dưới.

## Riêng vòng cải thiện mới nhất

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

Xem [báo cáo vòng cải thiện](ITERATION_REPORT.md) cho từng nguyên nhân, ca kiểm tra và giới hạn xác minh.

## So sánh với bản gốc trong Git

Bản gốc `70c9b8988d7eb667bd93a4cee8e78610dfe1e162`. HEAD khi đo `70c9b8988d7eb667bd93a4cee8e78610dfe1e162`. Phần sửa đang ở thư mục làm việc, chưa tạo commit. Dấu SHA-256 của nhóm tệp máy chủ đã chạy là `0423eeb8f206710566b0859f1a08d957452f89877452f300acd3ad09bba55619`. Kho tiếng Việt 3.0.0 tạo lúc 2026-12-25T07:53:29.640Z.

52 phân hệ, 221 chức năng theo danh mục và 156 mục bổ sung suy ra từ thực thể, tổng cộng 377 mục cần rà. Có 339 quy tắc gồm 271 kiểm tra dữ liệu, 31 điều kiện và 37 công thức. Kiểm kê riêng 857 quy tắc quyền, 142 tài liệu gồm 141 cẩm nang, 6129 cặp hỏi đáp và 25 công cụ.

## Kết quả chính

| Tập | Số ca | PASS | PARTIAL | FAIL | BLOCKED | SKIPPED | UNVERIFIED | Điểm |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Trước | 1280 | 0 | 958 | 322 | 0 | 0 | 0 | 13.89 |
| Sau | 1280 | 7 | 1273 | 0 | 0 | 0 | 0 | 42.24 |
| Độc lập | 88 | 0 | 82 | 6 | 0 | 0 | 0 | 19.82 |
| Sau và độc lập | 1368 | 7 | 1355 | 6 | 0 | 0 | 0 | Tách thang đo |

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

| Phạm vi | Lượt | PASS | PARTIAL | FAIL | BLOCKED | SKIPPED | UNVERIFIED |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Các bộ có mã ca, tính cả độc lập | 22479 | 20092 | 2069 | 318 | 0 | 0 | 0 |

Tổng lượt trên đếm từng ca trong các bộ được liệt kê ở bảng hồi quy, cộng 88 ca hồi quy từ tập cũ và 88 ca độc lập mới. Số lượt không phải số câu duy nhất. Các bộ kiểm tra theo nhật ký, phép tính, kiểm tra hạ tầng và kiểm tra lại cùng nhóm không cộng thêm vào đây. Không dùng tổng lượt để tính một điểm chung.

## Kết quả từng bộ

| Phép đo | PASS trước | PASS sau | PARTIAL sau | FAIL sau | Ca lỗi mới | Hết FAIL | Mới PASS | Mất PASS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bộ 10.000 | 9994 | 9993 | 0 | 7 | 1 | 0 | 0 | 1 |
| Truy xuất 5.000 | 4805 | 4959 | 0 | 41 | 0 | 154 | 154 | 0 |
| Nâng cao | 1847 | 1994 | 29 | 154 | 0 | 11 | 147 | 0 |
| Xác nhận cũ | 1308 | 1360 | 301 | 99 | 0 | 0 | 52 | 0 |
| Bộ mới của vòng trước | 1299 | 1445 | 304 | 11 | 0 | 110 | 146 | 0 |
| Tình huống và biến thể | 56 | 56 | 0 | 0 | — | — | — | — |
| Kịch bản | 44 | 44 | 0 | 0 | — | — | — | — |
| Hướng dẫn phân hệ | 52 | 52 | 0 | 0 | — | — | — | — |
| Chưa gặp vòng trước | 11 | 11 | 0 | 0 | — | — | — | — |
| Độc lập vòng trước | 22 | 22 | 0 | 0 | — | — | — | — |
| Bất biến | 33 | 33 | 0 | 0 | — | — | — | — |
| Thử thách | 12 | 12 | 0 | 0 | — | — | — | — |
| Tái hiện và mở rộng | 1 | 27 | 0 | 0 | 0 | 26 | 26 | 0 |
| Hợp đồng công cụ | 25 | 25 | 0 | 0 | — | — | — | — |
| Hợp đồng vai trò | 44 | 44 | 0 | 0 | — | — | — | — |
| Thang 11 vai trò | 0 | 7 | 1273 | 0 | 0 | 322 | 7 | 0 |

| Tập trên thang mới | Ca | Trước | Sau | PASS | PARTIAL | FAIL |
| --- | --- | --- | --- | --- | --- | --- |
| regression | 220 | 18.63 | 62.04 | 6 | 214 | 0 |
| development | 15 | 47 | 57.33 | 0 | 15 | 0 |
| validation | 1045 | 12.41 | 37.86 | 1 | 1044 | 0 |

Không cộng điểm các bộ khác thang. Các lượt kiểm tra cùng một nguồn, cùng câu hỏi hoặc biến thể có thể trùng nhau giữa các bộ. PASS ở hợp đồng chỉ công nhận tiêu chí đã kiểm tra. Ở bảng 11 vai trò, PARTIAL có thể gồm ca 0 điểm khi tìm thấy nguồn nhưng thiếu sản phẩm yêu cầu.

## Theo đầu ra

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

## Kiểm tra dữ liệu và trình bày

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

## Phân hệ

Mỗi phân hệ có ít nhất 5 câu cho từng vai trò. 32 phân hệ dùng ma trận 1.760 ca đã dùng trước đây. 19 phân hệ dùng 1.045 ca bổ sung. Phân hệ Chấm công dùng 55 ca hồi quy từ bộ độc lập cũ. Điểm độc lập mới được liệt kê riêng theo phân hệ có đo. Số đếm theo bộ đo chính mỗi dòng, không cộng trùng. Hai bộ dùng tiêu chí khác nhau nên không xếp hạng chung. Dấu — là chưa đo ở tập đó.

| Phân hệ | Bộ đo | Trước | Sau | Độc lập | Số ca | PASS | PARTIAL | FAIL |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Khách hàng & Liên hệ | Quy tắc cũ | 99.63 | 100 | — | 55 | 55 | 0 | 0 |
| Bảo mật thông tin khách hàng và dữ liệu nhạy cảm | Bổ sung | 7.54 | 35.18 | — | 55 | 0 | 55 | 0 |
| Chăm sóc khách hàng, hỗ trợ và bảo hành | Quy tắc cũ | 99.54 | 100 | — | 55 | 55 | 0 | 0 |
| Tổng đài điện thoại | Quy tắc cũ | 99.81 | 100 | — | 55 | 55 | 0 | 0 |
| Cài đặt CRM | Quy tắc cũ | 99.54 | 100 | — | 55 | 55 | 0 | 0 |
| Tiếp thị qua thư điện tử | Quy tắc cũ | 99.54 | 100 | 32.72 | 55 | 55 | 0 | 0 |
| Kho hàng & Xuất nhập tồn | Quy tắc cũ | 62.09 | 62.36 | — | 55 | 33 | 0 | 22 |
| Chiến dịch, cơ hội, tự động hóa và trang đích | Quy tắc cũ | 99.54 | 100 | — | 55 | 55 | 0 | 0 |
| Đơn hàng, Báo giá & Hợp đồng | Quy tắc cũ | 99.72 | 100 | — | 55 | 55 | 0 | 0 |
| Sản phẩm & Chính sách giá/quà/điểm | Quy tắc cũ | 99.9 | 100 | 13.78 | 55 | 55 | 0 | 0 |
| Tiếp thị qua tin nhắn | Quy tắc cũ | 99.54 | 100 | — | 55 | 55 | 0 | 0 |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | Quy tắc cũ | 43.36 | 43.54 | 35 | 55 | 22 | 0 | 33 |
| Zalo ZNS | Bổ sung | 15.63 | 36 | — | 55 | 0 | 55 | 0 |
| Khảo sát / Bình chọn nội bộ | Bổ sung | 16.18 | 36 | — | 55 | 0 | 55 | 0 |
| Cài đặt chung & Tích hợp | Quy tắc cũ | 99.54 | 100 | — | 55 | 55 | 0 | 0 |
| Google Sheets | Bổ sung | 14 | 38.72 | — | 55 | 0 | 55 | 0 |
| KiotViet | Bổ sung | 19.81 | 36.09 | — | 55 | 0 | 55 | 0 |
| KiotViet Salon | Bổ sung | 15.09 | 35.36 | — | 55 | 0 | 55 | 0 |
| Phòng ban & Sơ đồ tổ chức | Quy tắc cũ | 99.72 | 100 | — | 55 | 55 | 0 | 0 |
| Thảo luận & Bình luận | Bổ sung | 15.81 | 35.45 | — | 55 | 0 | 55 | 0 |
| Phân quyền & Xác thực tài khoản | Quy tắc cũ | 99.72 | 100 | — | 55 | 55 | 0 | 0 |
| Người dùng / Nhân viên | Quy tắc cũ | 80.9 | 81.18 | — | 55 | 44 | 0 | 11 |
| Hạch toán & Báo cáo tài chính | Quy tắc cũ | 99.54 | 100 | — | 55 | 55 | 0 | 0 |
| Ngân sách | Bổ sung | 12.09 | 33.54 | — | 55 | 0 | 55 | 0 |
| Yêu cầu chi phí | Bổ sung | 10.72 | 34.81 | — | 55 | 0 | 55 | 0 |
| Quản lý Quỹ tiền | Bổ sung | 11.9 | 34.72 | — | 55 | 0 | 55 | 0 |
| Trao đổi trên Quỹ | Bổ sung | 3.81 | 50.72 | — | 55 | 0 | 55 | 0 |
| Phiếu thu, Phiếu chi & Chuyển quỹ | Quy tắc cũ | 99.72 | 100 | — | 55 | 55 | 0 | 0 |
| Công nợ phải thu / phải trả | Bổ sung | 13.09 | 37.18 | — | 55 | 0 | 55 | 0 |
| Hồ sơ nhân sự | Quy tắc cũ | 99.54 | 100 | 11.81 | 55 | 55 | 0 | 0 |
| Hợp đồng lao động | Bổ sung | 12 | 35.18 | — | 55 | 0 | 55 | 0 |
| Sự cố nhân sự | Quy tắc cũ | 80.81 | 81.18 | — | 55 | 44 | 0 | 11 |
| Bảo hiểm nhân sự | Quy tắc cũ | 99.72 | 100 | — | 55 | 55 | 0 | 0 |
| Đơn từ & Phê duyệt nhân sự | Quy tắc cũ | 99.63 | 100 | — | 55 | 55 | 0 | 0 |
| Bảng lương & Tính lương | Quy tắc cũ | 81.09 | 81.18 | — | 55 | 44 | 0 | 11 |
| Tạm ứng lương | Quy tắc cũ | 99.54 | 100 | — | 55 | 55 | 0 | 0 |
| Nhật ký truy cập dữ liệu nhạy cảm HRM | Bổ sung | 10.9 | 40.63 | — | 55 | 0 | 55 | 0 |
| Cài đặt nhân sự | Quy tắc cũ | 80.9 | 81.18 | — | 55 | 44 | 0 | 11 |
| Thuế thu nhập cá nhân | Quy tắc cũ | 99.54 | 100 | — | 55 | 55 | 0 | 0 |
| Phúc lợi & Khen thưởng | Bổ sung | 15.09 | 44.36 | — | 55 | 1 | 54 | 0 |
| Chấm công | Hồi quy 88 ca cũ | — | 61.81 | — | 55 | 5 | 50 | 0 |
| Cài đặt tiêu chí KPI | Bổ sung | 8.63 | 40.81 | — | 55 | 0 | 55 | 0 |
| Nhóm chỉ tiêu KPI | Bổ sung | 4 | 37.18 | — | 55 | 0 | 55 | 0 |
| nhóm chỉ tiêu danh mục | Quy tắc cũ | 99.54 | 100 | — | 55 | 55 | 0 | 0 |
| Phiếu giao KPI | Bổ sung | 12.36 | 42 | — | 55 | 0 | 55 | 0 |
| Tính toán chỉ số KPI | Bổ sung | 17.18 | 35.36 | — | 55 | 0 | 55 | 0 |
| Cấu hình KPI | Quy tắc cũ | 39.81 | 40 | — | 55 | 22 | 0 | 33 |
| Cài đặt KPI | Quy tắc cũ | 99.54 | 100 | — | 55 | 55 | 0 | 0 |
| Lịch đi tuyến & Check-in điểm bán | Quy tắc cũ | 40 | 60 | — | 55 | 33 | 0 | 22 |
| Quyền truy cập & thao tác theo phân hệ | Quy tắc cũ | 99.72 | 100 | 18.86 | 55 | 55 | 0 | 0 |
| Quản lý Dự án | Quy tắc cũ | 99.63 | 100 | — | 55 | 55 | 0 | 0 |
| Quản lý Công việc | Quy tắc cũ | 99.81 | 100 | — | 55 | 55 | 0 | 0 |

## Công cụ MCP

Điểm mỗi công cụ chỉ áp dụng cho ca hợp đồng đã chạy. Kiểm tra chéo và phạm vi đo nằm trong [báo cáo công cụ](CROSS_TOOL_REPORT.md).

| Công cụ | Trước | Sau | Ca hợp đồng |
| --- | --- | --- | --- |
| ask_business_permission | 100 | 100 | PASS |
| ask_business_rules | 100 | 100 | PASS |
| search_logic | 100 | 100 | PASS |
| get_system_overview | 100 | 100 | PASS |
| list_modules | 100 | 100 | PASS |
| get_module_guide | 100 | 100 | PASS |
| search_statuses | 100 | 100 | PASS |
| search_data_fields | 100 | 100 | PASS |
| search_automations | 100 | 100 | PASS |
| search_screens | 100 | 100 | PASS |
| search_docs | 100 | 100 | PASS |
| read_doc | 100 | 100 | PASS |
| get_recent_changes | 100 | 100 | PASS |
| ask_troubleshooting | 100 | 100 | PASS |
| ask_system_setting | 100 | 100 | PASS |
| ask_lifecycle | 100 | 100 | PASS |
| ask_creation_sources | 100 | 100 | PASS |
| search_qa | 100 | 100 | PASS |
| explain_business_impact | 100 | 100 | PASS |
| get_knowledge_quality | 100 | 100 | PASS |
| get_benchmark_summary | 100 | 100 | PASS |
| get_coverage_report | 100 | 100 | PASS |
| get_data_freshness | 100 | 100 | PASS |
| get_knowledge_gaps | 100 | 100 | PASS |
| ask_universal_intelligence | 100 | 100 | PASS |

## Lỗi đã xử lý

| Mã ca | Nguyên nhân | Phạm vi | Cơ chế xử lý | Trước | Sau |
| --- | --- | --- | --- | --- | --- |
| 01-metric | Tách chỉ số đọc và tạo mới | Khách hàng, nhập tệp, tích hợp | Tách dòng chờ, trùng, lỗi và hồ sơ mới. Đối soát theo mã khách. | FAIL | PASS |
| 02-version | Sai phiên bản khi lập UAT | Tích hợp, KPI | Lọc phạm vi trước khi tạo tiêu chí. Chưa biết phiên bản thì báo thiếu. | FAIL | PASS |
| 03-boundary | Sai số ca hoặc mốc chốt | Quỹ, công nợ, báo cáo | Dùng miền ngày hoặc thời điểm và dấu thu chi. Chọn đúng mốc và số ca. | FAIL | PASS |
| 04-uat | Lấy điều kiện làm kết quả | Đơn hàng, kho, quy trình | Tách trạng thái đầu, thao tác, kết quả sau và điều kiện không đạt. | FAIL | PASS |
| 05-comparison | Bảng thiếu cột hoặc phạm vi | Công việc, phiên bản, chỉ số | Tách cột, xác định nguồn riêng và giữ ô chưa biết. | FAIL | PASS |
| 06-demo | Bỏ bước phân công sau | Công việc, demo nhiều bước | Lập mục tiêu thành phần, đối chiếu quyền sửa, thao tác và bước kiểm tra. | FAIL | PASS |
| 07-developer | Lẫn quyền kỹ thuật với nghiệp vụ | Mọi phân hệ | Tách mã tài liệu, mã quy tắc và quyền đọc. Không nâng quyền qua vai trò. | FAIL | PASS |
| 08-copy | Tin gửi khách lẫn hướng dẫn khác | Hỗ trợ, tích hợp | Tách lời nhắn theo kênh và phạm vi khỏi ghi chú nội bộ. | FAIL | PASS |
| 09-impact | Thiếu tác động thay đổi | Sản phẩm, công việc, KPI | Nối nguồn về mẫu, báo cáo, người liên quan và giả thuyết phải kiểm tra. | FAIL | PASS |
| 10-contract | Điều kiện không phân loại | JSON, quyền và vòng đời | Tách điều kiện cần, cho phép, chặn, ngoại lệ, giá trị chưa biết và nguồn. | FAIL | PASS |
| 11-return | Nhầm hủy hóa đơn với trả hàng | KiotViet, đơn, kho, công nợ | Tách kênh bán lẻ và Salon. Báo thiếu bằng chứng cho nghiệp vụ trả hàng riêng. | FAIL | PASS |

## Lỗi còn lại và giới hạn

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

Để đạt 100, từng vai trò phải có đầu ra đúng nghiệp vụ và đủ bước, từng điều kiện và kết quả phải có nguồn, không có ca sai, thiếu hoặc chưa xác minh. Cần kiểm tra quyền nội bộ trên phiên hợp lệ, thực thi nghiệm thu trên dữ liệu mẫu kiểm soát, đối chiếu mã nguồn cùng phiên bản và chấm độc lập đầu ra ứng dụng AI.

## Xây dựng và kiểm tra

Kiểm tra kiểu và tạo bản dựng thành công cho cả hai bản. Các bộ theo nhật ký chạy với HTTP trong bộ nhớ. Không cộng kiểm tra lặp vào tổng.

| Bộ kiểm tra | Trước | Sau |
| --- | --- | --- |
| regression-suite | 155 | 155 |
| security-e2e-test | 11 | 11 |
| formula-check | 37 | 37 |
| knowledge-reload-test | 1 | 1 |
| smoke-test | 1473 | 1473 |

| Kiểm tra bổ sung | Đạt |
| --- | --- |
| Ngữ nghĩa và thay đổi ngữ cảnh | 25 |
| Tích hợp KiotViet | 8 |
| Kiểm kê và khôi phục | 10 |
| Bộ chấm và phân tách dữ liệu | 4 |

| Tập | Đúng đầu | Trong ba đầu | Ngoài phạm vi | MRR |
| --- | --- | --- | --- | --- |
| Trước 550 | 495/500 | 500/500 | 50/50 | 0.995 |
| Trước 100 | 90/90 | 90/90 | 10/10 | 1 |
| Sau 550 | 495/500 | 500/500 | 50/50 | 0.995 |
| Sau 100 | 90/90 | 90/90 | 10/10 | 1 |

## Hiệu năng

| Chỉ số | Trước | Sau |
| --- | --- | --- |
| Khởi động và câu đầu (ms) | 3586.67 | 3561.6 |
| P50 / P95 / P99 (ms) | 1.73 / 59.34 / 121.07 | 2.41 / 62.37 / 131.84 |
| Truy xuất riêng P50 / P95 / P99 (ms) | 0.32 / 64.63 / 128.16 | 0.36 / 62.02 / 125.2 |
| Kích thước JSON P50 / P95 / P99 (byte) | 10874 / 14247 / 15550 | 13124 / 17162 / 18097 |
| Số lượt tuần tự | 124 | 124 |
| Lượt mỗi giây | 132.59 | 124.84 |
| Lỗi tuần tự | 0 | 0 |
| 10 lượt đồng thời (ms) | 18.99 | 23.64 |
| Lỗi đồng thời | 0 | 0 |
| RSS đỉnh (MiB) | 436.79 | 436.17 |
| Nạp các chỉ mục chính (ms) | 223.2 | 201.83 |
| Kích thước chỉ mục khi ghi JSON (byte) | 6778457 | 6778457 |
| Tệp tri thức | 262 | 262 |
| Dung lượng tri thức (byte) | 8331320 | 8331320 |

Xem [đo hiệu năng](PERFORMANCE_REPORT.md) và [kiểm kê nguồn](EVIDENCE_COVERAGE.md).

## Cách chạy lại

~~~sh
npm run typecheck && npm run build
npm run test:intelligence
npm run advanced:gate
npm run benchmark:universal -- 70c9b8988d7eb667bd93a4cee8e78610dfe1e162
~~~

Lệnh cuối tạo thư mục tạm, dựng bản gốc từ Git, dùng cùng bộ đánh giá cho hai bản, chạy tập độc lập và cập nhật báo cáo. Dùng Node 22 hoặc mới hơn với thư viện đã cài từ tệp khóa. Kết quả chi tiết nằm ở [JSON](BENCHMARK_RESULTS.json) và [các ca đã chấm](universal-results.jsonl.gz).

## Tệp thay đổi

- `.github/workflows/ci.yml`
- `.gitignore`
- `README.md`
- `dist/src/mcp/comparison.js`
- `dist/src/mcp/conditions.js`
- `dist/src/mcp/deliverable.js`
- `dist/src/mcp/document-models.js`
- `dist/src/mcp/document-procedure.js`
- `dist/src/mcp/fact-catalog.js`
- `dist/src/mcp/fact-profile.js`
- `dist/src/mcp/impact.js`
- `dist/src/mcp/integration-facts.js`
- `dist/src/mcp/operational-models.js`
- `dist/src/mcp/outcomes.js`
- `dist/src/mcp/presentation.js`
- `dist/src/mcp/projection-ledger.js`
- `dist/src/mcp/request-plan.js`
- `dist/src/mcp/requirements.js`
- `dist/src/mcp/reviewed-rules.js`
- `dist/src/mcp/role-response-engine.js`
- `dist/src/mcp/rule-examples.js`
- `dist/src/mcp/scoped-knowledge.js`
- `dist/src/mcp/semantic.js`
- `dist/src/mcp/server.js`
- `dist/src/mcp/structured-output.js`
- `dist/src/mcp/test-case-generator.js`
- `docs/architecture/AUDIENCE_ENGINE.md`
- `docs/architecture/BUSINESS_FACT_MODEL.md`
- `docs/architecture/BUSINESS_INTELLIGENCE_PIPELINE.md`
- `docs/architecture/MCP_OUTPUT_CONTRACT.md`
- `docs/architecture/RETRIEVAL_ENGINE.md`
- `docs/architecture/SEMANTIC_VALIDATION.md`
- `evaluation/inventory-universal.mjs`
- `evaluation/inventory-universal.test.mjs`
- `package-lock.json`
- `package.json`
- `reports/AUDIENCE_SCORECARD.md`
- `reports/BASELINE_REPORT.md`
- `reports/BENCHMARK_RESULTS.json`
- `reports/CROSS_AUDIENCE_REPORT.md`
- `reports/CROSS_MODULE_REPORT.md`
- `reports/CROSS_TOOL_REPORT.md`
- `reports/EVIDENCE_COVERAGE.md`
- `reports/FEATURE_COVERAGE_MATRIX.md`
- `reports/FINAL_SCORECARD.md`
- `reports/GENERALIZATION_REPORT.md`
- `reports/INTEGRATION_AUDIT.md`
- `reports/ITERATION_REPORT.md`
- `reports/KNOWLEDGE_GAPS.md`
- `reports/MODULE_COVERAGE_MATRIX.md`
- `reports/PERFORMANCE_REPORT.md`
- `reports/REGRESSION_REPORT.md`
- `reports/ROOT_CAUSE_ANALYSIS.md`
- `reports/UNRESOLVED_ISSUES.md`
- `reports/VERSION_ISOLATION_REPORT.md`
- `reports/coverage-universal.json`
- `reports/response.schema.json`
- `reports/universal-results.jsonl.gz`
- `src/mcp/comparison.ts`
- `src/mcp/conditions.ts`
- `src/mcp/deliverable.ts`
- `src/mcp/document-models.ts`
- `src/mcp/document-procedure.ts`
- `src/mcp/fact-catalog.ts`
- `src/mcp/fact-profile.ts`
- `src/mcp/impact.ts`
- `src/mcp/integration-facts.ts`
- `src/mcp/operational-models.ts`
- `src/mcp/outcomes.ts`
- `src/mcp/presentation.ts`
- `src/mcp/projection-ledger.ts`
- `src/mcp/request-plan.ts`
- `src/mcp/requirements.ts`
- `src/mcp/reviewed-rules.ts`
- `src/mcp/role-response-engine.ts`
- `src/mcp/rule-examples.ts`
- `src/mcp/scoped-knowledge.ts`
- `src/mcp/semantic.ts`
- `src/mcp/server.ts`
- `src/mcp/structured-output.ts`
- `src/mcp/test-case-generator.ts`
- `tests/integrations/kiotviet.test.mjs`
- `tests/intelligence/ci.mjs`
- `tests/intelligence/footprint.mjs`
- `tests/intelligence/gate.mjs`
- `tests/intelligence/iteration-baseline.json.gz`
- `tests/intelligence/iteration.mjs`
- `tests/intelligence/measure.sh`
- `tests/intelligence/regression.mjs`
- `tests/intelligence/replay.sh`
- `tests/intelligence/report.mjs`
- `tests/intelligence/semantics.mjs`
- `tests/universal-eval/fixtures.mjs`
- `tests/universal-eval/holdout-reference.json.gz`
- `tests/universal-eval/holdout.mjs`
- `tests/universal-eval/isolation.mjs`
- `tests/universal-eval/modules.mjs`
- `tests/universal-eval/previous.mjs`
- `tests/universal-eval/regression.mjs`
- `tests/universal-eval/run.mjs`
- `tests/universal-eval/scoring.mjs`
- `tests/universal-eval/scoring.test.mjs`
