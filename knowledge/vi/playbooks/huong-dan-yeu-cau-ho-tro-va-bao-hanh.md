# Xử lý yêu cầu hỗ trợ và tiếp nhận bảo hành

## Cấu hình Support Ticket

1. Mở **Cấu hình hệ thống → Cấu hình ticket**. Trong **Danh mục hỗ trợ**, tạo các nhóm cần dùng và chọn **Người liên quan**. Trong **Trạng thái ticket**, sắp xếp các bước từ mở đến kết thúc; đổi tên và màu không tự đổi bước cuối.
2. Mở **Cài đặt thời gian ticket → Thời gian xử lý dự kiến theo mức độ ưu tiên**, đặt số ngày cho bốn mức và bấm **Cập nhật**. SLA không tính Chủ nhật. Thử bằng phiếu mới có mức ưu tiên và không đặt sẵn hạn. Ngoài SLA có các quy tắc trả lời, đổi trạng thái và nhắc khách riêng.
3. Nếu cần tự tiếp nhận, mở **Tiếp nhận ticket**, kiểm tra nhân viên, khung giờ và bước chuyển. Chuẩn bị **Mẫu trả lời nhanh** cho các tình huống lặp lại. Tab **Cấu hình gửi email** là thiết lập riêng, không dùng nó để xác nhận một thư đã được phát.

**Cẩn thận:** Nút **Hủy** trong **Cài đặt thời gian ticket** của bản đã đối chiếu đặt lại cả nhóm cấu hình thời gian đã lưu, không chỉ bỏ thao tác đang sửa. Nếu không muốn lưu sửa đổi, rời màn hoặc tải lại mà không bấm Hủy.

## Tiếp nhận, xử lý và phản hồi

- Vào **Chăm sóc khách hàng → Support Ticket**. Tạo phiếu với đúng khách, danh mục, trạng thái, thông tin liên hệ và thời hạn. Sau khi nhận hoặc phân công lại, kiểm tra riêng **Người tiếp nhận** và **Nhân viên xử lý**. Nếu thiếu một nhân viên trong bộ chọn, rà danh mục, phạm vi hồ sơ khách và quyền đổi người xử lý.
- Đối chiếu **Thời gian dự kiến hoàn thành** với mức ưu tiên. Khi sửa hạn ngay trên chi tiết, phải chọn một ngày mới, không lưu bằng cách bỏ trống. Khi chuyển đúng bước cuối, kiểm tra mốc hoàn thành.
- Dùng khung trao đổi bên dưới nội dung phiếu để phản hồi theo ticket. Khung cạnh thông tin khách hàng lưu trao đổi của hồ sơ khách, không thay cho lịch sử ticket. Mẫu trả lời nhanh đưa nội dung vào ô soạn; rà nội dung và tệp rồi gửi. Mốc **Trả lời gần nhất** ghi theo bình luận của phiếu. Tin xuất hiện trong luồng trao đổi không phải xác nhận email đã giao.
- Tách biệt ba lần kiểm tra: phiếu đã có người xử lý; trạng thái hoặc giờ hoàn thành đã đổi; phản hồi đã xuất hiện đúng luồng trao đổi. Một lần kiểm tra không thay hai lần còn lại.

## Đọc báo cáo Support Ticket

- Mở **Thống kê → Support Ticket** bằng tài khoản có quyền báo cáo. Chọn kỳ, phòng và người xử lý. Khoảng chính dùng ngày tạo phiếu; phòng là phòng của người xử lý. Để mở các phiếu tạo nên một số đếm, bấm số ở đầu bảng hoặc số tổng của từng nhân viên. Khung mở ra giữ kỳ chính và bộ lọc tương ứng.
- Ở **Thống kê ticket theo nhân viên**, dòng **Tổng** là các phép tổng hợp khác nhau. Tỷ lệ hoàn thành là trung bình tỷ lệ của các nhân viên có phiếu hoàn thành; thời gian tiếp nhận chung là trung bình các giá trị theo người có tổng thời gian chờ khác 0. Điểm sao chung lại tính theo các phiếu đã hoàn thành được gán người xử lý. Không áp một mẫu số cho cả ba.
- Biểu đồ theo mức độ ưu tiên chia theo trường dạng lựa chọn đang chọn; phiếu chưa có giá trị hoặc không khớp lựa chọn hiện hành không góp vào tổng biểu đồ. Danh mục cha đã bao gồm các nhánh con được thống kê, nên không cộng tiếp các dòng con. SLA cần được đối chiếu theo hạn dự kiến và tình trạng hoàn thành, không theo tên trạng thái hay nhãn của biểu đồ cột.
- Nếu số giai đoạn so sánh theo nhân viên bất thường, chuyển kỳ so sánh thành kỳ chính rồi kiểm tra riêng. Trong bản đã đối chiếu, bảng nhân viên dùng nhầm ngày kết thúc cho cả đầu và cuối của khoảng so sánh.

## Tiếp nhận và trả bảo hành

1. Ở **Cấu hình hệ thống → Bảo hành**, chuẩn bị **Lý do bảo hành**, **Trạng thái bảo hành** và **Phòng ban tiếp nhận** mặc định nếu dùng.
2. Vào **Chăm sóc khách hàng → Quản lý bảo hành**. Lập phiếu cho đúng khách và sản phẩm, ghi số lượng, phí, phòng nhận và ngày nhận/trả. Nếu đổi phòng, chọn lại người nhận đúng phòng; ô người nhận có thể bị xóa nếu không còn phù hợp.
3. Nếu phiếu đang **Mới nhập**, người đúng phòng dùng **Đăng ký tiếp nhận**. Kiểm tra **Người tiếp nhận** và trạng thái **Mới nhận**. Ngày tiếp nhận nhập trên phiếu là trường riêng, không tự đổi khi bấm nhận.
4. Cập nhật tiến độ theo tình trạng thật; thứ tự hiển thị không ép đi qua từng bước. Khi cần ghi linh kiện, dùng thao tác **Thêm linh kiện** trong chi tiết. **Đã xử lý** không đồng nghĩa **Đã trả hàng**. Kiểm tra trạng thái trả hàng, ngày và hình thức trả riêng.
5. Khi cần lưu dấu vết dừng xử lý, phân biệt **Hủy** với **Xóa**. Hủy giữ phiếu ở trạng thái Đã hủy; xóa làm phiếu không còn hiện trong danh sách thông thường. Để in, bấm **In** cho một bản mặc định hoặc chọn mẫu trong mũi tên để chọn số bản. Excel từ danh sách lấy các phiếu khớp bộ lọc, không chỉ trang đang đứng.

Hướng dẫn dựa trên luồng đọc được ở bản đã đối chiếu; chưa xác minh cấu hình, lịch gửi, hay dữ liệu thực tế của một hệ thống cụ thể.
