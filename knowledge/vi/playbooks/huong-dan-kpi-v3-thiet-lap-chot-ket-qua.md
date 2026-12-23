# Giao, tính lại và chốt phiếu KPI v3

## Tạo và giao đúng phiếu

1. Mở menu **KPI → KPI v3 → Thêm**. Nếu thiếu nút, kiểm tra quyền thêm KPI và phiên bản đang được dùng.
2. Ở **Chọn chỉ tiêu**, nhập tên phiếu, chọn chức danh và các chỉ tiêu muốn dùng. Tổng trọng số của chính các dòng được đánh dấu phải bằng 100%. Nếu điều kiện bị báo sai, kiểm tra trường thuộc đúng phân hệ, phép so sánh và kiểu dữ liệu, kể cả điều kiện của biến trong công thức.
3. Ở **Cài đặt giá trị**, chọn năm và kiểu áp dụng: một mức cho các tháng hoặc mức riêng theo tháng. Rà mục tiêu cho từng cấp, chỉ tiêu và tháng. Ô mới có thể bằng 0; khi nhập một tháng, các ô còn bằng 0 cùng chỉ tiêu/cấp có thể được điền giá trị đó, nên kiểm tra lại những tháng cần giữ 0. Vào **Thiết lập nhân viên áp dụng → Tại đây**, bỏ những người không nhận KPI và bấm **Cập nhật**.
4. Qua **Kiểm thử** để đối chiếu mẫu trước khi lưu. Sau đó vào **Ban hành → Hoàn tất thiết lập**. Phiếu mới vẫn **Chưa áp dụng**; người có quyền duyệt KPI bật công tắc áp dụng sau khi đã kiểm tra cấu hình.
5. Nếu phiếu mới không hiện ở danh sách, chọn **Chưa áp dụng** hoặc **Tất cả** và đúng tháng/năm ở **Thời gian thiết lập**. Bộ lọc **Phòng ban** xét phòng của người được gắn với phiếu, không phải phòng của người lập. Với loại lặp hằng tháng, phiếu có thể hiện trong bộ lọc cùng năm ngay cả khi tháng đã chọn ở trước mốc bắt đầu tính.

## Đối soát trước khi chốt

- Khóa phạm vi theo **phiếu, nhân viên, tháng/năm, loại kết quả**. Bản tạm dùng để rà trước khi chốt; công tắc **Xem dữ liệu chốt** đọc bản chốt. Không dùng một bản để kết luận về bản còn lại.
- Xem **Mục tiêu**, **Thực tế**, **Trọng số** và chiều tốt của từng chỉ tiêu. Với chiều giảm và tính cả kỳ, mục tiêu 600 nhưng thực tế 750 cho 80% trước sàn/trần; phần đóng góp theo trọng số là một phép tính khác.
- Nếu lệch nguồn, đối chiếu đúng cách chọn dữ liệu. Tổng thời gian hoàn thành công việc cộng thời gian trôi qua từ lúc tạo đến lúc hoàn thành các việc phù hợp trong kỳ; không phải giờ công. Số đi muộn và vắng mặt lấy từ thống kê chấm công. Điểm đánh giá trung bình ticket trong bản đã đối chiếu không nhất thiết là trung bình cộng các số sao trên màn ticket.
- Bật áp dụng chỉ tạo hoặc cập nhật bản tạm tháng hiện tại khi phiếu đủ điều kiện tính; không sinh sẵn số cho kỳ tương lai. Bản đối chiếu có lịch tính tạm mỗi 30 phút, nhưng lịch không bảo đảm kết quả lên đúng sau từng thay đổi nguồn.
- Trong bản tạm, người có quyền duyệt thấy **Chốt tất cả** trên bảng. Kiểm tra bản tạm trước, sau đó bật **Xem dữ liệu chốt** đúng kỳ để xác nhận. Cơ chế tự chốt cuối tháng chỉ xét phiếu hợp lệ đang áp dụng và những người chưa chốt. Kiểm tra kết quả thực tế, không chỉ dựa vào lịch chạy.

## Cảnh báo trước khi thay đổi phiếu

| Thao tác | Phạm vi có thể mất dữ liệu trong bản đối chiếu |
|---|---|
| Lưu sửa phiếu đang áp dụng và đủ điều kiện tính tháng này | Bản chốt, thống kê chốt và nhật ký chốt của tháng hiện tại; bản tạm được tính lại từ cấu hình. |
| Tắt áp dụng khi tháng hiện tại thuộc kỳ của phiếu | Cả bản tạm và bản chốt của tháng hiện tại cùng thống kê và nhật ký liên quan; không áp dụng cho các tháng cũ. |
| Xóa phiếu | Bản tạm, bản chốt và thống kê, nhật ký của mọi kỳ thuộc phiếu. |

Xuất những số cần lưu trước khi sửa, tắt hoặc xóa. Các hướng dẫn phản ánh phiên bản đã đối chiếu; không xác nhận lịch chạy hay dữ liệu của một hệ thống cụ thể.
