# Lập, đối soát, gửi và chốt bảng lương Getfly

Hướng dẫn này mô tả cách phiên bản Getfly đã đối chiếu xử lý dữ liệu. Các công thức và ví dụ là để kiểm tra số trên phần mềm, không phải hướng dẫn áp dụng pháp luật, thuế, bảo hiểm hay chính sách trả lương.

## 1. Chuẩn bị và lập kỳ

- Rà người dùng đã gắn hồ sơ nhân sự, phòng ban, trạng thái nhân sự, hợp đồng giao với tháng và bảng/bậc lương trên hợp đồng. Kiểm tra mốc hiệu lực của bảng bậc lương: nguồn P1, P2 và P3 cần bảng đang dùng và phủ đủ tháng. Rà ca làm, kết quả chấm công, đơn từ, phụ cấp, KPI và lịch hoàn ứng của kỳ.
- Vào **Nhân sự → Lương thưởng → Bảng lương → Thêm**. Nhập tên, tháng/năm và các phòng. Chọn **Tất cả** sẽ lấy danh sách phòng đang có lúc chọn, không tự bao gồm phòng tạo về sau. **Người tham gia** không thay cho danh sách nhân viên qua phòng ban.
- Sau khi lưu, mở chi tiết theo phòng. Khi mới tạo, hồ sơ Đang làm việc/Thử việc đủ điều kiện thường được bật hiển thị; nếu thiếu một người, kiểm tra **Cài đặt hiển thị** đúng phòng và kỳ trước khi định thêm lại.

## 2. Đối soát từng dòng trước khi gửi

| Cần kiểm tra | Nguồn và cách đọc |
|---|---|
| Công chuẩn, công thực tế | Mở từng mục của dòng và so công theo từng hợp đồng, không chỉ số tổng. Nếu bảng chấm công vừa sửa và muốn lấy lại số, dùng **Cập nhật làm mới công**. Nếu cần giữ số đã chỉnh, dùng **Cập nhật giữ nguyên công** nhưng kiểm tra hợp đồng mới có thể còn số 0. |
| Lương theo công và lương cơ bản | Lương theo công quy đổi P1 + P2 theo tỷ lệ hưởng của hợp đồng, không tự cộng P3. Lương cơ bản là mức của hợp đồng sau cùng trong tập hợp đồng hợp lệ giao với tháng, không phải số bình quân của các mức lương. |
| Phụ cấp | Kiểm tra gắn đúng khoản trên hợp đồng và loại tính: cố định, theo công hoặc nhập tay. Cố định cùng danh mục không nhân đôi chỉ vì có hai hợp đồng; nhập tay giữ số đã lưu nếu khoản còn khớp. Ăn trưa và xăng xe có thể khác nhau vì nhánh ăn trưa chặn tỷ lệ ở 100%, còn xăng xe trong bản đã đối chiếu không chặn ở 100%. |
| KPI và P3 | Điểm KPI đưa vào lương đến từ bản chốt đúng người và kỳ, không phải bản tạm. Khi KPI thay đổi, đối chiếu kết quả đã chốt rồi tính lại dòng lương nếu quy trình cho phép. |
| Tạm ứng | Rà các dòng hoàn ứng Đã duyệt/Hoàn thành đúng tháng hoàn thay vì đối chiếu nguyên số đã ứng lúc đầu. Khi cập nhật bảng, luồng hoàn ứng có thể rà nhiều nhân viên trong cùng kỳ, không chỉ dòng bạn đang sửa. |
| Số cuối | Phân biệt Thu nhập sau thuế và Tổng tiền thanh toán; Getfly trừ tổng tiền phạt ở bước ra Tổng tiền thanh toán. Không trừ lại cùng khoản phạt nếu đang đối soát từ cột tổng cuối. |

## 3. Gửi, xác nhận và chốt

- Mở đúng phòng hoặc từng người. **Gửi lương phòng ban** chỉ hiện ở màn khi có quyền và phòng có ít nhất một dòng đang chờ gửi. Gửi tạo tệp kèm trong luồng trao đổi của dòng và ghi nhận đã gửi trong Getfly; không dùng trạng thái đó để xác nhận email đã giao.
- Nếu sửa một dòng từng gửi, màn có thể chuyển sang **Cần gửi lại**. Đối chiếu số đã sửa rồi mới gửi phiên bản mới. **Nhân viên đã chốt** là bước xác nhận của nhân viên, chưa phải **Hoàn thành** ở bước chốt cuối.
- Kiểm tra lịch sử và trạng thái của đúng dòng sau khi chốt. Trường **Tự động chốt lương sau khi gửi** không thay cho việc này: lịch mặc định ở bản đã đối chiếu không bật chức năng tự chốt đó.
- Trước khi **xóa bảng**, kiểm tra đúng tháng/năm, các phòng và xuất kết quả cần giữ. Xóa không chỉ bỏ tên bảng: các dòng lương của các phòng trong kỳ cũng mất hiệu lực. Không dùng xóa thay cho ẩn một người.
