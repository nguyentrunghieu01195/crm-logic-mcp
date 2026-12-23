# Chăm sóc khách hàng và AutoFly: tra cứu theo đúng nghiệp vụ

Lịch chăm sóc, khối AutoFly trên hồ sơ và Marketing Automation là ba nơi khác nhau. **Lịch chăm sóc** lưu kế hoạch, người chăm và kết quả. **AutoFly trong hồ sơ khách** chạy mẫu AI cho khách đang mở và có lịch sử riêng. **Marketing Automation** là nơi cấu hình quy trình tự chạy theo điều kiện. Kết quả phân tích không chứng minh đã gọi, đã nhắc khách hoặc đã tạo lịch.

## Lịch chăm sóc và lần gọi lại

Trong giao diện CRM đã rà, mục Lịch chăm sóc không hiển thị ở menu Chăm sóc khách hàng hay trong tab hồ sơ khách. Xác nhận giao diện đang dùng và quyền trước khi chỉ đường vào. Các quy tắc dưới đây áp dụng cho luồng lịch chăm sóc đã được xác minh; không hứa có nút trên mọi triển khai.

1. Lịch mới chưa được tính là đã chăm. Người có quyền xử lý có thể tự đăng ký khi lịch còn Mới, hoặc phân công người chăm khi lịch Mới/Đang xử lý. Phân công chuyển sang Đang xử lý và ghi thời điểm phân công.
2. Khi hoàn tất một lịch Đang xử lý, ghi kết quả về khách và trạng thái Thành công/Thất bại. Nếu Thất bại thì chọn thêm loại kết quả chăm sóc, chẳng hạn không nghe máy, bận hoặc không gọi được. Nếu chọn Khác, điền ghi chú tương ứng.
3. Với kịch bản gọi không thành công, lịch hoàn tất Thất bại có thể sinh lịch gọi lại. Khoảng giữa các mốc = số ngày × 24 giờ + số giờ; lần thứ n được tính tại thời điểm ghi nhận thất bại cộng n lần khoảng đó. Kịch bản dùng số lần đã cấu hình; đặt 0 lần không phát sinh lịch. Đây là các lịch mới, không phải xác nhận cuộc gọi đã được thực hiện. Không suy từ việc Hủy, quá hạn hoặc một trao đổi thường rằng đã gọi lại.
4. Đối soát đúng hồ sơ, lịch gốc, người chăm, thời điểm chăm và kết quả đã ghi. Quyền tạo không thay quyền xử lý lịch.

## Giao một mẫu AutoFly trong hồ sơ

1. Mở hồ sơ khách → **Autofly - đồng nghiệp số → Giao việc cho Autofly**. Chờ mô hình AI và hạn mức tải xong. Nếu chưa cấu hình AI, quản trị có **Truy cập quản trị** thực hiện phần kết nối; quyền sửa khách không cấp quyền quản trị.
2. Bấm bánh răng của mẫu. Ở phần đầu vào, **Trao đổi khách hàng** và **Trao đổi Circle** có khoảng nhìn lại riêng. Đó là dữ liệu đưa vào phân tích, không phải giờ nhắc. Chỉ lấy dữ liệu cần dùng và xử lý theo quyền của doanh nghiệp.
3. Trong **Chốt chặn & Thực thi**, mẫu chỉ có các kỹ năng mà mẫu hỗ trợ. Nếu bật sửa thông tin khách, chọn ít nhất một cặp **Kết quả trả về → Trường CRM** và kiểm tra quyền sửa hồ sơ. Cần còn đủ action cho các kỹ năng được bật.
4. Chờ kết quả. **Hoàn thành** chưa nhất thiết là **Đã lưu** hồ sơ: chọn từng trường muốn áp dụng, sửa giá trị đề xuất nếu cần rồi lưu. **Chọn tất cả** không chọn trường bị hạn chế. **Bỏ qua** bỏ bản đề xuất đang xem, không hoàn tác thông tin đã lưu. Kiểm tra lại giá trị trong hồ sơ sau khi lưu.
5. Mở **Lịch sử Autofly** tại đúng hồ sơ. Kiểm tra thời gian tạo, mẫu, người chạy nếu có, tên quy trình nếu có và nhãn trạng thái. Mở chi tiết dòng lỗi để đọc lý do; thiếu đề xuất trường không tự đồng nghĩa lỗi. Nếu dùng **Chạy lại** trên dòng lỗi, xác nhận kết quả sau đó bằng lịch sử và bản ghi, không dùng thông báo gửi yêu cầu làm bằng chứng cập nhật.

## Phân tích 5 Whys từ trao đổi

Trong tab **Thảo luận**, chọn **Phân tích 5 Whys** ở một trao đổi hợp lệ nếu hồ sơ có AutoFly và đủ điều kiện. So nội dung phân tích với trao đổi gốc; nhận định AI có thể sai. Kết quả còn nhãn **Chỉ mình bạn thấy** là bản xem trước, không phải bài đã đăng. Nếu phù hợp, thêm Ý kiến tùy chọn và bấm **Đăng lên timeline**. Bài đăng không phải phản hồi Circle hoặc email cho khách. Nếu đăng lỗi mà bản xem trước còn mở, kiểm tra lỗi rồi thử lại bước đăng, không cần tự động chạy lại phân tích. Xác nhận bằng nội dung xuất hiện trên Timeline của đúng hồ sơ.
