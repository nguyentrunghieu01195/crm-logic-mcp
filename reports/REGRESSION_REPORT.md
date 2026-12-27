# So sánh hồi quy

Bản gốc `70c9b8988d7eb667bd93a4cee8e78610dfe1e162`. HEAD khi đo `70c9b8988d7eb667bd93a4cee8e78610dfe1e162`. Phần sửa đang ở thư mục làm việc, chưa tạo commit. Dấu SHA-256 của nhóm tệp máy chủ đã chạy là `0423eeb8f206710566b0859f1a08d957452f89877452f300acd3ad09bba55619`. Kho tiếng Việt 3.0.0 tạo lúc 2026-12-25T07:53:29.640Z.

| Phạm vi | Lượt | PASS | PARTIAL | FAIL | BLOCKED | SKIPPED | UNVERIFIED |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Các bộ có mã ca, tính cả độc lập | 22479 | 20092 | 2069 | 318 | 0 | 0 | 0 |

Tổng lượt trên đếm từng ca trong các bộ được liệt kê ở bảng hồi quy, cộng 88 ca hồi quy từ tập cũ và 88 ca độc lập mới. Số lượt không phải số câu duy nhất. Các bộ kiểm tra theo nhật ký, phép tính, kiểm tra hạ tầng và kiểm tra lại cùng nhóm không cộng thêm vào đây. Không dùng tổng lượt để tính một điểm chung.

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

| Ca | Công cụ | Trước | Sau | Trạng thái sau | Nguồn chính |
| --- | --- | --- | --- | --- | --- |
| 01-metric | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | vi-5578 |
| 02-version | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | vi-10076 |
| 03-boundary | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | fund.current.balance |
| 04-uat | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | order.cancel.sale |
| 05-comparison | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | vi-9515 |
| 06-demo | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | vi-9515 |
| 07-developer | ask_universal_intelligence | FAIL | PASS | PARTIAL_ANSWER | vi-9515 |
| 08-copy | ask_universal_intelligence | FAIL | PASS | — | — |
| 09-impact | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | vi-9515 |
| 10-contract | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | order.cancel.sale |
| 11-return | ask_universal_intelligence | FAIL | PASS | PARTIAL_ANSWER | kiot.invoice.returns |
| v2-ask_universal_intelligence | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | vi-10076 |
| v1-ask_universal_intelligence | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | vi-10076 |
| v2-search_qa | search_qa | FAIL | PASS | ANSWER_FOUND | vi-10076 |
| v1-search_qa | search_qa | FAIL | PASS | ANSWER_FOUND | vi-10076 |
| v2-search_logic | search_logic | FAIL | PASS | ANSWER_FOUND | vi-10076 |
| v1-search_logic | search_logic | FAIL | PASS | ANSWER_FOUND | vi-10076 |
| unknown-version | ask_universal_intelligence | FAIL | PASS | INSUFFICIENT_EVIDENCE | — |
| receipt | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | fund.current.balance |
| calendar | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | vi-9379 |
| screen | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | vi-9515 |
| actor | ask_universal_intelligence | FAIL | PASS | PARTIAL_ANSWER | order.cancel.sale |
| missing-stage | ask_universal_intelligence | FAIL | PASS | PARTIAL_ANSWER | vi-9515 |
| changed-version | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | vi-10076 |
| typed-count | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | order.cancel.sale |
| auth-history | ask_universal_intelligence | PASS | PASS | ACCESS_DENIED | — |
| permission-only | ask_universal_intelligence | FAIL | PASS | ANSWER_FOUND | order.cancel.sale |

Kiểm tra đối chiếu kho với mã sản phẩm (npm run test:knowledge) cho kết quả FAIL. Có 2 cảnh báo. Cần đối chiếu lại hai bản mã và các thành phần chưa tải trước khi phát hành.

## Lỗi và biến động

