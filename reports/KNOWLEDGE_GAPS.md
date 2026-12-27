# Khoảng trống kiến thức và thay đổi cần duyệt

KB 3.0.0 · 2026-12-25T07:53:29.640Z. 52 phân hệ, 221 mục danh mục và 156 đối tượng bổ sung từ quy tắc hoặc quyền.

**Chưa tự động phát hành kiến thức.** Các dấu hiệu thay đổi chỉ mở yêu cầu rà soát. Không cập nhật ngày xác minh hay mốc nguồn trong bản đang phục vụ.

| Ưu tiên | Số mục | Lý do ưu tiên cao nhất |
| --- | --- | --- |
| P0 | 3 | Thiếu liên kết bằng chứng hoặc quyền trùng tên với điều kiện khác nhau. |
| P1 | 242 | Đối tượng ngoài danh mục hoặc có thay đổi nguồn cần đối chiếu. |
| P2 | 132 | Còn tiêu chí thiếu thông tin hoặc chưa xác nhận đầy đủ. |

## Chênh lệch nguồn

| Nguồn | Trạng thái | Thêm | Xóa | Kho con đổi mốc | Kho con lệch bản làm việc | Kho con thiếu | Nhóm lớn mới | Nhóm con mới |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BE | STALE | 1 | 0 | 5 | 5 | 2 | 0 | 0 |
| FE | STALE | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

So sánh phiên bản ghi trong KB với bản hiện tại và thay đổi cục bộ. Đếm cả tệp trong kho con khi đọc được hai mốc. STALE ở ô phiên bản đánh dấu phạm vi cần duyệt, chưa kết luận từng quy tắc đã sai. Những thay đổi chưa ghép được cần đối chiếu thủ công trước khi phát hành.

So với lần đo trước, số mục thêm là 0, số mục sửa là 0, số mục bỏ là 0. Chênh lệch số ca đạt là 169. Chênh lệch số ô có liên kết một phần là 3.

## Hàng đợi rà soát

Có 231 mục bị ảnh hưởng hoặc có quyền cần phân biệt. Mở trường rerun trong [chỉ mục rà soát](coverage-universal.json) để xem mã quy tắc, tài liệu có nguy cơ lỗi thời, vai trò, mã kiểm thử đã gắn và bộ kiểm thử cần chạy lại. Thay đổi nguồn được khoanh vùng theo phân hệ nên có thể bao gồm mục không bị tác động. Mọi vai trò đều cần được kiểm tra lại khi chưa có thông tin thu hẹp.

| Phân hệ | Mục rà soát | Mã nghiệp vụ | Mã tài liệu | Ca đã gắn |
| --- | --- | --- | --- | --- |
| Khách hàng & Liên hệ | 4 | 55 | 109 | 66 |
| Bảo mật thông tin khách hàng và dữ liệu nhạy cảm | 5 | 5 | 0 | 0 |
| Kho hàng & Xuất nhập tồn | 1 | 45 | 145 | 22 |
| Chiến dịch, cơ hội, tự động hóa và trang đích | 11 | 63 | 131 | 66 |
| Đơn hàng, Báo giá & Hợp đồng | 17 | 156 | 72 | 66 |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | 1 | 8 | 0 | 33 |
| Cài đặt chung & Tích hợp | 11 | 36 | 0 | 66 |
| KiotViet | 2 | 3 | 0 | 0 |
| KiotViet Salon | 3 | 4 | 3 | 0 |
| Thảo luận & Bình luận | 1 | 9 | 0 | 0 |
| Phân quyền & Xác thực tài khoản | 5 | 24 | 22 | 66 |
| Trao đổi trên Quỹ | 1 | 1 | 0 | 0 |
| Công nợ phải thu / phải trả | 1 | 5 | 0 | 0 |
| Lịch đi tuyến & Check-in điểm bán | 5 | 21 | 39 | 66 |
| Quyền truy cập & thao tác theo phân hệ | 155 | 299 | 0 | 66 |
| Quản lý Dự án | 3 | 26 | 25 | 66 |
| Quản lý Công việc | 5 | 109 | 137 | 66 |

## Quyền cần phân biệt

CONFLICTING đánh dấu cùng phân hệ, đối tượng và thao tác có điều kiện khác nhau. Kiểm tra kênh, phạm vi và quyền thay thế trước khi kết luận mâu thuẫn nghiệp vụ.

| Phân hệ | Đối tượng | Mã quyền |
| --- | --- | --- |
| Kho hàng & Xuất nhập tồn | kho | quyen-be2bab445db2b207e20a, quyen-d12a7d6988b77902c008 |
| Kho hàng & Xuất nhập tồn | kho | quyen-9a6571a2b0c7e8cc731b, quyen-78de539595af5446207e |
| Kho hàng & Xuất nhập tồn | kho | quyen-2779c1760c218a79f6b5, quyen-666429ad42bd15a0bdb0 |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | mẫu trò chuyện | quyen-c15bba6c363f551dd2e9, quyen-370a92000caebc7b380a |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | mẫu trò chuyện | quyen-3c16c38ac58448651f4c, quyen-c6ff2b039488df58a90c |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | mẫu trò chuyện | quyen-8893af62e56c160dcc78, quyen-393eec92c249334c511e |
| Quyền truy cập & thao tác theo phân hệ | kho | quyen-634b71ec4f3d0600242c, quyen-fc3dd385dc12d0c9be25 |

## Các giới hạn cần xác nhận riêng

- Đơn mua đã nhập đủ cần đối chiếu điều kiện từng dòng và kết quả khi trả một phần hoặc trả đủ.
- Tác động đến tồn kho, công nợ, kỳ khóa và hoàn tiền cần giao dịch thử có kiểm soát.
- KiotViet cần tách loại chứng từ, phiên bản, chi nhánh và cách thử lại. Chưa có phép thử triển khai thật cho mọi kênh API, Excel, webhook hoặc thiết bị.
- Không cung cấp truy vết kỹ thuật khi chưa xác thực và phân quyền. Giữ nguyên các bằng chứng nghiệp vụ công khai.

## Kiểm tra và khôi phục

| Bộ kiểm thử | Kết quả |
| --- | --- |
| test:regression | PASS |
| invariants | PASS |
| challenges | PASS |

Sau khi build, chạy các lệnh bên dưới từ thư mục dự án. Tham số --baseline đọc bản kiểm kê trước. --gate trả mã lỗi khi còn thay đổi nguồn, thiếu phiên bản đối chiếu hoặc không qua kiểm tra. --check chỉ kiểm tra mà không ghi báo cáo.

~~~sh
node tests/advanced/measure.mjs all > /tmp/advanced.jsonl
node evaluation/inventory-universal.mjs --measure /tmp/advanced.jsonl --regression
node evaluation/inventory-universal.mjs --measure /tmp/advanced.jsonl --baseline /tmp/previous-coverage.json --check --gate
node evaluation/inventory-universal.mjs --restore HEAD --out /tmp/knowledge-candidate
~~~

Thay HEAD bằng phiên bản Git đã duyệt để khôi phục. Thư mục đích phải chưa tồn tại. Lệnh chỉ dựng lại kho kiến thức riêng để kiểm thử và phê duyệt. Việc chuyển phiên bản đang phục vụ vẫn cần quy trình triển khai của dự án.
