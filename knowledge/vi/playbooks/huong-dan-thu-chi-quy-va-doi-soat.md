# Đối soát tiền quỹ, phiếu thu và phiếu chi

## 1. Chọn đúng số liệu

- **Tổng tiền trên danh sách Phiếu thu/Phiếu chi** cộng chứng từ theo bộ lọc và phạm vi người đang xem, không phải số tiền đang nằm trong quỹ. Kết quả không chỉ giới hạn các dòng đang hiện trên trang.
- **Tài chính → Quỹ → Kiểm kê quỹ** dùng để đối soát thu, chi, chuyển và số dư theo khoảng ngày. Tồn cuối kỳ bằng Tồn đầu kỳ cộng Thu trong kỳ trừ Chi trong kỳ. Tồn hiện tại là số quỹ đang ghi nhận; đừng dùng ô này thay Tồn cuối kỳ của tháng trước.
- Để chốt toàn quỹ, chọn đúng quỹ, kiểm tra có gộp quỹ con không, bỏ các bộ lọc thu hẹp theo người tạo, hình thức thanh toán và loại chứng từ nếu cần lấy toàn bộ phát sinh. Các bộ lọc chi tiết có thể thu hẹp phát sinh hiển thị mà không biến số dư đầu kỳ thành số của một người hay một nhóm phiếu.
- Bấm **Thống kê** sau khi đổi điều kiện. Sau đó mới tải Excel để bảng và tệp dùng cùng phạm vi. Tệp Kiểm kê có từng chứng từ đủ điều kiện, không có dòng mở quỹ hay các ô tổng. Nếu cần tên người nhận ghi trên riêng Phiếu chi, xem chi tiết hoặc tải từ danh sách Phiếu chi.

## 2. Lần theo khoản chênh

1. Ghi lại quỹ, ngày chứng từ, mã phiếu, loại phiếu và trạng thái. Đừng dùng ngày lập hay ngày bấm duyệt thay cho ngày chứng từ trong đối soát theo kỳ.
2. Phân biệt duyệt phiếu với ghi nhận đã thu/đã chi. Đã gửi **Báo hủy** không đồng nghĩa đã hủy và chưa phải lý do để bỏ khoản đã ghi khỏi đối soát. Báo hủy cần lý do; với phiếu thu/chi đã hoàn thành, từ chối báo hủy đưa phiếu về Hoàn thành.
3. Đối chiếu **Ngày chốt số dư đầu kỳ** của từng quỹ. Nếu kỳ bắt đầu đúng ngày chốt, số mở dương vào Thu trong kỳ. Nếu kỳ bắt đầu ngày hôm sau, số đó nằm trong Tồn đầu kỳ. Chứng từ ngay ngày chốt không được tự cộng thêm vào phần sau chốt. Với quỹ mới, nhập số dư đầu nhưng không nhập ngày chốt không khởi tạo tồn theo giá trị đã điền.
4. Xem cả quỹ gửi và quỹ nhận với khoản chuyển nội bộ. Khi cả hai chiều đều đủ điều kiện và ở trong cùng phạm vi quỹ đang xem, một khoản chuyển làm Thu và Chi tăng bằng nhau: không đổi tồn chung do riêng khoản đó. Khi mốc chốt của hai quỹ khác nhau, đối chiếu từng chiều riêng.
5. Với phiếu thu gắn trực tiếp một kỳ của đơn bán, số tiền phiếu phải khớp thành tiền kỳ. Không coi một khoản thu một phần là đã thanh toán trọn kỳ.

## 3. Xử lý hàng loạt mà không tạo trùng

- Với duyệt/xác nhận nhiều phiếu, lưu danh sách mã đã chọn để biết phiếu nào chuyển trạng thái. Thông báo thành công có thể chỉ phản ánh một phần lô; một phiếu lỗi không đảo kết quả đã ghi của phiếu khác. Chỉ thử lại phiếu cần xử lý.
- Khi nhập Excel, tải đúng mẫu **Tự lập** hoặc **Theo đơn**. Mỗi tệp chỉ có một trang tính, gồm dòng tiêu đề và tối đa 999 dòng chứng từ nếu dùng mẫu một tiêu đề. Giữ các tiêu đề được hỗ trợ, không thêm trang rỗng hoặc cột ghi chú tự đặt.
- Qua bước kiểm tra tệp, màn hình tự bắt đầu nhập. Đợi các bộ đếm **Tạo mới** và **Bỏ qua**; qua kiểm tra mẫu chưa có nghĩa mọi phiếu đã tạo. Luồng này không sửa phiếu đã có qua Excel. Nếu chỉ thành công một phần, đối chiếu chứng từ đã tạo, sửa và gửi lại riêng các dòng còn thiếu.

Các bước trên dùng để đối soát dữ liệu trong CRM; trạng thái phiếu không thay thế việc kiểm chứng giao dịch thực tế nếu doanh nghiệp đối chiếu với tiền mặt hoặc sao kê.
