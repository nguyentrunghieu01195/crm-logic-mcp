# Cô lập phiên bản, kênh và màn hình

| Ca | Trước | Sau | Nguồn chính |
| --- | --- | --- | --- |
| 02-version | FAIL | PASS | vi-10076 |
| 04-uat | FAIL | PASS | order.cancel.sale |
| 05-comparison | FAIL | PASS | vi-9515 |
| 08-copy | FAIL | PASS | — |
| 11-return | FAIL | PASS | kiot.invoice.returns |
| v2-ask_universal_intelligence | FAIL | PASS | vi-10076 |
| v1-ask_universal_intelligence | FAIL | PASS | vi-10076 |
| v2-search_qa | FAIL | PASS | vi-10076 |
| v1-search_qa | FAIL | PASS | vi-10076 |
| v2-search_logic | FAIL | PASS | vi-10076 |
| v1-search_logic | FAIL | PASS | vi-10076 |
| unknown-version | FAIL | PASS | — |
| calendar | FAIL | PASS | vi-9379 |
| screen | FAIL | PASS | vi-9515 |
| changed-version | FAIL | PASS | vi-10076 |

Các ca kiểm tra riêng việc chọn phiên bản, chuyển ở lượt sau, trường hợp chưa biết, phạm vi màn hình, kênh qua API và phân biệt Salon. Tách lựa chọn tạo cơ hội ở V1 khỏi luồng đồng bộ khách ở V2.

## Biến thể kiểm chứng

| Ca | Biến đổi | Trạng thái | Điểm | Kết quả |
| --- | --- | --- | --- | --- |
| variant-0 | original | ANSWER_FOUND | 70 | PARTIAL |
| variant-1 | unaccented | ANSWER_FOUND | 70 | PARTIAL |
| variant-2 | typo | ANSWER_FOUND | 70 | PARTIAL |
| variant-3 | paraphrase | ANSWER_FOUND | 70 | PARTIAL |
| variant-4 | format | ANSWER_FOUND | 70 | PARTIAL |
| variant-5 | count | ANSWER_FOUND | 90 | PARTIAL |
| variant-6 | count | PARTIAL_ANSWER | 55 | PARTIAL |
| variant-7 | screen | ANSWER_FOUND | 70 | PARTIAL |
| variant-8 | channel | ANSWER_FOUND | 50 | PARTIAL |
| variant-9 | automation | ANSWER_FOUND | 50 | PARTIAL |
| variant-10 | state | ANSWER_FOUND | 50 | PARTIAL |
| variant-11 | history | PARTIAL_ANSWER | 25 | PARTIAL |
| variant-12 | boundary | ANSWER_FOUND | 0 | PARTIAL |
| variant-13 | version | ANSWER_FOUND | 50 | PARTIAL |
| variant-14 | version | ANSWER_FOUND | 70 | PARTIAL |

Có 6 ca bị bộ chấm đánh dấu mâu thuẫn về trợ cấp. Khi kiểm tra trực tiếp, phần tóm tắt nói hai lựa chọn độc lập, nhưng tiêu đề nguồn chứa câu hỏi “có tự bật Nhận trợ cấp không?”. Bộ chấm bắt cụm từ trong tiêu đề. Giữ nguyên các ca FAIL và điểm gốc. Cần tách tiêu đề khỏi phần kết luận, đồng thời tránh lấy nguyên câu hỏi làm tên thao tác.
