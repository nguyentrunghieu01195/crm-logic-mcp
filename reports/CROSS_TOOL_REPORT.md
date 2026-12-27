# Kiểm tra công cụ MCP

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

Mỗi công cụ có một ca hợp đồng trực tiếp. Điểm 100 nghĩa là qua ca đó. Các tham số và điều kiện chấp nhận ở evaluation/contracts.mjs. Kiểm tra riêng 44 tổ hợp vai trò và tình huống, truy vấn cũ và các cặp gọi công cụ. Chưa có ma trận mọi tổ hợp tham số cho từng công cụ.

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

legacy kiểm tra lời gọi search_qa chỉ truyền query và limit trên cặp có phép đối chiếu. native so sánh JSON văn bản và structuredContent theo giá trị. markdown đo cùng nội dung qua văn bản có nguồn. Dấu — là không có cặp đo. Không suy ra chất lượng ứng dụng AI từ các kiểm tra này.

| Hạng mục ngoài các bộ đo | Tình trạng | Giới hạn |
| --- | --- | --- |
| Nguồn kỹ thuật nội bộ theo danh tính | BLOCKED | Chưa có phiên cấp quyền riêng và bộ bằng chứng được phép công bố. |
| Câu trả lời cuối của ứng dụng AI | UNVERIFIED | Chỉ đo máy chủ, dữ liệu cấu trúc và văn bản MCP. |
| Triển khai Vercel và phiên bản đang chạy | UNVERIFIED | Đối chiếu cấu hình và truy vết tệp cục bộ. |
| Số token của mô hình | UNVERIFIED | Không gọi mô hình trong phép đo. |
| Thực thi ca UAT trên dữ liệu doanh nghiệp | UNVERIFIED | Các ca sinh ra chưa chạy trên sản phẩm. |
