# Getfly v6: đối soát MISA AMIS Kế toán, Safebooks và Hilo

Ba luồng này không thay cho nhau: **MISA AMIS Kế toán** nhận dữ liệu chứng từ bán, **Safebooks** nhận nhiều nhóm dữ liệu từ đơn bán, còn **Hilo** dùng để lập hoặc phát hành hóa đơn điện tử. Một đơn có thể liên quan hơn một luồng; xác nhận kết quả ở đúng nơi nhận. Tên các mục dưới đây phản ánh giao diện v6 được đối chiếu, không xác nhận thiết lập của một doanh nghiệp cụ thể.

## MISA AMIS Kế toán

1. Vào **Cài đặt → Tích hợp → Tích hợp phần mềm khác → MISA** bằng tài khoản có quyền quản trị. Chỉ nhập thông tin do doanh nghiệp hoặc MISA cấp trong màn cài đặt; không gửi thông tin xác thực qua hội thoại. Khi đã kết nối, biểu mẫu khóa; nếu cần đổi cấu hình, lên thời điểm ngắt rồi kết nối lại.
2. Kiểm tra mã đơn, ngày đơn bán, hồ sơ khách liên kết, mã sản phẩm và các dòng chiết khấu, thuế trước khi duyệt. Luồng gửi chạy sau khi duyệt đơn thành công. Đơn không có mã không được gửi; kết nối bị ngắt cũng dừng luồng gửi.
3. Tìm chứng từ ở MISA bằng mã đơn Getfly. Đối chiếu **ngày chứng từ** và **ngày đến hạn** với ngày đơn Getfly, không lấy ngày duyệt hoặc kỳ thu tiền làm mốc thay thế. Địa chỉ lấy từ phần địa chỉ thanh toán của hồ sơ khách liên kết, không lấy địa chỉ giao hàng. So tổng giá trị, giảm giá và thuế theo số đã lưu trên đơn.
4. Nếu Getfly báo **Đã duyệt** nhưng MISA chưa có chứng từ, hãy xác minh kết nối, mã đơn và kết quả bên nhận trước. Lỗi gửi không đưa đơn về Chờ duyệt. Không mặc định rằng sửa hoặc duyệt lại đơn sẽ gửi bù. Luồng này cũng không phải là bằng chứng hóa đơn điện tử đã phát hành.

## Safebooks

1. Mở **Cài đặt → Tích hợp → Tích hợp phần mềm khác → Safebooks** bằng tài khoản quản trị. Xác minh địa chỉ kết nối và thông tin được cấp cho đúng môi trường; không dùng thông tin đăng nhập của dịch vụ khác để điền thử.
2. Duyệt đơn bán khởi động lượt xử lý nền. Hãy kiểm tra bốn nhóm riêng bên Safebooks: **khách hàng**, **sản phẩm**, **hóa đơn bán** và **đơn bán**. Lấy mã đơn, mã khách và mã hàng để đối chiếu; không dùng tên làm khóa duy nhất.
3. Dấu đã đồng bộ trong luồng Getfly cho biết dữ liệu đã được đưa vào xử lý, không xác nhận đủ bốn nhóm. Nếu một phần bị thiếu hoặc kết nối ngắt giữa lượt, đối chiếu nhóm đã có và nhóm chưa có rồi nhờ hỗ trợ kiểm tra đúng nhóm. Luồng duyệt bỏ qua đơn đã có dấu đồng bộ; không tạo đơn trùng để thử gửi lại.
4. Phần thanh toán gửi cùng dữ liệu hóa đơn lấy tổng giá trị thực của đơn, không phải tiền đã thu. Ví dụ đơn 1 triệu, đã thu 400.000 đồng, phần này vẫn là 1 triệu. Khi không tìm được phương thức, giá trị dự phòng là tiền mặt; dòng hàng chưa có đơn vị dùng giá trị “CAI”. Các mặc định này không chứng minh khách đã thanh toán hoặc đúng đơn vị nghiệp vụ.

## Hilo

1. Mở **Cài đặt → Tích hợp → Tích hợp hóa đơn điện tử → Hilo**. Đối chiếu **Serial**, **Cho phép tạo trên đơn chưa xử lý** và **Tự động phát hành**. Tùy chọn về trạng thái đơn và tùy chọn phát hành là hai việc riêng.
2. Lập hóa đơn gốc từ đơn đủ điều kiện. Kiểm tra cấu hình Serial trước khi thao tác; luồng tạo gốc lấy ký hiệu từ cấu hình Hilo. Nếu định thay thế, trước hết xác nhận đơn đã có hóa đơn liên kết và Hilo còn kết nối.
3. Xác minh phát hành bên Hilo bằng mã tra cứu và chứng từ phản hồi. Nhãn **Tạo mới** của bản ghi trên Getfly không phân biệt yêu cầu chỉ tạo và yêu cầu phát hành. Nếu kết quả chưa rõ hoặc không thấy PDF, kiểm tra bên Hilo trước khi gửi lại để tránh lập thêm.

## Thông tin cần thu thập khi nhờ đối soát

Ghi mã đơn, đơn vị nhận, nhóm dữ liệu hoặc loại chứng từ đang thiếu, ngày duyệt, ngày chứng từ và thông báo đã che thông tin nhạy cảm. Tách trạng thái **đã duyệt**, **đã gửi xử lý**, **đã nhận** và **đã phát hành**; không suy một trạng thái từ trạng thái khác. Chưa xác nhận khả năng tự gửi bù đơn cũ, xử lý hủy xuyên hệ thống hoặc hành vi với mọi phiên bản và gói.
