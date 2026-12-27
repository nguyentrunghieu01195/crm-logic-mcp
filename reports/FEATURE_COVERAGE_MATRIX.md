# Độ phủ theo tính năng

KB 3.0.0 · 2026-12-25T07:53:29.640Z. 52 phân hệ, 221 mục danh mục và 156 đối tượng bổ sung từ quy tắc hoặc quyền.

Mỗi mục được định danh bằng phân hệ và nhãn chuẩn hóa. Các đối tượng bổ sung cần xác minh trước khi đưa vào danh mục sản phẩm. Mẫu số chỉ loại NOT_APPLICABLE khi có quyết định đã xác minh. Lần quét này không tự gán trạng thái đó.

Liên kết một phần cho biết tìm thấy dữ liệu có cấu trúc hoặc phép đo cùng phạm vi. Dấu hỏi chỉ có tín hiệu văn bản hoặc thiếu phép kiểm chứng. Ô trống nguồn phản ánh giới hạn ghép nhãn. Các trạng thái này không chứng minh tính đúng của hành vi CRM.

V = VERIFIED_COMPLETE · P = VERIFIED_PARTIAL · – = MISSING · C = CONFLICTING · S = STALE · N/A = NOT_APPLICABLE · R = ACCESS_RESTRICTED · ? = NOT_VERIFIED

Các nhóm ký hiệu trong từng dòng đi theo thứ tự tiêu chí ở bảng dưới. [Dữ liệu từng ô và mã tham chiếu](coverage-universal.json) gồm cả các mục chưa được kiểm thử.

| # | Tiêu chí | V | P | Thiếu | Xung đột | Cũ | N/A | Hạn chế | Chưa xác minh | Mẫu số |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Mô tả | 0 | 129 | 248 | 0 | 0 | 0 | 0 | 0 | 377 |
| 2 | Mục đích | 0 | 0 | 365 | 0 | 0 | 0 | 0 | 12 | 377 |
| 3 | Người dùng | 0 | 0 | 350 | 0 | 0 | 0 | 0 | 27 | 377 |
| 4 | Đường dẫn menu | 0 | 8 | 369 | 0 | 0 | 0 | 0 | 0 | 377 |
| 5 | Màn hình | 0 | 24 | 353 | 0 | 0 | 0 | 0 | 0 | 377 |
| 6 | Trường nhập | 0 | 72 | 305 | 0 | 0 | 0 | 0 | 0 | 377 |
| 7 | Mặc định | 0 | 0 | 344 | 0 | 0 | 0 | 0 | 33 | 377 |
| 8 | Bắt buộc | 0 | 27 | 350 | 0 | 0 | 0 | 0 | 0 | 377 |
| 9 | Kiểm tra dữ liệu | 0 | 139 | 238 | 0 | 0 | 0 | 0 | 0 | 377 |
| 10 | Quyền | 0 | 238 | 59 | 3 | 0 | 0 | 0 | 77 | 377 |
| 11 | Phạm vi dữ liệu | 0 | 0 | 346 | 0 | 0 | 0 | 0 | 31 | 377 |
| 12 | Cấu hình | 0 | 8 | 369 | 0 | 0 | 0 | 0 | 0 | 377 |
| 13 | Điều kiện trước | 0 | 244 | 133 | 0 | 0 | 0 | 0 | 0 | 377 |
| 14 | Luồng tạo | 0 | 20 | 357 | 0 | 0 | 0 | 0 | 0 | 377 |
| 15 | Luồng sửa | 0 | 0 | 339 | 0 | 0 | 0 | 0 | 38 | 377 |
| 16 | Luồng xóa | 0 | 0 | 342 | 0 | 0 | 0 | 0 | 35 | 377 |
| 17 | Luồng hủy | 0 | 0 | 353 | 0 | 0 | 0 | 0 | 24 | 377 |
| 18 | Khôi phục | 0 | 0 | 361 | 0 | 0 | 0 | 0 | 16 | 377 |
| 19 | Chuyển trạng thái | 0 | 24 | 353 | 0 | 0 | 0 | 0 | 0 | 377 |
| 20 | Ngoại lệ | 0 | 35 | 342 | 0 | 0 | 0 | 0 | 0 | 377 |
| 21 | Tính toán | 0 | 36 | 341 | 0 | 0 | 0 | 0 | 0 | 377 |
| 22 | Nguồn dữ liệu | 0 | 21 | 356 | 0 | 0 | 0 | 0 | 0 | 377 |
| 23 | Tác động | 0 | 39 | 338 | 0 | 0 | 0 | 0 | 0 | 377 |
| 24 | Liên phân hệ | 0 | 21 | 356 | 0 | 0 | 0 | 0 | 0 | 377 |
| 25 | Tích hợp | 0 | 0 | 369 | 0 | 0 | 0 | 0 | 8 | 377 |
| 26 | Tự động hóa | 0 | 37 | 340 | 0 | 0 | 0 | 0 | 0 | 377 |
| 27 | Xử lý lỗi | 0 | 21 | 356 | 0 | 0 | 0 | 0 | 0 | 377 |
| 28 | Giới hạn | 0 | 0 | 354 | 0 | 0 | 0 | 0 | 23 | 377 |
| 29 | Khác biệt phiên bản | 0 | 0 | 366 | 0 | 0 | 0 | 0 | 11 | 377 |
| 30 | Khác biệt nền tảng | 0 | 0 | 359 | 0 | 0 | 0 | 0 | 18 | 377 |
| 31 | Bằng chứng | 0 | 377 | 0 | 0 | 0 | 0 | 0 | 0 | 377 |
| 32 | Khả năng kiểm thử | 0 | 96 | 0 | 0 | 0 | 0 | 0 | 281 | 377 |
| 33 | Nghiệm thu | 0 | 96 | 0 | 0 | 0 | 0 | 0 | 281 | 377 |
| 34 | Độ phủ vai trò | 0 | 96 | 0 | 0 | 0 | 0 | 0 | 281 | 377 |
| 35 | Phiên bản xác minh | 0 | 0 | 0 | 0 | 229 | 0 | 0 | 148 | 377 |

