# Danh mục sản phẩm: thiết lập, nhập/xuất và đối soát chứng từ

## Chuẩn bị danh mục trước khi thêm hàng

Vào **Cài đặt → Cấu hình hệ thống → CRM → Sản phẩm**. Kiểm tra các tab **Thuộc tính sản phẩm**, **Nhóm sản phẩm**, **Đơn vị tính**, **Hãng sản xuất** và **Xuất xứ**. Sau đó vào danh mục sản phẩm để gắn các mục đó lên từng mã hàng. Có quyền xem sản phẩm không có nghĩa có quyền sửa các danh mục hoặc tải tệp.

- **Nhóm sản phẩm** là nhánh phân loại. Để trống nhóm cha khi tạo sẽ đưa nhóm mới lên cấp đầu. Khi đổi nhóm một sản phẩm đã bán, tên nhóm trên báo cáo kỳ cũ có thể đổi vì bảng đọc nhóm hiện tại; số tiền và lượng của dòng bán không tự được viết lại.
- **Thuộc tính sản phẩm** là thư viện các lựa chọn như Màu và Cỡ. Tạo giá trị trong thư viện không tự gắn lên các mã đã có; phải mở hồ sơ mã để chọn giá trị cần dùng. Tên của giá trị không sửa trực tiếp trên hồ sơ hàng; phần chọn phân loại và phụ giá nằm ở đó. Không tắt/bật công tắc giữa chừng nếu muốn giữ lựa chọn vừa nhập.
- **Đơn vị tính** là nhãn danh mục trong phạm vi đã kiểm tra, không đặt tỷ lệ quy đổi. Hãy chốt quy cách trước khi tạo chứng từ. Ví dụ 3 hộp, mỗi hộp 12 cái, tương đương 36 cái để đối chiếu; việc đổi nhãn từ Hộp thành Cái không tự sửa lượng hoặc đơn giá trên dòng cũ. Trong thông tin mặt hàng của đơn bán, tên đơn vị có thể phản ánh danh mục hiện tại, trong khi số lượng và đơn giá đọc từ dòng đã lưu.

## Nhập tệp đúng mẫu

1. Dùng **tệp mẫu nhập** hiện tại. Với đơn vị, hãng, xuất xứ và nhóm, điền đúng tên đã tồn tại và còn hiệu lực. Không dùng mã thay cho tên đơn vị và không ghi cả đường dẫn cây vào một ô nhóm. Đổi tên mục danh mục rồi thì kiểm lại các tệp cũ trước khi nạp.
2. Cột **Dịch vụ** dùng **Có/Không** hoặc **Yes/No**. Khi ghi đè, đừng dùng ô trống làm dấu hiệu giữ nguyên giá: với cột số có mặt trong tệp, ô trống có thể được đọc thành 0. Nếu không chỉnh một trường không bắt buộc, bỏ cột đó khỏi tệp và đối chiếu trên ít mã trước.
3. Qua bước kiểm tra chưa có nghĩa đã lưu. Sau bước nhập, đối chiếu riêng số tạo, số cập nhật, số bỏ qua và thông tin lỗi. Tệp vừa có mã mới vừa có mã cũ cần quyền phù hợp với từng thao tác: tạo mới khác xem và sửa mã đang có. Đếm lại các mã thay đổi trong danh mục.

## Tải danh sách và dùng tệp đúng việc

Nút **Tải danh sách sản phẩm** cần quyền tải riêng, dùng từ khóa và bộ lọc đang áp dụng, không chỉ những hàng đã đánh dấu hay trang đang hiển thị. Nếu muốn tệp của nhóm hàng đã khóa, kiểm tra đang ở đúng tab trước khi tải. Cột đơn vị, nhóm, hãng và xuất xứ dùng tên tương ứng.

Tệp xuất giúp đọc danh mục, không phải bản sao đầy đủ để khôi phục ảnh, biến thể hay chứng từ. Giá trị thuộc tính có thể xuất thành chữ gộp như **Màu (Đỏ, Xanh)**; mẫu nhập danh mục không dùng ô này để tạo lại cấu hình biến thể. Nếu cần đối soát giao dịch cũ, mở đơn và các phiếu liên quan hoặc dùng bản đã chốt, không thay thế bằng ảnh chụp danh mục hiện tại.

Xem thêm [Đơn hàng bán, đơn hàng mua và bán lẻ (POS)](don-ban-don-mua-ban-le-va-thanh-toan.md), [Kho hàng, xuất nhập và tồn kho](kho-hang-xuat-nhap-ton.md) và [Báo cáo thống kê và đối soát số liệu](bao-cao-thong-ke-va-doi-soat-so-lieu.md).
