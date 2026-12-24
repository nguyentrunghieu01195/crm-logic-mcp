# Bảo mật thông tin liên phân hệ: Chiến dịch, AutoFly, Marketing, tổng đài và chăm sóc

Bảo mật thông tin theo trường, quyền truy cập phân hệ và các thiết lập riêng của từng nghiệp vụ là những lớp tách biệt. Quyền thực hiện một thao tác được phép không đương nhiên cấp quyền đọc giá trị đầy đủ; dữ liệu bị che cũng không tự chứng minh nghiệp vụ đã thất bại.

## Chiến dịch và cơ hội

Tại **Sửa chiến dịch → Cài đặt chiến dịch → Ẩn thông tin cơ hội → Ẩn thông tin**, người có quyền cập nhật chiến dịch thiết lập phạm vi che riêng cho chiến dịch đó.

| Điều kiện | Lớp Ẩn thông tin cơ hội | Bảo mật trường khách |
|---|---|---|
| Tắt Ẩn thông tin | Không áp dụng lớp ẩn này | Vẫn kiểm tra cấu hình trường/quyền đọc |
| Bật, người xem là người phụ trách chiến dịch hoặc người được giao nhận chính cơ hội | Không áp dụng lớp ẩn này với người này | Vẫn kiểm tra cấu hình trường/quyền đọc |
| Bật, người xem không thuộc hai vai trò trên | Email, số điện thoại và ảnh thu nhỏ khách bị che ở các trường đã đối chiếu | Không tự cấp quyền đọc đầy đủ, kể cả có Xem tất cả cơ hội |
| Khi chuyển người nhận | Đánh giá lại theo vai trò hiện tại | Vẫn là lớp riêng |

Cơ hội đang bị ẩn thông tin đối với người xem bị chặn sao chép. Điều kiện truy cập chiến dịch và các điều kiện khác vẫn cần đáp ứng. Không dùng bản sao hoặc chứng từ liên quan để cố lấy giá trị bị hạn chế.

## AutoFly: đầu vào AI và quyền xem/sửa kết quả

- **Đồng ý gửi dữ liệu lên AI** là lựa chọn của bước AI, khác quyền đọc/sửa thông tin nhạy cảm trên CRM. Màn chạy xem trước cảnh báo khi chưa đồng ý, kết quả có thể không chính xác hoặc không có dữ liệu. Đã đối chiếu lựa chọn được lưu, chưa xác nhận toàn bộ luồng truyền dữ liệu thực tế ở mọi loại AutoFly. Chỉ chọn trường cần thiết và được tổ chức cho phép dùng.
- Trong đề xuất cập nhật hồ sơ khách, quyền đọc dữ liệu được đánh giá theo chính người xem và người phụ trách khách. Quyền sửa không làm mất hạn chế đọc. Dòng bị hạn chế đọc được che cả giá trị trước và sau, kể cả kiểu trường lựa chọn.
- **Chọn tất cả** và lưu ở thẻ kết quả AutoFly loại dòng bị đánh dấu hạn chế. Những dòng khác có thể được chọn riêng, người dùng vẫn cần quyền sửa hồ sơ và được kiểm tra khi lưu.
- Quyền duyệt hành động của AutoFly, quyền sửa hồ sơ, quyền sửa dữ liệu nhạy cảm và quyền đọc dữ liệu nhạy cảm là những kiểm tra khác nhau. Không coi quyền duyệt là quyền đọc tất cả.
- Không xem kết quả chạy AI hoặc giá trị đã che là bằng chứng trường trên CRM đã sửa. Đối chiếu trạng thái, đối tượng, trường đã áp dụng và nhật ký đúng lần chạy.

## Ma trận kênh và phạm vi

