# Đường cơ sở

Bản gốc `70c9b8988d7eb667bd93a4cee8e78610dfe1e162`. HEAD khi đo `70c9b8988d7eb667bd93a4cee8e78610dfe1e162`. Phần sửa đang ở thư mục làm việc, chưa tạo commit. Dấu SHA-256 của nhóm tệp máy chủ đã chạy là `0423eeb8f206710566b0859f1a08d957452f89877452f300acd3ad09bba55619`. Kho tiếng Việt 3.0.0 tạo lúc 2026-12-25T07:53:29.640Z.

52 phân hệ, 221 chức năng theo danh mục và 156 mục bổ sung suy ra từ thực thể, tổng cộng 377 mục cần rà. Có 339 quy tắc gồm 271 kiểm tra dữ liệu, 31 điều kiện và 37 công thức. Kiểm kê riêng 857 quy tắc quyền, 142 tài liệu gồm 141 cẩm nang, 6129 cặp hỏi đáp và 25 công cụ.

Tạo bản tách biệt từ Git, dùng cùng thư viện, cùng bộ chấm và cùng dấu nội dung kho hỏi đáp. Tạo bản dựng và kiểm tra kiểu thành công ở cả hai lần. Không tái sử dụng điểm mẫu bên ngoài làm kết quả đo cục bộ.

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
