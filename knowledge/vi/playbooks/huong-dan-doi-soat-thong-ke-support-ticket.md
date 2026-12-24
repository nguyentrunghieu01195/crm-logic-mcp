# Đọc và đối soát thống kê Support Ticket

Dùng Thống kê → Support Ticket. Chọn phòng, người xử lý và kỳ trước khi đọc chỉ số. Khi đổi phòng, ô người xử lý được đặt lại. Các ví dụ dưới đây là số giả định phục vụ đối chiếu, không phải dữ liệu khách hàng.

## Bảng theo nhân viên

- Chỉ có dòng riêng cho người có phiếu phù hợp; không phải danh sách đủ nhân viên. Các trạng thái còn hiệu lực vẫn có thể có số 0 khi bảng có dòng.
- Hoàn thành là phiếu ở bước cuối, không dựa vào tên hiển thị.
- Thời gian nhận của một người = tổng phút từ tạo đến nhận của các phiếu có mốc nhận / tổng số phiếu người đó phụ trách trong kỳ. 4 phiếu, 2 phiếu nhận sau 10 và 30 phút, 2 chưa nhận: 10 phút. Không nhầm công thức riêng của dòng Tổng.
- Điểm sao theo người chỉ tính phiếu hoàn thành; chưa có điểm tính 2 sao. Dòng Tổng tính trên các phiếu đã hoàn thành có người xử lý, không bình quân ngang nhau giữa các nhân viên. Điểm thay thế không chứng minh có phản hồi thật của khách.
- Mẫu số tỷ lệ trạng thái chung là số phiếu có người phụ trách, không phải toàn bộ số ở đầu bảng.

## Đọc so sánh và biểu đồ

- Khoảng tùy chỉnh mặc định so sánh từng đầu mút lùi một năm. Rà lại kỳ trước khi kết luận.
- 12 so với 8 hiển thị 150% kèm chiều tăng, tức tăng thực 50%. Hai số bằng nhau hiển thị 0%. Biểu tượng vô cực không có nghĩa phiếu vô hạn; kiểm tra số gốc và trường hợp không có số kỳ trước hoặc một kỳ bằng 0.
- Năm nay/Năm trước dùng nhóm theo tháng; khoảng tùy chỉnh vẫn theo ngày dù dài một năm.
- Biểu đồ theo trường danh sách chọn có thể có nhãn 0; phiếu chưa chọn giá trị không được tính thành một nhóm riêng.

## Kiểm tra theo danh mục

- Danh mục hợp lệ nằm trong phạm vi lọc có thể hiện số 0. Các phiếu không khớp danh mục được trình bày vẫn có thể nằm trong mẫu số tổng của kỳ, nên cộng tỷ lệ của cấp cao nhất chưa chắc đủ 100%.
- So cùng phòng, người, kỳ; kiểm tra danh mục thực tế và không cộng lặp số cha/con.

Khi số so sánh bất thường, dùng số tổng kỳ hiện tại, các phiếu chi tiết và phạm vi thực tế để đối chiếu; chưa xác nhận khác biệt phiên bản hoặc dữ liệu khách cụ thể.
Lưu ý giao diện bản rà: mũi tên ở ô trạng thái từng nhân viên có thể dùng tổng phiếu hiện tại thay vì số trạng thái; danh mục con có thể không tìm được số kỳ trước dù có số trong cây. Nếu bất thường, chuyển từng kỳ thành kỳ chính để xem số cùng trạng thái hoặc danh mục con, không dùng riêng mũi tên để kết luận.
