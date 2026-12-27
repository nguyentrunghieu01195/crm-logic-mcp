# Nguyên nhân và xác minh

Bản gốc `70c9b8988d7eb667bd93a4cee8e78610dfe1e162`. HEAD khi đo `70c9b8988d7eb667bd93a4cee8e78610dfe1e162`. Phần sửa đang ở thư mục làm việc, chưa tạo commit. Dấu SHA-256 của nhóm tệp máy chủ đã chạy là `0423eeb8f206710566b0859f1a08d957452f89877452f300acd3ad09bba55619`. Kho tiếng Việt 3.0.0 tạo lúc 2026-12-25T07:53:29.640Z.

| Mã ca | Nguyên nhân | Phạm vi | Cơ chế xử lý | Trước | Sau |
| --- | --- | --- | --- | --- | --- |
| 01-metric | Tách chỉ số đọc và tạo mới | Khách hàng, nhập tệp, tích hợp | Tách dòng chờ, trùng, lỗi và hồ sơ mới. Đối soát theo mã khách. | FAIL | PASS |
| 02-version | Sai phiên bản khi lập UAT | Tích hợp, KPI | Lọc phạm vi trước khi tạo tiêu chí. Chưa biết phiên bản thì báo thiếu. | FAIL | PASS |
| 03-boundary | Sai số ca hoặc mốc chốt | Quỹ, công nợ, báo cáo | Dùng miền ngày hoặc thời điểm và dấu thu chi. Chọn đúng mốc và số ca. | FAIL | PASS |
| 04-uat | Lấy điều kiện làm kết quả | Đơn hàng, kho, quy trình | Tách trạng thái đầu, thao tác, kết quả sau và điều kiện không đạt. | FAIL | PASS |
| 05-comparison | Bảng thiếu cột hoặc phạm vi | Công việc, phiên bản, chỉ số | Tách cột, xác định nguồn riêng và giữ ô chưa biết. | FAIL | PASS |
| 06-demo | Bỏ bước phân công sau | Công việc, demo nhiều bước | Lập mục tiêu thành phần, đối chiếu quyền sửa, thao tác và bước kiểm tra. | FAIL | PASS |
| 07-developer | Lẫn quyền kỹ thuật với nghiệp vụ | Mọi phân hệ | Tách mã tài liệu, mã quy tắc và quyền đọc. Không nâng quyền qua vai trò. | FAIL | PASS |
| 08-copy | Tin gửi khách lẫn hướng dẫn khác | Hỗ trợ, tích hợp | Tách lời nhắn theo kênh và phạm vi khỏi ghi chú nội bộ. | FAIL | PASS |
| 09-impact | Thiếu tác động thay đổi | Sản phẩm, công việc, KPI | Nối nguồn về mẫu, báo cáo, người liên quan và giả thuyết phải kiểm tra. | FAIL | PASS |
| 10-contract | Điều kiện không phân loại | JSON, quyền và vòng đời | Tách điều kiện cần, cho phép, chặn, ngoại lệ, giá trị chưa biết và nguồn. | FAIL | PASS |
| 11-return | Nhầm hủy hóa đơn với trả hàng | KiotViet, đơn, kho, công nợ | Tách kênh bán lẻ và Salon. Báo thiếu bằng chứng cho nghiệp vụ trả hàng riêng. | FAIL | PASS |

Các lỗi phát sinh ở chọn nguồn, xác định phạm vi, chuyển dữ kiện thành đầu ra và kiểm tra tính đầy đủ. Thay đổi ở máy chủ MCP và dữ kiện diễn giải. Không sửa hành vi sản phẩm hoặc dữ liệu doanh nghiệp. Mỗi mã ca trong bảng có kiểm tra trực tiếp qua MCP. Chi tiết nằm trong tests/intelligence/regression.mjs.

## Tác động sang vai trò và phân hệ khác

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

Việc sửa một tình huống chưa đảm bảo tất cả biến thể. Xem các ca mới sai, các ca chuyển từ đạt sang thiếu và tác động tới truy xuất trong [báo cáo hồi quy](REGRESSION_REPORT.md).
