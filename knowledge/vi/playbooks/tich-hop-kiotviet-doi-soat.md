# Tích hợp KiotViet: kết nối, lọc hóa đơn và đối soát đơn hàng

## Kết nối và cấu hình theo gian hàng
Người có quyền Truy cập quản trị xem và quản lý cấu hình tích hợp. Cấu hình hỗ trợ tối đa 10 gian hàng. Mỗi gian hàng có công tắc nhận thay đổi khách, công tắc nhận hóa đơn và bộ lọc trạng thái vận đơn. Tùy chọn Tìm kiếm khách hàng CRM dùng chung cho tích hợp. Giao diện khóa thông tin kết nối khi gian hàng còn kết nối. Ngắt kết nối không phải thao tác xóa đơn hoặc khách đã ghi ở Getfly.

## Nhận thông báo không thay cho đồng bộ lịch sử
Các đăng ký đã đối chiếu là cập nhật khách và cập nhật hóa đơn. Danh sách có thể hiển thị tên các loại thông báo khác; một tên trong danh sách không chứng minh Getfly xử lý loại đó. Sau khi tắt nhận một loại, kiểm tra lại cả danh sách đăng ký của gian hàng, không chỉ nhìn công tắc. Tác vụ nền xử lý các thông báo đã nhận; chưa thấy luồng này tự lấy lại toàn bộ hóa đơn lịch sử. Chưa xác nhận bảo đảm thứ tự thông báo hay tự nối lại đúng điểm dừng. Không gửi thông tin xác thực khi nhờ hỗ trợ.

## Tìm khách và ghép sản phẩm
Luồng xử lý nền dò mã khách trước. Khi không khớp, mới thử phương án theo thiết lập; còn có rà email và điện thoại chuẩn hóa trước khi tạo mới. Ở bước rà cuối, kết quả điện thoại được giữ nếu email và điện thoại lần lượt trỏ tới hai hồ sơ khác nhau. Khi khớp theo mã, chỉ điền điện thoại, email và địa chỉ thanh toán đang trống; nhóm khách có thể được bổ sung. Không có thông tin nhận diện khách nguồn thì luồng hóa đơn không tự dò theo tên. Hóa đơn có thể tạo hoặc gắn khách kể cả khi không bật nhận thông báo khách riêng.

Dòng hóa đơn đối chiếu sản phẩm theo mã. Nếu chưa có thì có thể tạo từ mã, tên và giá; mã đã có sẽ dùng sản phẩm hiện hữu, không ghi đè danh mục. Đây không phải đồng bộ toàn bộ danh mục, biến thể hay tồn kho. Chưa xác nhận đồng bộ riêng thao tác khóa hoặc ngừng kinh doanh từ KiotViet.

## Tạo đơn, hóa đơn trùng và trạng thái
Luồng nền đối chiếu mã hóa đơn và chi nhánh khi có thông tin chi nhánh. Hóa đơn thường đã khớp đơn còn hiệu lực thì bỏ qua cả lập mới và cập nhật. Trạng thái vận đơn là điều kiện lọc theo gian hàng, không quyết định trực tiếp trạng thái đơn Getfly. Có khác biệt cần lưu ý: khi chỉ chọn Không có trạng thái vận đơn, chưa được coi bộ lọc sẽ giới hạn chắc chắn theo đúng lựa chọn này. Chưa kiểm thử môi trường thực tế cho ca đó.

Một hóa đơn hủy đi theo nhánh riêng, thử hủy đơn tương ứng theo quy tắc Getfly. Không tìm thấy đơn thì không tạo đơn hủy mới. Đơn đã xuất, đang giao hoặc hoàn thành có thể bị chặn. Nếu hủy thành công, phiếu kho còn chờ duyệt được xử lý theo luồng hủy đơn; không hiểu là tự đảo phiếu đã duyệt hoặc tự hoàn tiền.

## Kho, thanh toán và công nợ
Luồng nhận hóa đơn không tự chọn kho theo chi nhánh hay tự lập phiếu xuất. Có đơn không đồng nghĩa tồn kho đã trừ. Với đơn mới, khoản thanh toán dương hợp lệ có thể được ghi trực tiếp trên đơn; không phải tự lập phiếu thu Quỹ. Nhận diện được Tiền mặt, Chuyển khoản, Ví và Thẻ. Khoản âm không tự thành giao dịch hoàn. Đơn được lưu trước những khoản thanh toán, nên có thể thấy đơn nhưng chưa thấy đủ tiền. Số đã trả và công nợ khách liên kết có thể được xử lý theo quy tắc chung khi ghi thanh toán thành công. Chưa xác nhận đầy đủ ảnh hưởng lên mẫu báo cáo, KPI và mọi ánh xạ thuế, phí vận chuyển.

## Đồng bộ ngay nhưng không thấy đơn
1. Chọn đúng gian hàng, dùng khoảng ngày mua, không dùng ngày cập nhật hóa đơn. Thông báo tiếp nhận không phải số đơn tạo.
2. So từng mã hóa đơn và chi nhánh trên chứng từ nguồn với đơn Getfly. Phân biệt đã có đơn, đã hủy, không qua lọc vận đơn và chưa có kết quả xử lý. Với hóa đơn có sản phẩm mới, đối chiếu mã, tên và hạn mức danh mục.
3. Nếu đã có đơn, mở mục thanh toán và chứng từ kho riêng. Không gửi lại toàn bộ để bù một khoản thanh toán; hóa đơn thường đã có đơn sẽ bị bỏ qua.
4. Nếu phải nhờ hỗ trợ, ghi gian hàng, khoảng ngày mua, giờ bấm lấy, mã chứng từ đại diện và sai lệch đã thấy. Không gửi mật khẩu hay thông tin xác thực.
