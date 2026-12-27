# Hợp đồng MCP

Giữ 25 công cụ. Công cụ điều phối là `ask_universal_intelligence`. Nhận `question` hoặc `query`, báo lỗi khi thiếu cả hai hoặc hai giá trị mâu thuẫn. `search_logic` và `search_qa` tiếp tục nhận `query` và `limit`. Các công cụ đọc danh mục, tài liệu và quản trị giữ tham số chuyên biệt.

~~~json
{
  "query": "Kiểm thử phiếu chi trước và sau mốc chốt số dư quỹ",
  "audience": "qa",
  "requested_count": 2,
  "response_format": "json",
  "include_evidence": true,
  "limit": 5
}
~~~

`requested_count` nhận số nguyên 1–100 hoặc null. Số mục yêu cầu khác với giới hạn tìm kiếm. Các trường tùy chọn khác gồm `context`, `intent`, `detail_level`, `include_related_modules` và `include_exceptions`. Tên cũ `outputFormat` tiếp tục hoạt động. Khi dùng JSON, đối chiếu nội dung phân tích từ `content[0].text` với `structuredContent`. Nguồn dùng để kiểm tra toàn vẹn vẫn được giữ trong JSON. Có thể ẩn dòng tham chiếu cuối bản văn bản, tin nhắn gửi khách được tách riêng.

## Phần bổ sung của phiên bản 1.0

- `query_understanding` giữ đối tượng, người thao tác, phiên bản, màn hình, chỉ số và đối tượng so sánh.
- `business_facts`, `claims` và `evidence` nối nhận định với tài liệu. `decision` và `confidence` cũ vẫn nhận null. Đọc `decision_detail.value` để phân biệt UNKNOWN, CONDITIONAL, BLOCKED, ALLOWED và NOT_APPLICABLE.
- `condition_availability` phân biệt có dữ liệu, rỗng đã xác nhận, chưa biết, không áp dụng hoặc bị giới hạn quyền. Không tự coi mảng trống là không có ràng buộc.
- `condition_details` nêu loại, toán tử, giá trị kỳ vọng, thực tế, kết quả và nguồn. `subgoals` giữ trạng thái từng mục. `missing_information` ghi phần cần bổ sung.
- `deliverable` chứa dòng, cột, ca thử, tiêu chí nghiệm thu hoặc tin nhắn tùy mục đích. Chỉ kết luận hoàn tất khi đủ phần bắt buộc.

Đây là mở rộng thêm trường. Ứng dụng tự áp dụng lược đồ cũ và từ chối trường lạ cần thử tương thích riêng. Chưa có kết quả đánh giá câu văn cuối do ứng dụng AI bên ngoài tạo.

Xem [lược đồ JSON sinh từ bản dựng](../../reports/response.schema.json). Các kiểm tra liên kết nguồn và mâu thuẫn được chạy thêm sau bước kiểm tra lược đồ.
