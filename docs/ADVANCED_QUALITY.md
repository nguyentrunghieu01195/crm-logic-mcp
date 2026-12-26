# Kiểm tra chất lượng MCP theo vai trò

Từ thư mục gốc dùng Node 22 trở lên để chạy bộ đo. Mã thực thi không đọc tệp câu hỏi trong tests. Không tải mã nguồn CRM vào kho dữ liệu phản hồi.

## Luồng xử lý

1. planRequest phân biệt đối tượng hỏi, vai trò, dạng đầu ra, số lượng, trường yêu cầu và lịch sử. Kiểm tra quyền dùng toàn bộ đầu vào trước khi rút gọn.
2. directEvidence và catalogHit tra mục có cấu trúc hoặc tài liệu theo hành động. Truy xuất bình thường tiếp tục xử lý câu tự do, câu có lỗi gõ và công cụ tìm kiếm giới hạn phạm vi.
3. canonical tạo fact gắn với ID nguồn. deliver và scenarios dùng chung fact. assess nêu các phần thiếu. validateStructuredOutput kiểm tra liên kết và trạng thái trả về.
4. Với tài liệu dài, gửi lại cùng tham số và offset trả về để đọc trang sau. Ngân sách trang là giới hạn mềm.

## Kiểm thử

```bash
npm ci
npm run build && npm run typecheck
npm run advanced:gate
MCP_TEST_MEMORY=1 npm run advanced:compare
```

Cổng nhanh kiểm tra 33 bất biến, 12 tình huống khó, 120 câu hồi quy, 297 lượt validation, tính tách biệt của dữ liệu, ánh xạ nguồn, nhãn màn hình và ranh giới nội dung. So sánh đầy đủ cần lịch sử Git chứa 5edfe90 và hai checkout đặt cạnh dự án. Dùng GETFLY_BE và GETFLY_FE khi vị trí khác. Có thể bỏ MCP_TEST_MEMORY nếu máy cho mở cổng. Nhật ký chi tiết được lưu tại thư mục tạm in ra khi chạy. Dùng `npm run advanced:report -- /đường/dẫn/thư/mục` để dựng lại phần báo cáo chỉ số.

Giữ cố định trọng số và nhãn khi so phiên bản. A và B đã được dùng để phân tích lỗi. C là tập xác nhận lần này. Không điều chỉnh theo C rồi tiếp tục gọi C là tập độc lập. [Bảng kết quả](../reports/FINAL_SCORECARD.md) ghi giới hạn từng phép đo.
