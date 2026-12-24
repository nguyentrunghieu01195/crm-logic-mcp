# Bảo mật thông tin qua đơn hàng, báo giá, hợp đồng và thanh toán

## Ba lớp kiểm tra khác nhau

1. Quyền truy cập phân hệ và phạm vi bản ghi: có được mở đơn/báo giá/hợp đồng đang xét hay không.
2. Quyền thao tác: sửa, duyệt, thanh toán, nhập và xuất theo đúng loại chứng từ, không đồng nhất với quyền đọc.
3. Quyền dữ liệu nhạy cảm: tùy loại đối tượng, trạng thái tính năng và trường được cấu hình; đọc và cập nhật là hai khả năng khác nhau. Ngoại lệ người phụ trách khách hàng xét đúng hồ sơ khách và cài đặt tương ứng; không suy từ người được giao đơn hoặc người tạo chứng từ.

## Ma trận nghiệp vụ

| Màn/chức năng | Điều kiện riêng đã xác minh tĩnh | Điểm cần nhớ |
|---|---|---|
| Đơn bán, đầu chứng từ | Quyền đọc dữ liệu nhạy cảm đơn bán và dấu bảo vệ trường | Tên trường không xác định được mặc định doanh nghiệp |
| Sửa đơn bán | Trường nhạy cảm, quyền đọc, quyền cập nhật; còn quyền sửa nghiệp vụ | Thiếu quyền đọc thì ô được che/khóa; chỉ đọc thì giá trị có thể hiện nhưng ô khóa |
| Dòng sản phẩm | Định nghĩa trường Chi tiết đơn bán, quyền bảo vệ tương ứng | Giá, mã, tên, chiết khấu, VAT, thành tiền có xử lý hiển thị theo trường |
| Biến thể sản phẩm | Dữ liệu chi tiết biến thể được kiểm tra theo cấu hình trường dòng hàng | Không suy bảo mật toàn bộ biến thể từ một màn hình |
| Trường bổ sung | Trường hợp lệ được đánh dấu nhạy cảm | Tự tạo trường không tự đồng nghĩa nhạy cảm |
| Kỳ thanh toán | Có kiểm tra bảo vệ tiền cấp kỳ và quyền của đơn | Tiền dự kiến bị che không phải chưa tính |
| Tab đơn trong chi tiết khách | Có kiểm tra bảo vệ tổng tiền khách/đơn | Có thể chỉ còn số đếm, không phải số tiền bằng 0 |
| Tổng chiết khấu, VAT ở danh sách | Có xét quyền nhạy cảm tương ứng với trường tổng hợp | Cần rà quyền tổng hợp riêng |
| Lợi nhuận đơn/dòng | Quyền xem lợi nhuận đơn bán | Tách với quyền xem doanh thu và quyền phân bổ |
| Báo giá, hợp đồng bán/mua | Mỗi loại chứng từ có quyền truy cập và quyền xuất riêng | Không chuyển quyền qua quan hệ nguồn tạo |
| Lịch sử thanh toán đơn bán | Truy cập, nhập/ghi tiền, xuất dữ liệu có kiểm tra riêng | Quyền xem không tự cấp quyền nhập thu tiền hay xuất Excel |
| Bản in, file và báo cáo | Có luồng thao tác và phạm vi riêng | Kiểm tra quyền và tính nhất quán trên đầu ra được phép; không coi bảo mật ở một màn là đảm bảo toàn hệ thống |

## Quy trình hỗ trợ an toàn

- Xác định đúng phân hệ, bản ghi, loại trường và thao tác mà người dùng được giao; xác minh cài đặt đang dùng.
- Nếu số tiền hiện dấu che, không coi là 0, chưa ghi hoặc chưa tính; không thay thế bằng số phỏng đoán.
- Tách yêu cầu đọc, sửa và xuất dữ liệu để quản trị viên xét đúng quyền tối thiểu cần thiết.
- Kiểm tra đầu ra trước khi chia sẻ đến người khác; nếu nghi ngờ có khác biệt quyền, báo quản trị viên xử lý và thử nghiệm bằng dữ liệu giả trong môi trường được phép.
- Không coi việc che trên giao diện là bằng chứng đã mã hóa dữ liệu lưu trữ hoặc đã xác minh tất cả định dạng và tích hợp. Các điều kiện nêu ở trên là kết quả đối chiếu nghiệp vụ; chưa có kiểm thử runtime trên dữ liệu thật hay kết luận toàn hệ thống.


## Bản in, xuất dữ liệu và số tiền hiển thị

- Các dạng xuất đơn bán đã rà gồm danh sách, kèm sản phẩm, đầy đủ, mẫu nhập và dạng MISA; vẫn cần quyền xuất và phạm vi dữ liệu phù hợp. In danh sách khác quyền xuất; biểu mẫu và biến trộn không tự cấp quyền đọc trường. Không suy từ một loại xuất hoặc mẫu in rằng tất cả cột đều che giống màn hình.
- Một số luồng trả PDF bản in cho thiết bị di động (đơn bán, đơn mua, phiếu kho) dùng cùng nghiệp vụ in đã đối chiếu. Không xem đây là xác nhận ứng dụng Mobile có đầy đủ quyền và bảo mật trường như Web. Tạo PDF không đồng nghĩa đã gửi tệp cho người nhận.
- Ở phép tính tổng tại giao diện danh sách đơn bán đã rà, ô tiền đã che không được cộng như số. Tổng hiển thị không mặc định là tổng đầy đủ mọi chứng từ; báo cáo, quyền đọc và phạm vi lọc cần đối chiếu riêng. Không dùng tổng hoặc dấu sao để suy giá trị bị bảo vệ.
