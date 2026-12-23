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
2. Vào **Khách hàng**, kiểm tra email khách, email liên hệ, điện thoại khách và điện thoại liên hệ của khách đang hoạt động. Nếu email và số dẫn đến khách khác nhau, ưu tiên kết quả email; không tự gộp. Không tìm theo tên. Khách trùng không có chiến dịch hợp lệ thì dùng lại; nếu có chiến dịch cho phép trùng cơ hội và tất cả cặp trường định danh bị trùng đều được phép trùng cả ở khách và người liên hệ chính, có thể tạo hồ sơ mới. Nếu dùng lại khách cũ, kiểm tra liên hệ thuộc chính hồ sơ đó; gửi form không ghi đè toàn bộ hồ sơ cũ.
3. Với hồ sơ mới, xác nhận tên, thông tin liên hệ, **Nguồn khách hàng** và các trường tùy chỉnh cần lưu. Nguồn mặc định khi không gửi nguồn là **Ladipage**; nguồn có thể được tạo nếu chưa có và lưu hợp lệ. Nếu đã tạo trường kiểu chọn, đảm bảo giá trị tồn tại trong danh sách; mục chưa có không tự được thêm. Với kiểu Ngày giờ, giá trị chỉ có ngày được bổ sung giờ 00:00:00.
4. Nếu mong đợi có cơ hội, vào chiến dịch tương ứng và kiểm tra cơ hội liên kết đúng hồ sơ/liên hệ. Có hồ sơ chưa đồng nghĩa có cơ hội: chiến dịch phải hợp lệ, và việc tạo còn phụ thuộc thiết lập cho phép lặp cơ hội. Cơ hội mới có tên ghép Tên liên hệ – Tên khách hàng. Khi cần kiểm tra người nhận, đối chiếu tên đăng nhập Getfly đã cấu hình bên nguồn.
5. Nếu theo dõi UTM, tách riêng ba kết quả: lượt gửi ghi nhận, hồ sơ tồn tại và bản ghi theo dõi được tạo. Bước ghi UTM nằm ở nhánh xử lý tạo cơ hội mới, không phải mọi lượt gửi. Không dùng số dòng UTM làm số lượt gửi toàn bộ.

## Nếu chưa khớp

- **Không thấy mục Công cụ hoặc Tích hợp:** nhờ quản trị viên đối chiếu quyền Truy cập quản trị.
- **Không thấy lượt Ladipage:** kiểm tra lại phía nguồn, loại yêu cầu và khoảng thời gian. Không kết luận chỉ từ việc thiếu một dòng trong màn đối soát.
- **Có lượt nhưng thiếu hồ sơ hoặc cơ hội:** kiểm tra kết quả của lượt đó; tra email và điện thoại trong cả hồ sơ khách và liên hệ của khách đang hoạt động, đối chiếu điều kiện chiến dịch và cho phép trùng dữ liệu của các trường đã khớp. Trạng thái xử lý không thay cho việc mở bản ghi nghiệp vụ.
- **Thiếu một trường:** so trường còn hiệu lực, loại trường và lựa chọn hợp lệ. Kiểm tra đang xem hồ sơ khách mới hay hồ sơ đã có.
- Không khẳng định đồng bộ dữ liệu cũ, tần suất xử lý, thử lại, phạm vi theo gói hiện hành hoặc việc đồng bộ hai chiều nếu chưa có xác nhận riêng cho kết nối đang dùng.