## Khách hàng & Liên hệ

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| cộng tác viên người dùng mô tả | Danh mục | P – – – – P – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P S | P1 | 22/22 |
| khách hàng | Danh mục | P ? ? P P P ? P P P ? P | P P ? ? – ? – P – P P P | ? P P ? ? ? P P P P S | P1 | 44/44 |
| khách hàng tệp đính kèm | Danh mục | P – – – – – – – – ? – – | – – – – – – – – – – P – | – P – – – – P ? ? ? S | P1 | — |
| mối quan hệ khách hàng bước/giai đoạn | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |

## Bảo mật thông tin khách hàng và dữ liệu nhạy cảm

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Bảo mật thông tin và phân quyền | Danh mục | P – – – – – – – – – – – | P – – – – – – P – – – – | – – – – – – P ? ? ? S | P1 | — |
| Các loại bảo mật thông tin | Danh mục | P – – – – – – – – – – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| Dữ liệu nhạy cảm khách hàng | Danh mục | P – – – – – – – – P – – | P – ? – – – – P – – – – | – – – – – – P ? ? ? S | P1 | — |
| Dữ liệu nhạy cảm khách hàng: số điện thoại, email và trường được bảo vệ | Danh mục | P – – – – – – – – P – – | P – – – – – – P – – – – | – – – – – – P ? ? ? S | P1 | — |
| Đánh dấu dữ liệu nhạy cảm | Danh mục | P – – – – – – – – – – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |

## Chăm sóc khách hàng, hỗ trợ và bảo hành

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| chi tiết lịch chăm sóc | Danh mục | P – – – – P – – P P – – | P – – – – – – – – – P – | – P – – – – P P P P ? | P2 | 22/22 |
| lịch chăm sóc | Danh mục | P – – – – P – – P P – – | P – ? – – – – – – – P – | – P P – ? – P P P P ? | P2 | 11/11 |
| yêu cầu hỗ trợ | Danh mục | P – ? P P P ? – P ? ? P | – – ? ? ? – – – P – P – | – P – – – ? P P P P ? | P2 | 22/22 |
| yêu cầu hỗ trợ danh mục | Danh mục | P – – – – P – – P – – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| yêu cầu hỗ trợ trạng thái | Danh mục | – – – – – – – P P – – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| đơn hàng chăm sóc cài đặt | Danh mục | P – – – – P – P P – – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |

## Tổng đài điện thoại

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| tổng đài | Danh mục | P ? ? – P P ? – P P ? – | P – ? ? – – – – – – P – | ? P – – – ? P P P P ? | P2 | 55/55 |

## Cài đặt CRM

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| khách hàng loại | Danh mục | P – – – – P – P P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |
| mẫu in | Danh mục | P – – – – P ? – P P – – | P – ? ? – – – – – – – – | – – – – – ? P P P P ? | P2 | 11/11 |
| mẫu tin nhắn | Danh mục | P – – – – P – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| mối quan hệ khách hàng | Danh mục | P – – – – P ? P P P – – | P – ? ? – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| nguồn khách hàng | Danh mục | P – – – – P – P P P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| ngành nghề | Danh mục | P – – – – P – P P P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| nhà sản xuất | Danh mục | P – – – – P – – P P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| quản lý quan hệ khách hàng tùy chọn | Danh mục | P – – – – P – – P – – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |
| sản phẩm danh mục | Danh mục | P – – – – P – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |
| sản phẩm nguồn gốc | Danh mục | P – – – – P – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |
| sản phẩm đơn vị | Danh mục | P – – – – P – – P P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| thuộc tính biến thể | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| thuộc tính biến thể giá trị | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| thư điện tử mẫu | Danh mục | P – – – – P – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| tiếp nhận bảo hành lý do | Danh mục | P – – – – P – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| tiếp nhận bảo hành phiếu | Bổ sung | P – – – – P – – P P – – | P – – – – – – – – – P – | – P – – – – P P P P ? | P1 | 11/11 |
| tiếp nhận bảo hành trạng thái | Bổ sung | – – – – – – – P P – – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P1 | — |
| trả lời nhanh mẫu | Bổ sung | – – – – – – – P P ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P1 | — |
| yêu cầu hỗ trợ mẫu | Bổ sung | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P1 | — |

