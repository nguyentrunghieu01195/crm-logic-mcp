# Đối chiếu báo cáo tài chính và yêu cầu chi phí trong Getfly

## Báo cáo tài chính

- Chọn mẫu báo cáo đang sử dụng và khoảng ngày hạch toán. Khi chuyển sang mẫu mặc định khác, ngày trở về tháng hiện tại. Với báo cáo tự thiết lập, chọn tên mẫu rồi bấm Tìm kiếm sau khi đổi ngày. Năm trước là kỳ tương ứng của năm trước.
- Xuất Excel sau khi bảng hoàn tất cập nhật; nút xuất dùng bảng đang hiển thị, không phải tệp chỉnh cấu hình. Nếu một chỉ tiêu bằng 0, xem công thức và chứng từ, đừng kết luận không phát sinh.
- Cập nhật chỉ tiêu lưu từng dòng. Hủy sửa một dòng có sẵn không xóa dòng đã lưu; bỏ dòng đang thêm không phải xóa dữ liệu thực. Cần quyền sửa bên cạnh quyền truy cập báo cáo. Mẫu B01a/B01b cho phân loại Tài sản/Nguồn vốn. Số âm ở dòng chi tiết có thể hiển thị bằng dấu ngoặc, giữ đúng dấu khi cộng.

## Công thức mẫu để đối soát

Các mã dưới đây là cấu hình mặc định của Getfly, không thay thế hướng dẫn kế toán hoặc thuế. Kiểm tra công thức của chính báo cáo doanh nghiệp nếu đã tùy chỉnh.

- Mẫu B02-DN (Kết quả hoạt động sản xuất kinh doanh): mã 10 = 01 - 02; mã 20 = 10 - 11; mã 30 = 20 + 21 - 22 - 25 - 26; mã 50 = 30 + 40; mã 60 = 50 - 51 - 52.
- Mẫu B03-DN (Lưu chuyển tiền tệ): mã 50 cộng 20, 30, 40; mã 70 cộng 50, 60, 61. Giữ nguyên dấu của các khoản tiền.
- Phân biệt bảng cân đối tài khoản: loại tính chất tài khoản quyết định cách tính dư. Kiểm tra mã và loại tài khoản, số đầu kỳ, bên Nợ/Có, phát sinh và kỳ hạch toán trước khi so dòng tổng với dòng con.

## Yêu cầu chi phí và ngân sách

- Loại đề nghị tạm ứng/hoàn ứng được giữ khi sửa yêu cầu đã lập. Chọn đúng loại ngay từ đầu.
- Danh sách tài liệu yêu cầu cần tên từng mục. Gửi đúng tệp vào từng mục, kiểm tra dấu duyệt/từ chối; tên file bị gạch ngang là kết quả từ chối tài liệu, không phải chưa nộp.
- Chỉnh thông tin chung ngân sách không đồng thời lưu cây hạng mục đề nghị thay đổi. Dùng luồng chi tiết riêng và kiểm tra kỳ, trạng thái, số tiền sau khi lưu.
