# Kiểm toán MCP Logic Getfly CRM v6 ngày 26/12/2026

Mốc so sánh là 5e64534. Đo trên bản dựng từ git archive và bản làm việc. Điểm mẫu 71,88 từ 27 lượt bên ngoài thiếu câu hỏi, đầu ra và nhãn đầy đủ để tái chấm. Số tool thực tế là 25. Kho có 6.129 QA, 857 quy tắc phân quyền, 271 validation, 192 trường hợp xử lý lỗi, 141 cẩm nang, 54 cấu hình, 37 quy tắc tính, 30 vòng đời, 26 nguồn tạo và 4 nhật ký. Thay một đáp án, không tăng số QA.

## Nhật ký theo giai đoạn

| Giai đoạn | Nguyên nhân và công việc | Tệp chính và kiểm tra |
|---|---|---|
| 1. Kiến trúc | Lập luồng từ HTTP, chọn tool, nạp tri thức đến phản hồi và CI | index.js, api, src/mcp, vercel.json, MCP_ARCHITECTURE.md |
| 2. Mốc gốc | Dùng cùng thư viện, kiểm tra 7 bộ sẵn có, schema và tool. Đóng băng tham chiếu trước khi so sánh | tests/quality/references.jsonl.gz, BASELINE_SCORE.md |
| 3. Đúng nghiệp vụ | Từ khóa CRM che khuất mục đích ngoài miền. Tách mục tiêu, thao tác lưu, dự đoán và thông tin đầu vào | business-focus.ts, query-pipeline.ts, scenarios.mjs |
| 4. Truy xuất | Từ đồng âm không dấu, nhầm luồng duyệt với trình duyệt, lẫn đơn mua và bán. Kiểm tra điều kiện khi lọc và xếp hạng | query-semantics.ts, search.ts, global-relevance-guard.ts, bộ 550/100 và smoke |
| 5. Tri thức | Quy tắc kho, quỹ và quyền bị khái quát quá rộng. Bổ sung giới hạn và sửa vi-9372 | reviewed-rules.ts, qa-bank.json, calculations.mjs, inventory.mjs |
| 6. Vai trò | Đầu ra cũ khó dùng trực tiếp. Lời giải ngắn làm thay đổi trích dẫn 12/400 nhóm. Cố định giới hạn JSON độc lập với cách trình bày | deliverable.ts, role-response-engine.ts, server.ts, audience-gate.mjs |
| 7. Đầu ra | Client cũ đọc JSON text. Thêm structuredContent, ràng buộc trường và quan hệ chứng cứ | structured-output.ts, server.ts, 25 tool, 44 ca tương thích và kiểm tra schema |
| 8. Hội thoại | Câu nối thiếu loại chứng từ hoặc mang trạng thái cũ. Hợp nhất, thay trạng thái, phân biệt chuyển chủ đề | request-plan.ts, 300 câu tách ngữ cảnh, một chuỗi 5 lượt, chuyển chủ đề và lịch sử vượt quyền |
| 9. Kiểm tra trước khi trả | Tài liệu đúng nhưng thiếu kênh có thể bị coi là trả lời đầy đủ | answer-completeness.ts, global-relevance-guard.ts, 56 ca hồi quy, 11 kiểm tra bảo mật |
| 10. Đánh giá | Khóa ID và dữ kiện tham chiếu, chia 13 nhóm, lưu cả lỗi và phiên bản | tests/quality/fixtures.mjs, run.mjs, batch.sh, compare.mjs, replay.sh, package.json và CI |
| 11. Hiệu năng | Đo riêng tìm kiếm và gọi tool, giảm khoảng trắng JSON. Chưa có chứng cứ cho thay đổi hạ tầng | evaluation/performance.mjs, PERFORMANCE_REPORT.md |
| 12. Mẫu tách riêng | 22 câu quy tắc được kiểm tra lại sau khi điều chỉnh độ dài JSON. Thêm 11 câu tách ID nguồn sau khi chốt mã | holdout.mjs, unseen.mjs, AUDIENCE_SCORECARD.md |
| 13. Rà soát | Chạy lại build, typecheck, các bộ chính và kiểm tra sai khác phiên bản | dist/src/mcp được build lại, reports và docs. Chưa đủ điều kiện phát hành |

## Đối chiếu và quyết định

- Tỷ lệ đạt 5.144/10.000 lên 9.978/10.000 chịu ảnh hưởng lớn từ yêu cầu JSON có cấu trúc. Bản cũ mất trọn nhóm vai trò và nhóm cấu trúc do khác giao thức. Không dùng mức tăng này làm tỷ lệ cải thiện nghiệp vụ.
- Top 1 tăng từ 492 lên 495 trong 500 câu. Trên 11 tài liệu tách riêng, hai bản đều tìm đúng nguồn đầu 6/11. Hai câu mang trạng thái ANSWER_FOUND nhưng chưa trả lời đúng ý. Bằng chứng này có giá trị cảnh báo dù mẫu nhỏ.
- Đối chiếu tĩnh chỉ bao phủ các luồng ghi tại BUSINESS_RULE_MODEL.md. Trong thay đổi BE, Ordering ảnh hưởng xử lý kho khi sửa đơn và luồng nhập hợp đồng. Integration đổi cách khởi tạo dịch vụ KiotViet. Finance đổi phần xử lý công nợ. Discussion và SystemGroup thay đổi xử lý tệp hoặc luồng hoạt động. Cần duyệt lại tác động trên đúng phiên bản. FE có thay đổi màn hình chọn khách và thông tin liên hệ. Xem inventory.json để biết phạm vi quét.
- Không sửa repo CRM, không dùng AI sinh câu trả lời, không chạy đồng bộ dữ liệu, không gọi đối tác hay triển khai. Chưa tự động phát hiện hết thay đổi điều kiện nghiệp vụ hoặc cập nhật chỉ mục từng bản ghi. Báo cáo cũ lưu ở ../reports/archive-20261225 để tra cứu lịch sử, không dùng thay số liệu hiện tại.

Số liệu, chữ ký mã nguồn, chỉ số từng nhóm, từng tool và từng phân hệ ở ../reports/FINAL_SCORE.md và ../reports/BENCHMARK_RESULTS.json. Tiêu chí chấm riêng cho 11 nhóm chỉ là kiểm tra tự động. Đọc UNRESOLVED_ISSUES.md trước khi phát hành.