## Tiếp thị qua thư điện tử

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| thư điện tử | Danh mục | P – – – – P – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |
| thư điện tử gốc | Danh mục | P – – – – P – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 22/22 |
| thư điện tử nhóm | Danh mục | P – – – – P – – P ? – – | – – – – – – – – P – – – | – – – – – – P P P P ? | P2 | 22/22 |

## Kho hàng & Xuất nhập tồn

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| bảng xuất nhập tồn | Danh mục | P – – – – – ? – – ? – – | – – – – – – – – P – – – | – – – – – – P ? ? ? ? | P2 | — |
| bảng xuất nhập tồn theo biến thể | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| kho | Danh mục | P ? ? P – P ? – – C ? P | P P ? ? ? ? P P – P P P | – P P ? – – P P P P ? | P0 | 22/22 |
| phiếu chuyển kho | Danh mục | P – – – – P – – – ? ? – | – P – – ? – P P – P P P | – P – ? – – P ? ? ? ? | P2 | — |
| phiếu kho phiếu | Danh mục | P – – – – – – – P P – – | P – – – – – – – – – P – | – P – – – – P P P P ? | P2 | 33/33 |
| phiếu nhập kho | Danh mục | P – – – – P – – P ? – – | – P ? – ? – P P – P P P | – P P – – – P P P P ? | P2 | 11/11 |
| phiếu xuất kho | Danh mục | P – – – – P – – P ? – – | – P – – ? – P P – P P P | – P P – – – P ? ? ? ? | P2 | — |

## Chiến dịch, cơ hội, tự động hóa và trang đích

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Autofly thủ công | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |
| biểu mẫu đăng ký | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |
| biểu mẫu đề nghị | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| chiến dịch | Danh mục | P ? ? – – P ? P P ? ? – | – P ? ? ? ? P P – P – P | – – – ? – ? P ? ? ? S | P1 | — |
| cơ hội | Danh mục | P ? ? – – P ? P P ? ? – | – P ? ? ? – P P – P P P | – P P ? – ? P P P P S | P1 | 11/11 |
| mẫu tự động hóa | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| mẫu tự động hóa danh mục | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P S | P1 | 22/22 |
| trang đích | Danh mục | P ? – – – P ? – – ? – – | – – ? ? – ? – – – – – – | – – – ? – ? P ? ? ? S | P1 | — |
| tác vụ tự động | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tự động hóa | Danh mục | P – – – – P ? – – ? – – | – – ? ? – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tự động hóa nhóm | Danh mục | P – – – – P – – – P – – | P – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |

## Đơn hàng, Báo giá & Hợp đồng

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| báo giá | Danh mục | P – ? P P P ? – P P ? P | P P ? ? ? – P P – P P P | – P P – ? – P ? ? ? S | P1 | — |
| báo giá tệp đính kèm | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| chính sách giá | Danh mục | P – – – – P – P P ? ? – | – – ? ? ? – – – P – P – | – P P ? – – P ? ? ? S | P1 | — |
| hợp đồng bán | Danh mục | P – ? – – P ? – P P ? – | P – – – ? – P P – – P – | – P – – – – P ? ? ? S | P1 | — |
| hợp đồng mua | Danh mục | P – – – – P – – P P – – | P – – – ? – P P – – P – | – P – – – – P P P P S | P1 | 22/22 |
| hợp đồng phương thức thanh toán | Danh mục | P – – – – P – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| phương thức thanh toán | Danh mục | P – – – – P – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| quà tặng chính sách | Danh mục | P – – – – P – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |
| điểm chính sách | Danh mục | P – – – – P – – P P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| điểm chính sách nhật ký | Danh mục | P – – – – P – – P – – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| đơn hàng bán | Danh mục | P – ? – – P ? P P P ? – | P P ? ? ? ? P P P P P P | ? P P ? ? ? P ? ? ? S | P1 | — |
| đơn hàng bán kỳ thanh toán | Danh mục | – – – – – – – – P – – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| đơn hàng bán thanh toán | Danh mục | P – – – – P – P P ? – – | – – – – – – – – – – P – | – P – – – – P P P P S | P1 | 11/11 |
| đơn hàng mua | Danh mục | P – – – – P – P P P ? – | P P ? ? ? ? P P – P P P | – P P ? – ? P P P P S | P1 | 11/11 |
| đơn hàng mua báo giá hợp đồng | Danh mục | P – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? S | P1 | — |
| đơn hàng mua thanh toán | Bổ sung | P – – – – P – – P ? – – | – – – – – – – – – – P – | – P – – – – P ? ? ? S | P1 | — |
| đơn hàng nguồn | Bổ sung | P – – – – P – P P P – – | P – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |

## Sản phẩm & Chính sách giá/quà/điểm

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| sản phẩm | Danh mục | P ? ? – – P ? – P P ? – | P – ? ? – ? – – – – P – | ? P P ? – ? P P P P ? | P2 | 66/66 |

## Tiếp thị qua tin nhắn

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| tin nhắn SMS | Danh mục | P – – – – P – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 22/22 |
| tin nhắn SMS nhóm | Danh mục | P – – – – P – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 22/22 |
| tin nhắn gốc | Danh mục | P – – – – P – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 22/22 |

## Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Facebook trang doanh nghiệp cuộc trao đổi | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| hoạt động trang doanh nghiệp | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 22/22 |
| mẫu trò chuyện | Danh mục | – – – – – – – – P C – – | P – – – – – – – – – – – | – – – – – – P ? ? ? ? | P0 | 0/33 |
| thông báo | Danh mục | P – ? – P P ? – P – ? – | – – ? ? ? ? – – – – – – | – – – ? – ? P P P P ? | P2 | 11/11 |

## Zalo ZNS

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| gốc tin nhắn Zalo | Danh mục | – – – – – – – – P – – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |

## Khảo sát / Bình chọn nội bộ

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| khảo sát nội bộ | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |

## Cài đặt chung & Tích hợp

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Cài đặt chung & Tích hợp | Danh mục | – – – – – – – P P – – – | – – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |
| kết nối ứng dụng thư điện tử cấu hình | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| máy chủ thư thư điện tử cấu hình | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| quận huyện | Danh mục | P – – – – P – – – P – – | P – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |
| quốc gia | Danh mục | P – – – – P – – P P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| thông báo tới ứng dụng kết nối | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tin nhắn SMS cấu hình | Danh mục | P – – – – P – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| toàn hệ thống nhãn | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P S | P1 | 22/22 |
| tài khoản ngân hàng cài đặt | Danh mục | – – – – – – – – P – – – | – – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |
| tỉnh thành | Danh mục | P – – – – P – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tổng đài cấu hình | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |

## Google Sheets

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Cấu hình tích hợp Google Sheets | Danh mục | P – ? – – – – – – P – – | P – – – – – – P – – – – | ? – – – ? – P ? ? ? ? | P2 | — |
| Dòng Google Sheets | Danh mục | P – – – – – – – – – – – | – – – – – – – – P – – – | – – – – ? ? P ? ? ? ? | P2 | — |
| Khách hàng | Danh mục | P – – P – – – – P – – P | – P – – – – – – – P – P | – – – – ? ? P ? ? ? ? | P2 | — |

## KiotViet

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Gian hàng KiotViet | Danh mục | P – – P – – – – – P – P | P – – – – – – – – – – – | ? – – – – – P ? ? ? S | P1 | — |
| Hóa đơn và đơn bán KiotViet | Danh mục | P – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? S | P1 | — |

## KiotViet Salon

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Cấu hình KiotViet Salon | Danh mục | P – ? – – – – – – P – – | P – – – – – – P – – – – | – – – – – – P ? ? ? S | P1 | — |
| Dòng hóa đơn KiotViet Salon | Danh mục | P – – – – – – – – – – – | – – – – – – – P P – – – | – – – – – – P ? ? ? S | P1 | — |
| Đơn từ KiotViet Salon | Danh mục | P – – – – P – – – – – – | – – – – – – – – P – – – | ? – – – – – P ? ? ? S | P1 | — |

## Phòng ban & Sơ đồ tổ chức

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| phòng ban | Danh mục | P – ? – – P ? – – P – – | P – – ? – – – – – – – – | – – P – – – P P P P ? | P2 | 22/22 |
| phòng ban vai trò | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 44/44 |

## Thảo luận & Bình luận

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| chủ đề thảo luận | Danh mục | P – – – – P – – P ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |

## Phân quyền & Xác thực tài khoản

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Phân quyền & Xác thực tài khoản | Danh mục | – – – – – – – P P – – – | – – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |
| bình luận | Danh mục | P – – – – P – – – ? – – | – – – – – – – – – – P – | – P – – – – P ? ? ? S | P1 | — |
| bộ lọc | Danh mục | P – – – – P – – – ? – – | – – – – – – – – – – – – | – – – – – ? P ? ? ? S | P1 | — |
| quy trình duyệt | Danh mục | – – – – P – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P S | P1 | 22/22 |
| trường tùy chỉnh | Danh mục | P – ? – – P ? – P P – – | P – ? ? – ? – – – – – – | – – – ? – ? P P P P S | P1 | 33/33 |