| Phân hệ / thao tác | Logic đã đối chiếu | Giới hạn xác minh |
|---|---|---|
| Tổng đài gọi từ liên hệ | Giao diện kiểm tra phân hệ Tổng đài và quyền thao tác gọi, độc lập với quyền hiện số rõ. Cuộc gọi được phép có thể thực hiện không cần cấp lại quyền hiển thị. | Không xác nhận mọi nhà cung cấp/cấu hình; cần kiểm tra máy nhánh và quyền thực tế. |
| Nhật ký cuộc gọi gắn khách | Tên, số, địa chỉ và ảnh khách liên kết dùng quy tắc thông tin khách theo người xem. | Không suy tất cả trường nhà cung cấp hoặc nhật ký ngoài CRM đều tương tự. |
| Xuất Excel danh sách cuộc gọi | Kiểm tra quyền Tổng đài, dùng giá trị hiển thị có kiểm tra bảo mật. | Chưa chạy export thực tế; không dùng để lấy dữ liệu hạn chế. |
| SMS Marketing | Quyền thêm SMS, dữ liệu và cấu hình nhà cung cấp được kiểm tra riêng. Số hiển thị ở lịch sử SMS gắn khách dùng bảo mật trường điện thoại. | Không coi quyền tạo hoặc trạng thái gửi là quyền đọc số; chưa kiểm thử từng nhà cung cấp. |
| Email Marketing | Quyền tạo Email riêng với quyền đọc email khách. Email người nhận trong lịch sử có kiểm tra bảo mật trường email. | Tạo được chiến dịch không bảo đảm gửi thành công. Chỉ gửi đúng tập khách được phép. |
| ZNS | Số người nhận lịch sử gắn khách/liên hệ dùng quy tắc thông tin tương ứng. | Không suy mọi tin hoặc tài khoản Zalo khác có cùng chính sách. |
| Ticket | Thông tin liên kết tên, liên hệ, số điện thoại khẩn cấp và email được đối chiếu với bảo mật khách/người liên hệ. | Không đồng nhất quyền tiếp nhận với quyền đọc trường. |
| Tiếp nhận bảo hành | Tên, địa chỉ, email, điện thoại khách liên kết dùng quy tắc trường khách tương ứng. | Không suy toàn bộ phiếu hoặc tệp đính kèm có cùng cơ chế. |
| KPI v3 mở nguồn chỉ tiêu | Kiểm tra truy cập kết quả của người được tính và chỉ tiêu hỗ trợ xem nguồn. | Chưa đủ bằng chứng kiểm thử bảo mật từng trường cho tất cả nguồn KPI; quyền xem điểm không phải quyền đọc toàn bộ dữ liệu khách. |
| Facebook tự động ẩn bình luận | Tùy chọn xử lý bình luận Fanpage, ẩn tất cả hoặc ẩn bình luận có số điện thoại; hai lựa chọn loại trừ nhau trên màn cấu hình. | Không phải thiết lập quyền đọc trường khách CRM, không đảm bảo xóa bình luận lịch sử hay áp dụng cho mọi loại tương tác. |

## Sơ đồ đối soát thuận và ngược

- Hồ sơ khách/liên hệ → thiết lập bảo mật trường + quyền đọc của người đang xem → thông tin hiển thị trong các phân hệ đã đối chiếu.
- Chiến dịch → thiết lập Ẩn thông tin cơ hội + người phụ trách chiến dịch/người nhận chính → lớp ẩn riêng → bảo mật trường khách vẫn áp dụng.
- AutoFly → điều kiện đầu vào và chấp thuận dữ liệu AI → đề xuất kết quả → quyền đọc trường khi xem trước → chọn dòng được phép → quyền sửa hồ sơ và thao tác lưu.
- Tổng đài / Marketing → quyền thao tác nghiệp vụ + cấu hình kênh và dữ liệu người nhận → kết quả gửi/gọi → quyền đọc trường khi xem nhật ký.
- Báo cáo/KPI → quyền truy cập + tập dữ liệu và công thức → nguồn chỉ tiêu; đánh giá quyền xem trường riêng, không mặc định đồng nhất với hồ sơ.

Nếu lịch sử gửi/gọi thành công nhưng số hay email xuất hiện dưới dạng dấu sao, trước hết kiểm tra bảo mật hiển thị; không tự thay giá trị trên hồ sơ hay gửi/gọi lại chỉ để lấy số thật. Nếu thấy một màn hoặc tệp không nhất quán với chính sách đã cấu hình, báo quản trị hoặc bộ phận hỗ trợ, giữ dữ liệu riêng và dùng môi trường giả lập được phép để kiểm tra. Không chia sẻ thông tin nhạy cảm cho bên khác khi chưa được phép.


## Kiểm tra cấu hình AutoFly trước khi chạy và lưu

Đổi phân hệ đầu vào, bỏ trường kết quả, đổi tên hiển thị hoặc ánh xạ kết quả tới trường CRM là các thay đổi khác nhau. Kiểm tra lại trường dữ liệu, phạm vi thời gian, kỹ năng được bật và liên kết trường đích trước khi chạy. Khi bật kỹ năng cập nhật khách hàng cần có ánh xạ hợp lệ; đóng ngăn cấu hình không đồng nghĩa đã chạy hoặc ghi dữ liệu. Quyền xem kết quả, quyền sửa trường và quyền duyệt là các điều kiện riêng. Chưa xác minh mọi loại dữ liệu được chuyển tới AI, quyền của tác vụ khi người dùng đổi quyền sau khi kích hoạt, hay kết quả lịch sử ở tất cả kênh. Không thử với dữ liệu thật để xác minh quyền.
