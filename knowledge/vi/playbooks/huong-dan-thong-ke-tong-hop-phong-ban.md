# Đối soát Thống kê tổng hợp phòng ban

Trong báo cáo phòng ban, chọn tab Thống kê tổng hợp. Có ba bảng: tổng hợp theo nhân viên, đơn bán, danh mục sản phẩm; chọn đúng bảng trước khi đối chiếu vì không phải chỉ tiêu nào cũng dùng chung công thức. Chọn phòng ban và kỳ, phạm vi Tất cả cần quyền xem tất cả.

## Hiểu các chỉ tiêu theo nhân viên

- **KH phụ trách:** khách còn hiệu lực hiện do nhân viên quản lý, không giới hạn ngày tạo theo kỳ. **Tìm mới:** khách còn hiệu lực do nhân viên tạo trong kỳ. A tạo khách, chuyển B thì Tìm mới ghi A và KH phụ trách ghi B.
- **Đơn hàng và doanh thu:** xét ngày đặt hàng trong kỳ, đơn bán còn hiệu lực, chưa hủy, theo người được giao đơn. Doanh thu cộng giá trị thực của đơn mà không tự chia sang người nhận phần chia như bảng đơn chi tiết. Không đồng nhất với tiền thực thu.
- **Hợp đồng:** hợp đồng bán còn hiệu lực, ngày hợp đồng trong kỳ, người tạo cũng là người phụ trách khách liên kết. Vì vậy không phải mọi hợp đồng bán người đó đã tạo đều vào cột này.
- **Công việc:** việc liên kết khách, còn hiệu lực và không hủy, ngày bắt đầu hoặc ngày kết thúc nằm trong kỳ; đếm việc riêng biệt theo người tạo. Việc kéo dài trùm kỳ nhưng hai đầu mút nằm ngoài kỳ không đáp ứng điều kiện ngày này.
- **Email:** bản ghi email thuộc loại thông thường, còn hiệu lực, gửi thành công, ngày gửi trong kỳ theo người tạo; không phải lượt mở thư.
- **SMS:** bản ghi phù hợp, còn hiệu lực, gửi thành công; gửi ngay xét ngày tạo, gửi hẹn xét ngày gửi; nhóm theo người tạo.
- **Gọi điện:** cuộc gọi đi đã nghe máy, còn hiệu lực, thời gian gọi trong kỳ, theo nhân viên cuộc gọi; không cộng cuộc gọi đến.

## Kiểm tra nhân viên và xuất bảng

Bảng không phải danh sách nhân viên lịch sử bất biến theo kỳ: lọc nhân viên còn hiệu lực và loại các trạng thái nghỉ việc chỉ định. Nếu người đã nghỉ không còn dòng, kiểm tra hồ sơ nhân sự, không suy diễn mất chứng từ bán hàng.

Nút tải của bảng tổng hợp xuất kết quả toàn phạm vi phòng/kỳ thay vì chỉ trang đang mở. Chỉ tiêu số lượng 0 được để trống trong tệp, doanh thu ghi riêng. Đối chiếu theo nhân viên và cùng kỳ trước khi báo sai số. Ví dụ sử dụng số giả định, chưa chạy với dữ liệu triển khai thực tế.
