# Bảo mật HRM và tài khoản: nhân sự nghỉ việc, bảng lương và xác thực hai lớp

Phạm vi: nghiệp vụ đã đối chiếu tĩnh ở HRM và màn quản lý tài khoản. Không suy từ cơ chế bảo mật CRM; không xác nhận mã hóa toàn bộ dữ liệu lưu trữ hoặc tất cả phiên/kênh.

## HRM và yêu cầu bảo vệ dữ liệu của nhân sự nghỉ việc

- Nhân sự nghỉ việc có luồng chọn nhóm dữ liệu cần bảo vệ theo quy trình nghỉ việc. Duyệt đơn không tự xác nhận mọi nhóm dữ liệu đã che ngay; đối chiếu trạng thái, thời điểm và nhóm thông tin cần bảo vệ. Nếu không nhận email xác nhận, kiểm tra điều kiện email tài khoản và quy trình nghỉ việc.
- Bảo vệ khi xem và thời hạn lưu giữ/xóa là cơ chế khác nhau. Trong luồng đã rà, thời hạn lưu giữ tối thiểu/mặc định là 5 năm tính từ ngày bắt đầu nghỉ; đây là quy tắc cấu hình sản phẩm đã xét, không phải tư vấn pháp lý. Không suy từ dấu sao rằng bản ghi gốc đã bị xóa hoặc mã hóa.
- Từng nhóm thông tin cá nhân, tài liệu, gia đình, hợp đồng, tiền lương có điều kiện và thời điểm riêng; chỉ xét đúng phạm vi đã có bằng chứng, không mặc định cùng thời điểm.

## Bảng lương cá nhân và quyền xem

- Mã xác thực của bảng lương cá nhân khác xác thực hai lớp đăng nhập. Nhập mã của chính mình không cấp quyền xem lương người khác; quyền truy cập dữ liệu nhạy cảm HRM không mặc định cấp mọi quyền đọc bảng lương. Đối chiếu quyền lương, dữ liệu được bảo vệ, đối tượng và trạng thái xác thực.
- Nếu quên mã hoặc phiên xác thực bảng lương hết hạn, dùng quy trình chính thức ở màn bảng lương cá nhân và kiểm tra email tài khoản được xác minh; nhờ quản trị/HR khi cần. Không coi thông báo mã đã tồn tại là lỗi trùng hồ sơ nhân viên.

## Xác thực hai lớp và tài khoản

- Màn thiết lập đã đối chiếu có phương thức qua email. Gửi mã xác nhận là một bước, không đồng nghĩa đã bật thành công; kiểm tra trạng thái sau xác nhận. Đồng hồ gửi lại trên giao diện không chứng minh thời hạn mã hoặc mọi giới hạn lần thử.
- Cấu hình toàn công ty khác cài đặt từng người. Khi thay đổi chính sách, dùng thao tác quản trị chính thức và đối chiếu lại trạng thái cá nhân; không tắt chính sách chung chỉ để xử lý lỗi một tài khoản. Chưa xác minh ảnh hưởng tới mọi phiên đang mở, Mobile hoặc thời điểm thu hồi phiên.

## Giới hạn và đối soát an toàn

Kiểm tra đúng phiên bản, quyền nghiệp vụ và phạm vi dữ liệu, không chia sẻ mã xác thực. Không mặc định bảo vệ CRM áp dụng HRM, không kết luận toàn bộ dữ liệu đã mã hóa; khi chưa có căn cứ về cache, phiên, export, Mobile và dữ liệu cũ, ghi rõ cần xác minh trong môi trường được phép.
