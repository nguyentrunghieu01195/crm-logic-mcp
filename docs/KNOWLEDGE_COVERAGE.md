# Độ phủ kiến thức

Phạm vi KB gồm 52 nhóm, 221 mục con, 6129 hỏi đáp, 571 phần cẩm nang.

V là đã đối chiếu trong phạm vi ghi rõ. P là có dấu hiệu nhưng chưa kiểm đủ. 0 là chưa có dữ liệu gắn đúng nhãn trong phép đo. ? là chưa thể xác minh. N/A chỉ dùng khi có căn cứ không áp dụng. Không xem tên thư mục là tính năng đã nghiệm thu.

## V · Phạm vi đã đối chiếu trực tiếp

| Phạm vi | Giới hạn | Mã |
|---|---|---|
| Quỹ | Đề nghị hủy phiếu hoàn thành và kỳ thanh toán | fund.receipt.request, fund.payment.request |
| Kho | Trạng thái khi xác nhận hoặc từ chối yêu cầu hủy | stock.in.request, stock.out.request |
| Lương web | Sáu ô công OT chỉ đọc | vi-9126, vi-9483 |
| Đơn bán | Quyền, trạng thái, kho và cập nhật công nợ | order.cancel.sale |
| Đơn mua | Quyền và trạng thái. Nhập đủ cần review | order.cancel.purchase |
| Khách hàng | Giao diện trường văn bản và lựa chọn | field.account.values |
| KiotViet | Hóa đơn bán lẻ, không kết luận về mọi loại trả hàng | kiot.invoice.returns |

## Ma trận theo đúng nhãn phân hệ

Đối chiếu tên chuẩn hóa, ID quy tắc, quyền, màn hình, luồng, cấu hình và tín hiệu văn bản. Màn hình chỉ là chỉ dấu hướng dẫn. Một nhãn tổng hợp khác tên có thể không được tính. Không cộng điểm từ số câu hỏi.

