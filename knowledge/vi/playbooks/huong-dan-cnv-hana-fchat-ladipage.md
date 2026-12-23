# Đối soát tích hợp CNV Loyalty, Hana AI, Fchat và Ladipage

## Bắt đầu từ đúng màn hình

Người có quyền **Truy cập quản trị** mở **Cài đặt → Tích hợp → Tích hợp phần mềm khác**, chọn đúng thẻ và bấm **Kết nối** để đọc hướng dẫn. Cả bốn thẻ chỉ hiển thị nội dung hỗ trợ và liên kết; việc mở được thẻ không chứng minh đã cài xong hoặc đã có dữ liệu sang Getfly. Quyền và gói dịch vụ bên đối tác là điều kiện riêng.

| Thẻ | Hướng dẫn mở từ Getfly | Cách đối soát |
|---|---|---|
| CNV Loyalty | Mục Kết nối Getfly thuộc Cổng kết nối dữ liệu của CNV Loyalty | Xác định loại dữ liệu và chiều chuyển theo tài liệu đối tác đang áp dụng, rồi kiểm tra bản ghi thực tế ở hệ thống đích. Không suy rằng điểm, hạng hoặc lịch sử tích điểm đã đồng bộ. |
| Hana AI | Bài tạo quy trình đưa thông tin khách hàng từ Hana.ai sang Getfly CRM, trong liên kết ghi dành cho gói Nâng cao | So lượt đã xử lý theo quy trình với hồ sơ CRM. Thông tin khách khớp không xác nhận hội thoại hoặc dữ liệu đồng bộ ngược. Gói và phạm vi hiện hành do đối tác xác nhận. |
| Fchat | Hướng dẫn Fchat–Getfly bên Fchat | Kiểm tra cấu hình do đối tác hướng dẫn và đối chiếu từng đối tượng mong đợi. Ngăn Getfly không có nút Lưu hay kết quả đồng bộ riêng. |
| Ladipage | Bài tích hợp trên Wiki Getfly | Kiểm tra được lượt nhận, khách/liên hệ và cơ hội theo các bước dưới đây. |

## Ladipage: kiểm tra một lượt gửi đã có

1. Khoanh thời điểm và biểu mẫu ở phía nguồn. Trong Getfly, vào **Cài đặt → Công cụ → Request hệ thống**. Chọn **Loại yêu cầu: Ladipage** và lọc **Khoảng thời gian**. Xem cột **Result** của dòng tương ứng. Chỉ chia sẻ kết luận đã ẩn thông tin cá nhân, không sao chép toàn bộ nội dung lượt gửi.
2. Vào **Khách hàng**, kiểm tra hồ sơ đang hoạt động theo điện thoại trước, rồi email nếu không khớp. Getfly không dùng tên để nhận diện hồ sơ có sẵn. Nếu có hai hồ sơ khác nhau, đối chiếu hồ sơ khớp điện thoại trước. Nếu khách đã có sẵn, mở mục Liên hệ để kiểm tra; gửi form không ghi đè toàn bộ hồ sơ cũ.
3. Với hồ sơ mới, xác nhận tên, thông tin liên hệ, **Nguồn khách hàng** và các trường tùy chỉnh cần lưu. Nguồn mặc định khi không gửi nguồn là **Ladipage**; nguồn có thể được tạo nếu chưa có và lưu hợp lệ. Nếu đã tạo trường kiểu chọn, đảm bảo giá trị tồn tại trong danh sách; mục chưa có không tự được thêm. Với kiểu Ngày giờ, giá trị chỉ có ngày được bổ sung giờ 00:00:00.
4. Nếu mong đợi có cơ hội, vào chiến dịch tương ứng và kiểm tra cơ hội liên kết đúng hồ sơ/liên hệ. Có hồ sơ chưa đồng nghĩa có cơ hội: chiến dịch phải hợp lệ, và việc tạo còn phụ thuộc thiết lập cho phép lặp cơ hội. Cơ hội mới có tên ghép Tên liên hệ – Tên khách hàng. Khi cần kiểm tra người nhận, đối chiếu tên đăng nhập Getfly đã cấu hình bên nguồn.
5. Nếu theo dõi UTM, tách riêng ba kết quả: lượt gửi ghi nhận, hồ sơ tồn tại và bản ghi theo dõi được tạo. Bước ghi UTM nằm ở nhánh xử lý tạo cơ hội mới, không phải mọi lượt gửi. Không dùng số dòng UTM làm số lượt gửi toàn bộ.

## Nếu chưa khớp

- **Không thấy mục Công cụ hoặc Tích hợp:** nhờ quản trị viên đối chiếu quyền Truy cập quản trị.
- **Không thấy lượt Ladipage:** kiểm tra lại phía nguồn, loại yêu cầu và khoảng thời gian. Không kết luận chỉ từ việc thiếu một dòng trong màn đối soát.
- **Có lượt nhưng thiếu hồ sơ hoặc cơ hội:** kiểm tra kết quả của lượt đó; tra hồ sơ cũ bằng điện thoại hoặc email, rồi đối chiếu điều kiện chiến dịch. Trạng thái xử lý không thay cho việc mở bản ghi nghiệp vụ.
- **Thiếu một trường:** so trường còn hiệu lực, loại trường và lựa chọn hợp lệ. Kiểm tra đang xem hồ sơ khách mới hay hồ sơ đã có.
- Không khẳng định đồng bộ dữ liệu cũ, tần suất xử lý, thử lại, phạm vi theo gói hiện hành hoặc việc đồng bộ hai chiều nếu chưa có xác nhận riêng cho kết nối đang dùng.
