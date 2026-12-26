# Tích hợp MCP và chạy lại kiểm tra

## Gọi máy chủ

Dùng Streamable HTTP tới /mcp, ưu tiên Authorization Bearer từ kho bí mật của ứng dụng. Không đưa khóa vào URL hoặc câu hỏi. Kiểm tra /health, khởi tạo MCP, đọc tools/list và tìm ask_universal_intelligence. Bản thử dùng SDK 1.32.3, giữ 25 tên tool. Ví dụ dưới đây là nội dung params của tools/call.

~~~json
{
  "name": "ask_universal_intelligence",
  "arguments": {
    "question": "Nếu mới xuất một nửa thì sao?",
    "context": {"history": ["Đơn hàng bán đã xuất kho có hủy được không?"]},
    "audience": "business_analyst",
    "response_format": "json",
    "include_evidence": true,
    "limit": 5
  }
}
~~~

~~~json
{
  "name": "ask_universal_intelligence",
  "arguments": {
    "question": "Viết ca kiểm thử điều kiện từ chối phiếu chuyển kho đã hoàn thành.",
    "audience": "qa",
    "response_format": "test_cases",
    "detail_level": "detailed"
  }
}
~~~

question dài 2–800 ký tự, limit từ 1 đến 10. context có thể là chuỗi tối đa 2.400 ký tự hoặc object gồm history, entity, action, current_state, conditions và audience. Gửi tối đa 8 lượt lịch sử, mỗi lượt tối đa 800 ký tự. Gỡ dữ liệu nhận dạng trước khi gửi. Các tham số khác gồm intent, include_related_modules và include_exceptions. Định dạng cũ outputFormat và detailLevel được ưu tiên khi gửi đồng thời với tên mới.

response_format nhận auto, json, markdown, plain_text, table, decision_table, test_cases, checklist, step_by_step, executive_summary, demo_script, uat_checklist, acceptance_criteria, support_message hoặc troubleshooting_tree. Dạng chuyên biệt chọn mục tiêu trình bày. Với search_logic dùng scope all hoặc bỏ scope. search_qa cũng chuyển sang xử lý tổng hợp khi yêu cầu vai trò hoặc định dạng.

## Đọc đầu ra

- JSON có structuredContent và bản sao tương đương trong content[0].text cho client cũ. Ưu tiên structuredContent, tránh ghép hai bản. Xem ../reports/response.schema.json. Phiên bản 1.0 có thêm trường, client chặn mọi thuộc tính mới cần kiểm tra tương thích. Các tool đa định dạng không yêu cầu client nhận object cho mọi phản hồi Markdown.
- Kiểm tra isError rồi status trước nội dung. Chỉ dùng claim gắn evidence_id hợp lệ và đúng phạm vi. deliverable có kind, title, columns, rows và source_id. Tách lời khuyên khỏi sự thật. Không tự suy diễn trường trống hoặc confidence null.
- Với PARTIAL_ANSWER nêu rõ giới hạn. Với NEED_CLARIFICATION hoặc AMBIGUOUS_QUERY hỏi thông tin còn thiếu. Với INSUFFICIENT_EVIDENCE hoặc KNOWLEDGE_GAP không khẳng định sản phẩm không hỗ trợ. Với CONFLICTING_EVIDENCE yêu cầu đối chiếu. ACCESS_DENIED và OUT_OF_DOMAIN thì dừng. Khi xảy ra lỗi hệ thống, báo lỗi, không biến câu trả lời lỗi thành nghiệp vụ.
- include_evidence=false có thể ẩn dòng nguồn khi hiển thị hướng dẫn. JSON vẫn lưu căn cứ. Hướng dẫn không tự tạo quyền truy cập. Chưa kiểm tra mô hình AI thực hiện đúng quy trình này.

## Lệnh tái hiện

Chạy từ thư mục gốc MCP. Khuyến nghị Node 22.6 trở lên với bộ công cụ kiểm tra, đã đo trên Node 24.15.0. Dùng npm ci khi thiết lập môi trường sạch. Bộ so sánh cần Git có sẵn commit 5e64534 và đủ dung lượng thư mục tạm.

~~~bash
npm ci
npm run typecheck
npm run build
npm run test:knowledge
node --input-type=module -e "import {searchVietnameseLogic} from './dist/src/mcp/search.js'; searchVietnameseLogic('khởi động', 'all', 1)"
npm run quality:calculations
npm run test:regression
npm run test:contracts
npm run quality:scenarios
npm run quality:audience
npm run --silent quality:full > /tmp/getfly-10000.jsonl
npm run --silent quality:performance > /tmp/getfly-performance.json
npm run --silent quality:inventory > /tmp/getfly-inventory.json
npm run test:all
~~~

Chỉ mục xây lười trong tiến trình, lệnh khởi động thử không ghi chỉ mục xuống đĩa. test:all dùng socket cục bộ. Khi máy chạy chặn TCP, sử dụng hai lệnh sau. Bộ so sánh tự chạy lại các phép đo, xuất vào reports và in đường dẫn thư mục số liệu thô. Chỉ dùng quality:report khi muốn tái tạo báo cáo từ thư mục đó, trên chính bản mã đã đo.

~~~bash
npm run test:memory
MCP_TEST_MEMORY=1 npm run quality:compare
npm run quality:report -- "$MEASUREMENTS_DIR"
~~~

MEASUREMENTS_DIR trỏ đến thư mục in sau Raw measurements in. quality:full xuất từng dòng JSON, không tự kết luận đạt. quality:compare kiểm tra số lượng bản ghi và các bộ bắt buộc, đọc thêm số ca lỗi trong FINAL_SCORE.md. Sau lần chấm đầu, coi các câu hỏi đã công khai là hồi quy. Khi đánh giá lại cần bổ sung mẫu mù mới.

## Đồng bộ tri thức có kiểm soát

Khai báo GETFLY_BE và GETFLY_FE nếu checkout không nằm ở thư mục anh em mặc định. Thực hiện riêng trong workspace đồng bộ sạch, sau khi chọn đúng các commit và submodule CRM. Lệnh sinh kho có thể ghi đè dữ liệu đã biên tập. Lần kiểm tra này không chạy đồng bộ hoặc triển khai.

~~~bash
(cd ../crm-logic-sync && npm run sync:no-pull)
npm run build
KB_BASE=5e64534 REQUIRE_CRM=1 node evaluation/coverage.mjs --check
~~~

sync:no-pull tắt pull, push, commit và AI. Khi có QA thay đổi cần duyệt nguồn và biên tập rồi mới đặt KB_REVIEWED=1. Cờ đó không bỏ qua kiểm tra mốc CRM. Bỏ --check để xuất ma trận và schema trước khi xem lỗi. Chạy lại hồi quy, kiểm tra yêu cầu qua TCP, sau đó kiểm tra client thực bằng dữ liệu thử và xác nhận phiên bản trước phát hành.
