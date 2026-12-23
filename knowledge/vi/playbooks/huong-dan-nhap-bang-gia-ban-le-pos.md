# Bảng giá bán lẻ POS: nhập Excel, đối soát danh mục và kết quả

## Trước khi nhập
Bảng giá bán lẻ là cấu hình giá quầy, không phải chính sách giá của đơn bán. Tải đúng mẫu riêng của bảng giá. Tệp chỉ một sheet và ở bản khảo sát tối đa 1.000 hàng đọc kể cả tiêu đề (tối đa 999 dòng dữ liệu). Giữ các tiêu đề bắt buộc Mã sản phẩm, Tên sản phẩm, Thuộc tính, Giá và Chiết khấu. Sản phẩm không có biến thể có thể để ô thuộc tính trống nhưng không xóa tiêu đề.

Mã hàng nhập phải gồm chữ không dấu, số, gạch dưới hoặc gạch ngang. Nếu danh mục có mã khác quy tắc này, kiểm tra trước khi chỉnh; không thay tùy ý trong tệp. Sản phẩm có biến thể cần các giá trị thuộc tính đúng mẫu và đã khai báo. Các dòng cùng mã phải thống nhất bộ nhóm thuộc tính, chẳng hạn đều Màu và Cỡ, chỉ khác giá trị.

## Lưu ý tác động thực tế
- Nhập bảng giá có thể tạo sản phẩm mới theo mã chưa tồn tại và cập nhật tên/thuộc tính của mã đã có nếu quyền phù hợp. Vì vậy, khi chỉ đổi giá, giữ nguyên thông tin danh mục.
- Nếu thiếu quyền tạo/sửa danh mục, mặt hàng có thể báo lỗi hoặc bị bỏ qua. Kiểm tra kết quả từng mã sau nhập.
- Nút nhập thực hiện kiểm tra và tiếp tục nhập nếu hợp lệ; không coi nút này là xem thử. Nên tải bảng giá hiện tại để đối chiếu, chuẩn bị tệp và kiểm tra kỹ trước khi bấm.
- Ngày đầu/cuối bằng nhau không bị chặn bởi điều kiện thứ tự ngày, nhưng vẫn cần đúng kho, trạng thái, bảng mặc định. Không suy ra bảng tự hết hiệu lực theo ngày.

## Đối chiếu kết quả
Trong chi tiết bảng giá, có thể lọc theo mã/tên. Nút xuất không nhất thiết giữ bộ lọc đó. File có thể gồm các mã khác của cùng bảng; kiểm tra trước khi chia sẻ. Giá và giảm giá từ dòng bảng giá, nhưng nhóm, tên và đơn vị lấy theo danh mục hiện tại.

Trong chi tiết sản phẩm, các tab chứng từ mua/bán chỉ hiện theo quyền truy cập tương ứng. Tab đơn mặc định tháng này, lọc ngày đơn; tab hợp đồng mặc định Tất cả, lọc ngày hợp đồng khi đặt kỳ. Tab Tồn kho cho tồn thực tế và khả dụng từng kho; dùng màn kho để kiểm tra đến từng biến thể/chứng từ nếu cần.

Các quy tắc này đọc từ bản sản phẩm khảo sát, chưa chạy kiểm thử trực tiếp, không bảo đảm mọi môi trường có cùng giao diện.