## Người dùng / Nhân viên

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| chờ duyệt người dùng | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 22/22 |
| người dùng | Danh mục | P – ? – P P ? – P P – – | P – – ? – – – – – – P – | – P P – – – P P P P ? | P2 | 33/44 |

## Hạch toán & Báo cáo tài chính

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| báo cáo tài chính | Danh mục | P – – – P – ? – P ? – – | – – ? ? ? – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |
| chứng từ hạch toán | Danh mục | – – – – – – – P P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 44/44 |
| tài khoản kế toán | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |

## Ngân sách

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Bảng đề nghị thay đổi hạng mục | Danh mục | P – – – – – – – – – ? – | – – ? – – – – – P – – – | – – – – – – P ? ? ? ? | P2 | — |
| hạng mục ngân sách | Danh mục | P – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? ? | P2 | — |
| ngân sách | Danh mục | P ? ? – P P ? – P – ? – | – P ? ? ? ? P P – P P P | – P P ? – ? P ? ? ? ? | P2 | — |
| ngân sách chi tiết nhật ký | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| Ô hạng mục gộp trong bảng so sánh ngân sách qua MCP | Danh mục | P – – – – – – – – – – – | – – – – – – – P P – – – | – – – – – – P ? ? ? ? | P2 | — |

## Yêu cầu chi phí

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| yêu cầu chi phí | Danh mục | P – – – P – – – P P – – | P – ? ? ? – P P – – P – | – P – – – – P ? ? ? ? | P2 | — |
| yêu cầu chi phí tệp đính kèm đề nghị | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |

## Quản lý Quỹ tiền

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| quỹ | Danh mục | P ? ? P P – ? – P P ? P | P P ? ? ? ? P P P P P P | – – P ? ? – P ? ? ? ? | P2 | — |

## Trao đổi trên Quỹ

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| quỹ bình luận | Danh mục | – – – – – – – – P – – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |

## Phiếu thu, Phiếu chi & Chuyển quỹ

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| phiếu chi | Danh mục | P – ? – P – – – P P ? – | P P ? ? ? – P P – P P P | – P P ? – – P P P P ? | P2 | 33/33 |
| phiếu chuyển quỹ | Danh mục | – – – – – – – – P ? – – | – P – – ? – P P – P – P | – – – – – – P ? ? ? ? | P2 | — |
| phiếu thu | Danh mục | P – ? – P – ? – P P ? – | P P ? ? ? ? P P – P P P | – P P ? – – P P P P ? | P2 | 33/33 |

## Công nợ phải thu / phải trả

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| khách hàng công nợ | Danh mục | P – – – – – – – P ? – – | – – – – – – – – P – – – | – – – – – – P ? ? ? S | P1 | — |

## Hồ sơ nhân sự

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| hồ sơ nhân sự | Danh mục | P – ? – – – ? – – P ? – | P – ? ? – ? – – – – – – | – – – – ? ? P ? ? ? ? | P2 | — |
| liên hệ gia đình | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 33/33 |
| liên hệ kỹ năng | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| liên hệ tệp đính kèm | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |
| liên hệ vai trò lịch sử | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| lịch sử liên hệ công việc | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |
| lịch sử liên hệ nhật ký | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |

## Hợp đồng lao động

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| hợp đồng lao động | Danh mục | P ? ? – P – ? – P P ? – | P – ? ? – – – – – – – – | – – – ? – – P ? ? ? ? | P2 | — |

## Sự cố nhân sự

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| nhân sự sự cố | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 22/33 |
| nhân sự sự cố liên hệ | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 22/22 |
| nhân sự sự cố loại | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| nhân sự sự cố trạng thái | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |

## Bảo hiểm nhân sự

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| bảo hiểm nhân sự | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 22/22 |
| bảo hiểm nhân sự giảm | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| bảo hiểm nhân sự giảm lý do | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| bảo hiểm nhân sự lương liên hệ thay đổi thông tin | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| bảo hiểm nhân sự mạng xã hội liên hệ | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |
| bảo hiểm nhân sự sức khỏe liên hệ | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 22/22 |
| bảo hiểm nhân sự tăng | Danh mục | – – – – – – – P P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |

## Đơn từ & Phê duyệt nhân sự

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Danh sách quy trình đơn từ | Danh mục | P – – – – – ? – – P ? – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |
| quy trình duyệt đơn từ nhân sự | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 33/33 |
| đơn từ nhân sự | Danh mục | P – ? – P – – P P ? – – | – – – – – ? P P – – P – | – P – – – – P P P P ? | P2 | 11/11 |