| Phân hệ | Mục đích | Điều kiện | Hướng dẫn | Quy tắc | Validation | Công thức | Quyền | Cấu hình | Vòng đời | Ngoại lệ | Xử lý lỗi | Liên phân hệ | Nguồn | Đồng bộ | Chống trùng | Giới hạn | Audit log | Lịch sử |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Khách hàng & Liên hệ | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | P | P | 0 | 0 | 0 | 0 | 0 | 0 |
| Bảo mật thông tin khách hàng và dữ liệu nhạy cảm | 0 | 0 | P | P | 0 | P | P | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Chăm sóc khách hàng, hỗ trợ và bảo hành | 0 | P | P | P | P | P | P | P | P | 0 | P | P | P | 0 | 0 | 0 | 0 | 0 |
| Tổng đài điện thoại | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 |
| Cài đặt CRM | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | P | P | 0 | 0 | 0 | 0 | 0 | 0 |
| Tiếp thị qua thư điện tử | 0 | 0 | 0 | P | P | P | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Kho hàng & Xuất nhập tồn | 0 | P | P | P | P | P | P | P | P | 0 | P | P | P | 0 | P | P | 0 | 0 |
| Chiến dịch, cơ hội, tự động hóa và trang đích | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | P | P | 0 | 0 | 0 | 0 | 0 | 0 |
| Đơn hàng, Báo giá & Hợp đồng | 0 | P | P | P | P | P | P | P | P | P | P | P | P | P | 0 | P | 0 | P |
| Sản phẩm & Chính sách giá/quà/điểm | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | P | P | 0 | 0 | 0 | 0 | 0 | 0 |
| Tiếp thị qua tin nhắn | P | P | 0 | P | P | 0 | P | P | P | 0 | P | 0 | P | 0 | 0 | 0 | 0 | 0 |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Zalo ZNS | 0 | 0 | 0 | P | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Khảo sát / Bình chọn nội bộ | 0 | 0 | 0 | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Cài đặt chung & Tích hợp | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Google Sheets | P | P | P | P | P | P | P | P | P | 0 | P | P | P | P | P | P | 0 | 0 |
| KiotViet | 0 | 0 | 0 | P | 0 | P | P | P | P | 0 | P | P | P | 0 | 0 | 0 | 0 | 0 |
| KiotViet Salon | P | P | P | P | P | P | P | P | P | 0 | P | P | P | P | P | P | 0 | P |
| Phòng ban & Sơ đồ tổ chức | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Thảo luận & Bình luận | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Phân quyền & Xác thực tài khoản | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 |
| Người dùng / Nhân viên | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | P | P | 0 | 0 | 0 | 0 | 0 | 0 |
| Hạch toán & Báo cáo tài chính | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Ngân sách | 0 | P | P | P | P | P | P | P | P | 0 | P | P | P | 0 | 0 | P | 0 | 0 |
| Yêu cầu chi phí | 0 | P | P | P | P | P | P | P | P | 0 | P | P | P | 0 | 0 | 0 | 0 | 0 |
| Quản lý Quỹ tiền | 0 | 0 | 0 | P | P | P | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Trao đổi trên Quỹ | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Phiếu thu, Phiếu chi & Chuyển quỹ | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | P | P | 0 | 0 | 0 | 0 | 0 | 0 |
| Công nợ phải thu / phải trả | 0 | 0 | 0 | P | P | P | P | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Hồ sơ nhân sự | P | P | P | P | P | P | P | P | P | 0 | P | 0 | P | 0 | P | 0 | 0 | P |
| Hợp đồng lao động | P | 0 | 0 | P | P | P | P | P | 0 | 0 | P | 0 | P | 0 | 0 | P | 0 | 0 |
| Sự cố nhân sự | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Bảo hiểm nhân sự | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Đơn từ & Phê duyệt nhân sự | 0 | 0 | P | P | P | 0 | P | 0 | P | 0 | P | P | P | 0 | 0 | 0 | 0 | 0 |
| Bảng lương & Tính lương | 0 | 0 | 0 | P | P | P | P | 0 | P | 0 | P | P | P | 0 | 0 | 0 | 0 | 0 |
| Tạm ứng lương | 0 | 0 | 0 | P | P | P | P | 0 | P | 0 | P | P | P | 0 | 0 | 0 | 0 | 0 |
| Nhật ký truy cập dữ liệu nhạy cảm HRM | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Cài đặt nhân sự | 0 | 0 | 0 | P | P | P | P | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Thuế thu nhập cá nhân | 0 | 0 | 0 | P | P | 0 | P | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Phúc lợi & Khen thưởng | 0 | 0 | 0 | P | P | 0 | P | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Chấm công | 0 | 0 | 0 | P | P | 0 | P | 0 | P | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Cài đặt tiêu chí KPI | 0 | 0 | 0 | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Nhóm chỉ tiêu KPI | 0 | 0 | 0 | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| nhóm chỉ tiêu danh mục | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Phiếu giao KPI | 0 | 0 | 0 | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 |
| Tính toán chỉ số KPI | 0 | 0 | 0 | P | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Cấu hình KPI | 0 | 0 | 0 | P | P | P | P | 0 | 0 | 0 | P | P | 0 | 0 | 0 | 0 | 0 | 0 |
| Cài đặt KPI | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Lịch đi tuyến & Check-in điểm bán | 0 | 0 | P | P | P | P | P | 0 | 0 | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 |
| Quyền truy cập & thao tác theo phân hệ | 0 | 0 | 0 | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Quản lý Dự án | 0 | 0 | 0 | P | P | 0 | P | 0 | 0 | 0 | P | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Quản lý Công việc | 0 | 0 | 0 | P | P | P | P | 0 | 0 | 0 | P | P | 0 | 0 | 0 | 0 | 0 | 0 |

## Kiểm kê mã nguồn

Các nhóm dưới đây có trạng thái ? cho tới khi ánh xạ được sang từng chức năng. Chi tiết và ID bằng chứng ở ../reports/coverage.json.

be — 15768 tệp trong 365 nhóm đường dẫn. Mốc 2e33e615b07b991d78df98038712cf766108722b.

fe — 2607 tệp trong 244 nhóm đường dẫn. Mốc 0fa13b5abf1bd6e2e12e08f2540762fac73f67df.


## Quét mở rộng ngày 26/12/2026

Bộ kiểm kê thứ hai nằm ở ../reports/inventory.json. Phạm vi mở rộng gồm 17.091 tệp PHP hoặc JS/TS ở BE và 3.157 tệp ở FE, gồm cả app, routes, config, database, tests và src khi có. Không cộng hai phép kiểm kê vì đường dẫn chồng lấn. Đã đọc tự động nội dung theo tín hiệu từ khóa, không có lỗi đọc trong danh sách. Thẩm định thủ công chỉ áp dụng cho các điểm ghi trong BUSINESS_RULE_MODEL.md và báo cáo kiểm toán.

