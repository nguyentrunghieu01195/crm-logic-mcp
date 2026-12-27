# Đối chiếu giữa các vai trò

Điểm trên thang 100. Before và After dùng cùng 1.280 ca. Holdout dùng 88 ca độc lập. Các cột đếm bao gồm 1.368 ca sau thay đổi, không cộng bản gốc. Tiêu chí chưa xác minh nhận 0 điểm và vẫn nằm trong mẫu số. Điểm cắt xuống hai chữ số thập phân.

| Audience | Before | After | Holdout | Pass | Fail | Blocked | Partial | Skipped | Unverified |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| End User | 19.06 | 52.26 | 18.75 | 0 | 0 | 0 | 136 | 0 | 0 |
| Support | 24.56 | 60.82 | 30 | 0 | 0 | 0 | 123 | 0 | 0 |
| BA | 17.39 | 62.13 | 20 | 0 | 0 | 0 | 123 | 0 | 0 |
| QA | 3.16 | 29.65 | 0 | 5 | 0 | 0 | 120 | 0 | 0 |
| Dev | 11.95 | 58.26 | 29.37 | 0 | 1 | 0 | 122 | 0 | 0 |
| PO | 6.21 | 36.82 | 21.25 | 0 | 1 | 0 | 122 | 0 | 0 |
| Admin | 13.82 | 32.13 | 24.37 | 0 | 0 | 0 | 123 | 0 | 0 |
| Presales | 17.13 | 37.95 | 15 | 0 | 1 | 0 | 122 | 0 | 0 |
| Training | 3.08 | 17.95 | 3.75 | 2 | 1 | 0 | 120 | 0 | 0 |
| CEO | 2.6 | 23.04 | 14.37 | 0 | 1 | 0 | 122 | 0 | 0 |
| AI Agent | 33.39 | 52.73 | 41.25 | 0 | 1 | 0 | 122 | 0 | 0 |

| Chủ đề | Vai trò | Cùng nguồn đầu | Đúng nguồn | Đủ ý trong dữ liệu | Đủ ý khi trình bày | Đúng dạng |
| --- | --- | --- | --- | --- | --- | --- |
| Công việc chưa giao | 11 | Có | 11 | 11 | 11 | 11 |
| Hủy đơn đã xuất một phần | 11 | Có | 11 | 11 | 9 | 10 |
| Phiếu chi trước mốc chốt | 11 | Có | 11 | 11 | 10 | 11 |
| Google Sheets V1 và V2 | 11 | Có | 11 | 11 | 9 | 11 |
| Mã khách hàng trùng | 11 | Có | 11 | 11 | 11 | 11 |
| KiotViet trả hàng | 11 | Có | 11 | 11 | 10 | 10 |
| Phạm vi xem khách riêng tư | 11 | Có | 11 | 11 | 11 | 11 |
| Tạo cơ hội từ biểu mẫu | 11 | Có | 11 | 11 | 11 | 11 |
| Công nợ cuối kỳ | 11 | Có | 11 | 11 | 11 | 11 |
| Lương theo ngày công | 11 | Có | 11 | 11 | 11 | 11 |
| Tạo trường tùy chỉnh | 11 | Có | 11 | 11 | 11 | 11 |
| Báo cáo tài chính | 11 | Có | 11 | 11 | 11 | 11 |
| Giao vận GHTK | 11 | Có | 11 | 11 | 11 | 11 |
| Hạn SLA ticket | 11 | Có | 11 | 11 | 11 | 11 |
| Sao chép Automation | 11 | Có | 11 | 11 | 11 | 11 |
| Nhập kho từ đơn mua | 11 | Có | 11 | 11 | 11 | 11 |
| Quyền yêu cầu xuất kho | 11 | Có | 11 | 11 | 11 | 11 |
| Thu tiền nhiều đơn | 11 | Có | 11 | 11 | 11 | 11 |
| Đồng bộ Haravan | 11 | Có | 11 | 11 | 10 | 11 |
| Thay đổi cấu hình duyệt Kho | 11 | Có | 11 | 11 | 11 | 11 |

Bộ cũ kiểm tra 400 tài liệu với 11 cách trình bày, tổng cộng 4.400 lượt. Cùng chữ ký dữ kiện chưa chứng minh mọi người đọc đều nhận được kết quả cần thiết. Bảng trên tách đúng nguồn, đủ ý nghiệp vụ và phần thật sự hiển thị cho từng người đọc.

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
