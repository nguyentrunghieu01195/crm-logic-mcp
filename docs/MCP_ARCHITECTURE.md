# MCP Logic Getfly CRM v6

Bản kiểm tra ngày 26/12/2026 lấy 5e64534 làm mốc. Máy chủ chỉ đọc kho nghiệp vụ tiếng Việt. Không truy vấn khách hàng, sửa chứng từ hoặc gọi mô hình sinh.

## Khi nhận yêu cầu

1. Trên VPS, index.js chạy dist/src/mcp/http-server.js. Trên Vercel, api/mcp.ts phục vụ /mcp và api/health.ts phục vụ /health. Cả hai dùng MCP Streamable HTTP. Các kiểm thử logic dùng SDK ghép cặp trong bộ nhớ.
2. src/mcp/server.ts đăng ký 25 tool với input Zod. Các tool chuyên biệt giữ tham số cũ. ask_universal_intelligence điều phối câu hỏi tổng hợp. HTTP xác thực phiên truy cập, kiểm tra nội dung tiếp tục áp dụng trong tool.
3. request-plan.ts tách văn bản gốc để kiểm tra truy cập và câu hỏi đã hợp nhất để truy xuất. business-focus.ts, query-pipeline.ts, query-semantics.ts, domain-classifier.ts và intent-router.ts tách mục đích, hành động, đối tượng, điều kiện và miền.
4. search.ts dùng chỉ mục QA, biến thể tiếng Việt, dữ liệu có cấu trúc và quy tắc đã đối chiếu trong reviewed-rules.ts. Loại trùng, xét phân hệ, kênh và tích hợp. Với yêu cầu nhiều ý, thu thập bổ sung theo mệnh đề có giới hạn.
5. global-relevance-guard.ts và answer-completeness.ts đánh giá mức liên quan và thông tin còn thiếu. Một tài liệu đúng chủ đề có thể vẫn thiếu điều kiện bắt buộc. Trạng thái thuộc answer-status.ts.
6. role-response-engine.ts nhận cùng bộ dữ kiện. deliverable.ts tạo phần trình bày phù hợp. structured-output.ts dựng JSON, kiểm tra Zod, liên kết phát biểu với nguồn và kiểm tra trạng thái từ chối. Khi đầu ra không hợp lệ, trả lỗi có giới hạn. Không chuyển lỗi thành kết luận nghiệp vụ.

## Vòng đời dữ liệu

Nguồn là kho knowledge/vi với manifest, QA, quy tắc, màn hình, tài liệu, cẩm nang, quan hệ và nhật ký. Dịch vụ crm-logic-sync nằm ngoài repo. Loader quản lý snapshot, nạp lười và kiểm tra thay đổi. Chỉ mục dùng chung trong cùng tiến trình, tái sử dụng dữ liệu đã chuẩn bị khi tham chiếu nguồn còn nguyên. Cache kết quả có giới hạn. Không có chỉ mục vector hay tệp chỉ mục lâu dài.

Trên Vercel không giả định dùng chung bộ nhớ giữa các phiên chạy. Cấu hình đóng gói knowledge/vi/** cho /mcp, 1.024 MB và 60 giây. /health chỉ cần manifest, 15 giây. Kết quả hiệu năng local ở ../reports/PERFORMANCE_REPORT.md. Chưa có bản triển khai để kiểm chứng môi trường thật.

## Biên trách nhiệm

MCP chịu trách nhiệm phục vụ kiến thức, trạng thái và cấu trúc. Client chịu trách nhiệm chọn tool, gửi phần lịch sử liên quan và giữ nguyên giới hạn khi diễn giải. Quyền được thực thi bởi hệ thống xác thực. Khai báo Developer hoặc Admin chỉ ảnh hưởng trình bày. Không đưa tài liệu audit, kho mã CRM hoặc báo cáo kiểm thử vào kho công khai.