| Nguồn | Manifest | Checkout | Trạng thái |
|---|---|---|---|
| BE | b298a6c85a | 2e33e615b0 | REVIEW_REQUIRED |
| FE | 3196ce8251 | 0fa13b5abf | REVIEW_REQUIRED |

Năm submodule thay đổi mốc trong BE gồm Ordering, Integration, Discussion, SystemGroup và Finance. Bản checkout của từng submodule chưa đồng nhất với mốc repo cha. Hai mục deployments và templator chưa khởi tạo. Kiểm kê phát hiện 56 cặp tên thực thể gần nhau và 0 nhóm có câu hỏi chuẩn hóa trùng nhưng đáp án chuẩn hóa khác nhau. Chưa kiểm tra hết mâu thuẫn diễn đạt khác nhau.

## Tích hợp cần đối chiếu

Bảng liệt kê nhãn ứng viên, có thể gồm tên thư mục chung hoặc nhiều tên một tích hợp. Cột tệp tính theo đường dẫn có Integration hoặc Connector. Cột QA tính câu hỏi và tên phân hệ có chứa nhãn. Số 0 không xác nhận thiếu tính năng.

| Nhãn | Tệp | QA | ID mẫu |
|---|---|---|---|
| API | 0 | 11 | vi-5208, vi-5968, vi-5969, vi-5971 |
| AiIntegration | 23 | 2545 | vi-001, vi-002, vi-003, vi-008 |
| Callcenter | 3 | 0 | — |
| EContract | 5 | 2 | vi-5548, vi-8495 |
| Email | 0 | 137 | vi-621, vi-629, vi-890, vi-1169 |
| EmailMarketing | 3 | 0 | — |
| Facebook | 0 | 25 | vi-655, vi-766, vi-936, vi-1286 |
| Giao vận | 0 | 1 | vi-10077 |
| Google Sheets | 0 | 37 | vi-5557, vi-5558, vi-5559, vi-5560 |
| Google Translate | 0 | 5 | vi-8476, vi-8484, vi-8485, vi-8486 |
| GoogleMeetSchedule | 2 | 0 | — |
| GoogleSheet | 1 | 0 | — |
| Hóa đơn điện tử | 0 | 104 | vi-5101, vi-5102, vi-5103, vi-5104 |
| Invoice | 27 | 41 | vi-1357, vi-1358, vi-1359, vi-5138 |
| KiotViet | 1 | 181 | vi-656, vi-657, vi-952, vi-1321 |
| KiotVietSalon | 2 | 0 | — |
| NhanhVn | 2 | 0 | — |
| NhanhVnV3 | 1 | 0 | — |
| Others | 62 | 0 | — |
| Pancake | 1 | 15 | vi-662, vi-663, vi-664, vi-950 |
| SMS | 0 | 58 | vi-943, vi-944, vi-945, vi-1172 |
| SMSMarketing | 3 | 0 | — |
| Thanh toán | 0 | 318 | vi-015, vi-023, vi-131, vi-132 |
| TopCV | 1 | 5 | vi-1334, vi-1335, vi-5658, vi-5659 |
| Transport | 45 | 0 | — |
| Tổng đài | 0 | 257 | vi-119, vi-642, vi-643, vi-644 |
| Webhook | 5 | 8 | vi-4805, vi-5005, vi-5202, vi-5646 |
| Zalo | 0 | 41 | vi-111, vi-112, vi-117, vi-650 |
| Zns | 3 | 37 | vi-1173, vi-1174, vi-1351, vi-1368 |

Chỉ xác nhận trong phạm vi đã đọc. KiotViet bán lẻ có xử lý hóa đơn và kiểm tra trùng, cần tách việc hủy đơn khỏi nhập trả. Không suy rộng sang Salon. Không mặc định Email marketing chuyển qua API khi SMTP gặp sự cố. Tách phiên bản Google Sheets và Nhanh.vn khi xác minh luồng đồng bộ.

Với từng nhãn, các trường còn thiếu cần được đối chiếu với cấu hình kích hoạt, phiên bản, chiều truyền, trường lấy và bỏ, khóa nối, quy tắc tạo mới hoặc cập nhật, xử lý trùng, hủy, xóa, hoàn trả, thử lại, đồng bộ lại và đường kiểm tra lỗi. Xem KNOWLEDGE_GAPS.md. Chưa thực hiện giao dịch đối tác hoặc xác minh toàn bộ trường cho từng nhãn.
