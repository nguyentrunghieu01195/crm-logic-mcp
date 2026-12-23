# Phân loại và bàn giao khách hàng theo lô

## Chọn đúng phạm vi
Mở danh sách **Khách hàng**, đặt bộ lọc và chọn từng hồ sơ. Ô chọn đầu bảng chỉ chọn danh sách đang tải; phần đã chọn trước đó có thể còn, không tự chọn mọi trang. Đọc số Đã chọn, dùng Bỏ chọn để xóa cả tập. Kiểm tra phạm vi trước mỗi cập nhật.

## Đổi nhóm, nguồn, mối quan hệ
- **Nhóm khách hàng:** mặc định thêm nhóm mới và giữ nhóm cũ; chọn chế độ thay thế nếu thực sự muốn bỏ nhóm cũ. Sửa định nghĩa nhóm khác với phân loại hồ sơ, nên kiểm tra quyền sửa khách.
- **Nguồn khách hàng:** mặc định bổ sung. Có thể thay thế các nguồn cũ bằng danh sách mới nếu mục tiêu đúng.
- **Mối quan hệ:** một quan hệ đích cho mỗi khách. Đổi hàng loạt tối đa 500 khách/lần; luồng này không thực hiện tự động hóa của lần cập nhật. Không nhầm mối quan hệ với danh sách nhóm.
- Sau khi cập nhật, danh sách tải lại và tập chọn được xóa. Đọc số Thành công/Thất bại và mở dòng lỗi nếu có; không chạy lại cả lô chỉ vì một hồ sơ lỗi.

## Bàn giao
Chọn **Người phụ trách** trên thanh thao tác để mở ngăn Thay đổi người phụ trách. Chọn người nhận, đối chiếu lựa chọn Xóa người phụ trách cũ khỏi danh sách người xem (mặc định có tích), chuyển cơ hội (mặc định không tích). Việc chuyển cơ hội chỉ áp dụng cho cơ hội hợp lệ tại chiến dịch chưa khóa và có phạm vi người nhận phù hợp; kiểm tra thực tế trên chiến dịch. Với khách riêng tư, kiểm tra cả người phụ trách mới và danh sách liên quan.

Nếu mục tiêu chỉ thay đổi người xem, chọn **Người xem**. Có chế độ thêm, thay thế hoặc loại bỏ riêng người đã chọn. Đặt lại mặc định không phải hoàn tác: danh sách người liên quan trở về mặc định hiện tại; khách riêng tư giữ người phụ trách. Quyền xem theo nhóm phân quyền là chuyện riêng. Sau phản hồi thành công, kiểm tra hồ sơ cần thiết vì ngăn này không hiển thị bảng kết quả từng khách như ngăn nhóm.

## Danh mục nhóm
Khi chỉnh tên nhóm, mã được tạo theo tên và ô mã khóa nhập trực tiếp trên màn hiện tại. Khi khôi phục nhóm đã xóa, kiểm tra mã trùng với nhóm đang dùng và vị trí cha. Nếu cha không còn hiệu lực, nhóm có thể về cấp gốc; không mặc định hiểu rằng cha sẽ tự khôi phục cùng nhóm. Đối chiếu lại cây sau khi lưu.