## Bảng lương & Tính lương

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| P3 quý lúc tạo dòng lương mới | Danh mục | P – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? ? | P2 | — |
| P3 tháng và P3 sáu tháng | Danh mục | P – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? ? | P2 | — |
| Phụ cấp chuyên cần trên dòng lương | Danh mục | P – – – – – – – – – ? – | – – – – – – – – P – – – | – – – – – – P ? ? ? ? | P2 | — |
| Phụ cấp giữ trẻ trên dòng lương | Danh mục | P – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? ? | P2 | — |
| Phụ cấp xăng xe trên dòng lương | Danh mục | P – – – – – – – – – ? – | – – – – – – – – P – – – | – – – ? – – P ? ? ? ? | P2 | — |
| Phụ cấp ăn trưa trên dòng lương | Danh mục | P – – – – – – – – – ? – | – – – – – – – – P – – – | – – – – – – P ? ? ? ? | P2 | — |
| Thu nhập sau thuế trên dòng lương | Danh mục | P – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? ? | P2 | — |
| Tổng thu nhập xuất bảng và Tổng thanh toán | Danh mục | P – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? ? | P2 | — |
| bảo hiểm bắt buộc | Danh mục | P – – – – – – – – – – – | – – – – – – – P P – – – | – – – – – – P ? ? ? ? | P2 | — |
| khen thưởng | Danh mục | P – ? – P – – – P P ? – | P – ? ? – – P P – – – – | – – P ? – – P P P P ? | P2 | 22/22 |
| khen thưởng quy trình duyệt | Danh mục | – – – – P – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 22/22 |
| khen thưởng yêu cầu hỗ trợ | Danh mục | – – – – – – – P P ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| lương nhân viên | Danh mục | P – – – – – – – P P – – | P – – – – – – – – – P – | – P – – – – P P P P ? | P2 | 11/22 |
| lương theo ngày công | Danh mục | P – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? ? | P2 | — |
| lương thực lĩnh sau tạm ứng | Danh mục | P – – – – – – – – – – – | – – – – – – – P P – – – | – – – – – – P ? ? ? ? | P2 | — |
| nhân sự bảng lương | Bổ sung | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P1 | — |
| thuế thu nhập cá nhân | Bổ sung | P – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? ? | P1 | — |
| tiền làm thêm giờ | Bổ sung | P – – – – – – – – – – – | – – – – – – – P P – – – | – – – – – – P ? ? ? ? | P1 | — |
| quỹ nội bộ và tiền phạt | Bổ sung | P – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? ? | P1 | — |
| nhân sự tiền công thu nhập | Bổ sung | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P1 | — |

## Tạm ứng lương

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| tạm ứng lương | Danh mục | P – – – P – – – P ? – – | – P ? – – ? P P – P P P | – P – – – – P P P P ? | P2 | 11/11 |
| tạm ứng lương quy trình duyệt | Danh mục | – – – – P – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 22/22 |
| tạm ứng lương yêu cầu hỗ trợ | Danh mục | P – – – – – – P P ? – – | – – – – – – – P P – P – | – P – – – – P P P P ? | P2 | 22/22 |
| tạm ứng lương yêu cầu hỗ trợ chi tiết | Danh mục | P – – – – – – – P – – – | – – – – – – – – – – P – | – P – – – – P P P P ? | P2 | 11/11 |

## Nhật ký truy cập dữ liệu nhạy cảm HRM

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| nhân sự nhạy cảm dữ liệu nhật ký | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |

## Cài đặt nhân sự

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Cài đặt nhân sự | Danh mục | – – – – – – – P P – – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | 0/11 |
| chính sách | Danh mục | P ? ? – – P ? – P – ? – | – – ? ? ? – – – – – – – | – – – ? – – P ? ? ? ? | P2 | — |
| công việc loại | Danh mục | – – – – – – – – P – – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| doanh nghiệp bảo hiểm đã thanh toán | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |
| gia đình | Danh mục | – – – – – – – – P – – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| gia đình phụ cấp | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| hoa hồng đánh giá | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| học vấn cấp | Danh mục | – – – – – – – – P – – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |
| hợp đồng loại | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| hợp đồng thời gian | Danh mục | – – – – – – – – P – – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| khác phụ cấp | Danh mục | – – – – – – – – P – – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| làm việc ca | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |
| mối quan hệ | Danh mục | P – – – – P ? – P – – – | – – ? ? – – – – – – – – | – – – ? – – P ? ? ? ? | P2 | — |
| nghỉ phép loại | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |
| ngày nghỉ | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – P – – – P ? ? ? ? | P2 | — |
| thuế | Bổ sung | P – – – P – ? P P – ? – | – – ? ? – – P – – – – – | – – – ? ? – P P P P ? | P1 | 11/11 |
| thời gian làm việc thiết lập | Bổ sung | – – – – – – – P P – – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P1 | — |
| người dùng nghỉ phép ngày | Bổ sung | – – – – – – – – P – – – | – – – – – – – – – – – – | – – – – – – P P P P ? | P1 | 11/11 |
| ngày phép | Bổ sung | – – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? ? | P1 | — |
| ngôn ngữ học vấn cấp | Bổ sung | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P1 | — |

