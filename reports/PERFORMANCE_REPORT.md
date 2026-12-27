# Hiệu năng và phạm vi triển khai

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

Đo cục bộ qua MCP trong bộ nhớ, bốn lượt với 31 câu và một nhóm 10 yêu cầu đồng thời. P50, P95 và P99 theo thứ tự mẫu. Lần đầu gồm mở kết nối và tìm kiếm. Kích thước chỉ mục là số byte của phần dữ liệu đã nạp khi ghi JSON. RSS là đỉnh của cả tiến trình. Số byte không phải số token.

## Kiểm tra tệp triển khai

Cấu hình Vercel hiện đặt thời hạn 60 giây và 1.024 MiB cho api/mcp.ts. Truy vết tĩnh từ mã đã dựng, cộng tệp tri thức được chỉ định, cho 584 tệp và 10664519 byte chưa nén. Thiếu 0 tệp kho, phát hiện 0 tệp kiểm thử trong phạm vi dò và 0 cảnh báo. Bản gốc dùng thư mục thư viện liên kết nên không so trực tiếp dung lượng gói. Chưa chạy bản đóng gói trên Vercel và chưa xác minh phiên bản đang phục vụ.

Giới hạn truy xuất phụ, tái sử dụng chỉ mục theo kho và kiểm tra dấu nguồn theo đối tượng tài liệu. CI theo dõi độ trễ P95, kích thước P95, khởi động, lỗi và bộ nhớ. Ngưỡng cảnh báo kỹ thuật do dự án đặt để phát hiện biến động lớn, chưa phải cam kết tốc độ dịch vụ.

~~~sh
npm run quality:performance
npm run quality:footprint
npm run quality:budget
~~~