- Kiểm tra đối chiếu kho với mã sản phẩm (npm run test:knowledge) cho kết quả FAIL. Có 2 cảnh báo. Cần đối chiếu lại hai bản mã và các thành phần chưa tải trước khi phát hành.
- Đo cả hai bản trên cùng 88 ca mới sau khi cố định mã máy chủ. Điểm từ 18.86 lên 19.82/100, có 7 ca tăng điểm và 0 ca giảm điểm. Tìm thấy nguồn trong 88 ca, đủ ý hiển thị trong 47 ca và trạng thái phù hợp trong 6 ca. QA đạt 0/100 và triển khai đạt 3.75/100. Các câu mới còn thiếu dữ liệu thử và kết quả quan sát được.
- Có 6 ca bị bộ chấm đánh dấu mâu thuẫn về trợ cấp. Khi kiểm tra trực tiếp, phần tóm tắt nói hai lựa chọn độc lập, nhưng tiêu đề nguồn chứa câu hỏi “có tự bật Nhận trợ cấp không?”. Bộ chấm bắt cụm từ trong tiêu đề. Giữ nguyên các ca FAIL và điểm gốc. Cần tách tiêu đề khỏi phần kết luận, đồng thời tránh lấy nguyên câu hỏi làm tên thao tác.
- Nhóm thấp nhất trên tập sau thay đổi là Training với 17.95/100. Cần thêm tình huống có dữ liệu đầu vào, kết quả quan sát được và tác động đã kiểm chứng. Thang phụ thuộc vai trò còn 11.13 điểm chưa xác minh trung bình mỗi ca độc lập.
- Bộ 10.000 còn 7 lỗi. Mã ca gồm advanced-vi-5515, cross-vi-732, cross-vi-9359, cross-vi-6514, calculation-vi-705, cross-vi-9372, integration-vi-5991. Ca KPI yêu cầu trích nguyên văn cả nhánh V2 dù người dùng hỏi riêng V3. Giữ giới hạn phiên bản và ghi nhận ca không đạt. Các câu về kênh Excel, API và chứng từ liên kết cần đối chiếu thêm.
- Bộ truy xuất 5.000 còn 41 lỗi. Tập xác nhận cũ có 99 lỗi so với 99 trước thay đổi. Cần rà cả những ca giảm điểm. Danh sách mã cụ thể nằm trong từng mục diffs của tệp kết quả.
- Kho và bản mã sản phẩm tại chỗ chưa cùng phiên bản. Các cảnh báo kiểm kê là BE_STALE, BE_INCOMPLETE, FE_STALE, PERMISSION_REVIEW. Chưa xác minh tự động nhập kho, hoàn tiền hay điều chỉnh công nợ từ chứng từ trả hàng KiotViet riêng.
- Chưa có phiên nội bộ được xác thực để kiểm tra bằng chứng kỹ thuật riêng. Chưa đo văn bản cuối từ ứng dụng AI, số token qua dịch vụ mô hình, bản triển khai Vercel hay giao dịch thử trên CRM. Các mục này được báo riêng và không tính đạt.

Danh sách ca chuyển trạng thái trong [kết quả dạng máy đọc](BENCHMARK_RESULTS.json). Các ca từ FAIL sang PARTIAL được tính hết FAIL, chỉ chuyển hẳn sang PASS mới được tính mới PASS.

Bộ kiểm tra bắt buộc gồm kiểm tra mã, quyền, công thức, nạp lại kho, 1.473 câu, 550 và 100 truy vấn truy xuất. Hai tập truy xuất được chấm theo ngưỡng riêng. Phép tính độc lập dùng 12 ví dụ và 6 ca thời gian cho một công thức. Không coi việc tìm thấy 37 tài liệu công thức là thực thi chính xác 37 phép tính.

Trạng thái của các phép đo ngoài phạm vi

| Hạng mục ngoài các bộ đo | Tình trạng | Giới hạn |
| --- | --- | --- |
| Nguồn kỹ thuật nội bộ theo danh tính | BLOCKED | Chưa có phiên cấp quyền riêng và bộ bằng chứng được phép công bố. |
| Câu trả lời cuối của ứng dụng AI | UNVERIFIED | Chỉ đo máy chủ, dữ liệu cấu trúc và văn bản MCP. |
| Triển khai Vercel và phiên bản đang chạy | UNVERIFIED | Đối chiếu cấu hình và truy vết tệp cục bộ. |
| Số token của mô hình | UNVERIFIED | Không gọi mô hình trong phép đo. |
| Thực thi ca UAT trên dữ liệu doanh nghiệp | UNVERIFIED | Các ca sinh ra chưa chạy trên sản phẩm. |

~~~sh
npm run typecheck && npm run build
npm run test:intelligence
npm run advanced:gate
npm run benchmark:universal -- 70c9b8988d7eb667bd93a4cee8e78610dfe1e162
~~~