## Thuế thu nhập cá nhân

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| thuế thu nhập cá nhân | Danh mục | P – – – – – – – P P – – | P – – – – – P – – – – – | – – – – – – P P P P ? | P2 | 55/55 |

## Phúc lợi & Khen thưởng

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| nhân sự phúc lợi | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |

## Chấm công

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| chấm công nhật ký | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |

## Cài đặt tiêu chí KPI

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| cài đặt tiêu chí đánh giá | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |

## Nhóm chỉ tiêu KPI

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| nhóm chỉ tiêu | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? ? | P2 | — |

## nhóm chỉ tiêu danh mục

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| nhóm chỉ tiêu danh mục | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 55/55 |

## Phiếu giao KPI

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| phiếu giao chỉ tiêu | Danh mục | P – – – – – – – – P – – | P – – – – – – – – – P – | – P – – – – P ? ? ? ? | P2 | — |

## Tính toán chỉ số KPI

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Tỷ lệ hoàn thành và điểm chỉ tiêu KPI v3 | Danh mục | P – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? ? | P2 | — |
| chỉ số công việc | Danh mục | – – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? ? | P2 | — |

## Cấu hình KPI

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Trọng số các dòng chỉ tiêu phiếu KPI v3 mới | Danh mục | P – – – – – – – – – – – | – – – – – – – P P – – – | – – – – – – P ? ? ? ? | P2 | — |
| phiếu giao chỉ tiêu | Danh mục | P – – – – – – – P P – – | P – – – – – – – – – P – | – P – – – – P P P P ? | P2 | 33/66 |

## Cài đặt KPI

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| chỉ tiêu hiệu suất mẫu | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 11/11 |
| chỉ tiêu hiệu suất mẫu danh mục | Danh mục | – – – – – – – – P P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 22/22 |
| chỉ tiêu hiệu suất tiêu chí | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P P P P ? | P2 | 33/33 |

## Lịch đi tuyến & Check-in điểm bán

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Chi tiết khách chăm sóc theo kỳ | Danh mục | P – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? S | P1 | — |
| Danh sách Lịch đi tuyến | Danh mục | P – – – – – – – – – – – | – – – – – – – – P – – – | – – – – – – P ? ? ? S | P1 | — |
| lịch đi tuyến | Danh mục | P – – – P P ? – – P ? – | P P ? ? – – – – – P – P | – – – – – – P P P P S | P1 | 33/33 |
| lịch đi tuyến chi tiết | Danh mục | – – – – – – – – P – – – | – – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |
| tuyến | Danh mục | P – – P P P ? P P P ? P | P P ? ? ? – – – – P – P | – – – – – – P ? ? ? S | P1 | 0/22 |

## Quyền truy cập & thao tác theo phân hệ

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Facebook | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| Google dịch | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| Google giọng nói sang văn bản | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| WhatsApp | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| Zalo | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| biểu mẫu đăng ký | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| báo cáo phản hồi báo cáo | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| báo cáo tài chính | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| báo giá | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| báo giá kỳ thanh toán cấu hình | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| bảng xuất nhập tồn | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| bảng xuất nhập tồn theo biến thể | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| bảo hiểm nhân sự | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| bảo hiểm nhân sự giảm | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| bảo hiểm nhân sự mạng xã hội liên hệ | Danh mục | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| thẻ kho | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| thẻ kho theo biến thể | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tính lại bảng xuất nhập tồn | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| chính sách giá | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| quản lý quan hệ khách hàng yêu cầu hỗ trợ | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| quà tặng chính sách | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| điểm chính sách | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| khách hàng điểm danh sách | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| điểm chính sách nhật ký | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| loại công việc | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tiếp nhận bảo hành phiếu | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| sản phẩm | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| thuộc tính biến thể | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| thuộc tính biến thể giá trị | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| đơn hàng bán | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| đơn hàng bán nhân viên bán hàng xuất sắc | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| đơn hàng bán thanh toán | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| đơn hàng bán kỳ thanh toán | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| đơn hàng mua | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |
| đơn hàng mua thanh toán | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| thông báo tới ứng dụng kết nối | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| lịch chăm sóc | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| người dùng | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| chờ duyệt người dùng | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| nguồn khách hàng | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| khách hàng loại | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| ngành nghề | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| mối quan hệ khách hàng | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| đơn hàng nguồn | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| phương thức thanh toán | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| sản phẩm danh mục | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| nhà sản xuất | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| sản phẩm đơn vị | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| sản phẩm nguồn gốc | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| quốc gia | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tỉnh thành | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| quận huyện | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| trường tùy chỉnh | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| chiến dịch | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| cơ hội | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| phiếu kho chi tiết | Bổ sung | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| đơn hàng lợi nhuận | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| kho | Bổ sung | – – – – – – – – – C – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P0 | — |
| hợp đồng phương thức thanh toán | Bổ sung | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| hợp đồng bán | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| hợp đồng mua | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| khách hàng tệp đính kèm | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| khách hàng công nợ | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tổng đài | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| khách hàng | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| giao hàng đối tác | Bổ sung | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tiếp nhận bảo hành lý do | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tiếp thị qua thư điện tử | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| thư điện tử nhóm | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| thư điện tử gốc | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| mẫu in | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| cộng tác viên người dùng mô tả | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| chỉ tiêu hiệu suất báo cáo cộng tác viên | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| chỉ tiêu hiệu suất báo cáo khách hàng | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| chỉ tiêu hiệu suất báo cáo phòng ban | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |
| chỉ tiêu hiệu suất báo cáo người dùng | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |
| chỉ tiêu hiệu suất báo cáo biểu mẫu đăng ký | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| máy chủ thư thư điện tử cấu hình | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| thư điện tử gửi qua | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| kết nối ứng dụng thư điện tử cấu hình | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tổng đài cấu hình | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| đơn hàng bán cấu hình | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tin nhắn SMS cấu hình | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| phòng ban | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| phòng ban vai trò | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| phiếu nhập kho | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| phiếu xuất kho | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| phiếu chuyển kho | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| phiếu kho phiếu | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| hộp thư | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| công việc | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| mẫu công việc | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| danh mục mẫu công việc | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| dự án trình đơn | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| dự án | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| thư điện tử mẫu | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| chỉ tiêu hiệu suất báo cáo yêu cầu hỗ trợ | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| quy trình duyệt | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| đơn từ nhân sự quy trình duyệt | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| trang đích | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| chỉ tiêu hiệu suất | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| chỉ tiêu hiệu suất hàng đầu người dùng | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| phiếu giao chỉ tiêu | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| nhóm chỉ tiêu danh mục | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| chủ đề thảo luận | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| mối quan hệ khách hàng bước/giai đoạn | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| chỉ tiêu hiệu suất báo cáo công việc | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| người dùng báo cáo | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| hồ sơ nhân sự | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| nhân sự sự cố | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| thuế thu nhập cá nhân | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| nhân sự phúc lợi | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| hợp đồng lao động | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| nhân sự bảng lương | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| lương nhân viên | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| nhân sự tiền công thu nhập | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| hoa hồng đánh giá | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tạm ứng lương | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| khen thưởng | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| doanh nghiệp bảo hiểm đã thanh toán | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| nhân sự | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| làm việc ca | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| ngày nghỉ | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| chấm công nhật ký | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| giờ làm việc | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| cổng khách hàng cài đặt | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| lịch đi tuyến | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| thêm mới lịch đi tuyến | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| ngân sách | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| sao chép ngân sách | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| chứng từ hạch toán | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |
| tài khoản kế toán | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| số dư đầu kỳ tài khoản kế toán | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| phiếu thu | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| phiếu chi | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| phiếu chuyển quỹ | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| quỹ | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |
| đơn từ nhân sự | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| thêm mới đơn từ nhân sự | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| yêu cầu chi phí | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| người quản lý quỹ | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tin nhắn Zalo nhóm | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| gốc tin nhắn Zalo | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tin nhắn Zalo | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| hệ thống nhật ký | Bổ sung | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tạm ứng lương quy trình duyệt | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| khen thưởng quy trình duyệt | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| tạm ứng lương yêu cầu hỗ trợ | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| đơn hàng chi tiết thuộc tính cài đặt | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| đơn hàng từ hợp đồng cài đặt | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| đơn hàng kỳ thanh toán cấu hình | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |
| hợp đồng kỳ thanh toán cấu hình | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| yêu cầu hỗ trợ cuộc hẹn | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| quà tặng chính sách cài đặt | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| toàn hệ thống nhãn | Bổ sung | – – – – – – – – – P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |

## Quản lý Dự án

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| dự án | Danh mục | P – ? – – – ? – P P – – | P – ? ? – – P P – P P P | – – P – – – P P P P S | P1 | 33/33 |
| dự án bước/giai đoạn | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P S | P1 | 22/22 |
| dự án trình đơn | Danh mục | – – – – – – – – P ? – – | – – – – – – – – – – – – | – – – – – – P P P P S | P1 | 11/11 |

## Quản lý Công việc

| Tính năng | Nguồn | 01–12 | 13–24 | 25–35 | Ưu tiên | Ca đạt / tổng |
| --- | --- | --- | --- | --- | --- | --- |
| bình luận công việc | Danh mục | P – – – – P – – P ? – – | – – – – – – – – – – P – | – P – – – – P ? ? ? S | P1 | — |
| công việc | Danh mục | P ? ? – P P ? – P P ? – | P P ? ? ? ? P P – P P P | ? P P ? ? ? P P P P S | P1 | 66/66 |
| danh mục mẫu công việc | Danh mục | – – – – – – – – – ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| loại công việc | Danh mục | P – – – – P – – P P – – | P – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
| mẫu công việc | Danh mục | – – – – P – – – P ? – – | – – – – – – – – – – – – | – – – – – – P ? ? ? S | P1 | — |
