# Thiết lập và đối soát đơn từ Haravan, Nhanh.vn và Pancake

Bắt đầu ở **Cài đặt → Tích hợp**. Chọn **Tích hợp phần mềm khác** để nhập đơn từ kênh bán; chọn **Tích hợp giao vận** nếu cần cấu hình hãng giao hàng. Việc thấy một ô tích hợp không xác nhận đã có kết nối hay có quyền dùng các thao tác bên trong.

## Haravan

1. Mở **Haravan** trong **Tích hợp phần mềm khác**, thiết lập kết nối. Khi đã kết nối, kiểm tra hai tab **Tích hợp** và **Đồng bộ**.
2. Nếu cần đối soát người bán, khai báo ghép nhân viên Haravan với người dùng Getfly. Kiểm tra riêng việc đăng ký nhận tự động: chưa đăng ký tự động vẫn có thể đồng bộ thủ công nếu kết nối hoạt động và tài khoản có quyền.
3. Ở **Đồng bộ**, chọn đủ hai ngày theo **ngày tạo đơn trên Haravan** rồi bấm **Đồng bộ ngay**. **Lưu** nếu muốn dùng lại khoảng ngày đó. Nếu chỉ chọn một ngày, lần chạy có thể dùng nguyên cặp đã lưu. Đơn cũ vừa sửa không vào kỳ của ngày sửa nếu ngày tạo nằm ngoài kỳ.
4. Đọc **tổng**, **thành công**, **bỏ qua**, **lỗi** và mở chi tiết lỗi. Thành công gồm cả tạo và cập nhật. Nếu lần chạy dừng khi đang tải các trang, rà lại các đơn đã có trước khi chạy lại. Đối soát mã đơn, địa chỉ giao, người phụ trách, số đã thu và số còn nợ riêng.

## POS Nhanh và Nhanh.vn v3

- **POS Nhanh** là cấu hình cũ. Chọn **Trạng thái cho phép tạo đơn hàng** nếu muốn lọc đơn nguồn; để trống không phải là chặn mọi đơn. Nếu cần nhìn nhãn trạng thái bên Nhanh, chọn một trường văn bản trên đơn để nhận nhãn; nó không thay cho trạng thái duyệt của Getfly. Khi đối soát lần chạy sau, kiểm tra cả trạng thái nội bộ: nhánh cũ chỉ cập nhật lại đơn đang **Chờ duyệt**.
- **Nhanh.vn** mở cấu hình v3. Kết nối trước rồi tải danh sách người dùng nguồn để ghép nhân viên khi có quyền sửa cấu hình. Xem tùy chọn **Có sử dụng đơn hàng bán lẻ** theo nhu cầu. Đối chiếu mã đơn, chủ sở hữu và hồ sơ khách sau khi đồng bộ; đơn vẫn có thể xuất hiện khi chưa ghép được khách. Đừng lấy việc thấy đơn làm bằng chứng đã thu tiền, hoặc coi việc nhập đơn bán lẻ nguồn là bán tại quầy tự xuất kho.

## Pancake

1. Mở **Pancake**, kiểm tra kết nối, quyền và đúng cửa hàng đang có hiệu lực. Cửa hàng lấy đơn thủ công và cửa hàng chọn để gửi đơn đi là hai ngữ cảnh cần kiểm tra riêng.
2. Chọn **một** cách lấy đơn: nhập mã đơn nguồn để lấy một đơn, hoặc chọn đủ khoảng ngày. Phản hồi tiếp nhận không phải số đơn mới thực tế.
3. Kiểm tra lại trên danh sách đơn theo cửa hàng và mã nguồn. Đơn Getfly đã đẩy sang Pancake được bỏ qua nếu hệ thống nhận diện đúng nguồn, và đơn đã có không được tạo lần hai trong nhánh nhận. Nhánh này chỉ xử lý tạo: sửa/hủy ở Pancake cần kiểm tra riêng trên cả hai hệ thống. Ngày đơn nhập có thể phản ánh ngày cập nhật nguồn; COD không phải bằng chứng đã thu tiền.

## Tích hợp giao vận: kiểm tra ba bước khác nhau

- Vào **Cài đặt → Tích hợp → Tích hợp giao vận**. Danh mục đã kiểm tra có GHTK, Viettel Post v2, AhaMove, LalaMove, GHN, VnPost, VnPost V2, Ship60, EMS, J&T Express, Nhất Tín và SPX Express; không suy ra tất cả tài khoản đều đã kích hoạt hoặc các hãng có cùng quy trình.
- Với **GHN**, kiểm tra quyền cấu hình, kết nối, và liên kết kho Getfly với cửa hàng GHN cho đúng kho. Quyền tạo vận đơn được kiểm tra riêng. Rà địa chỉ, người nhận, cân nặng và COD theo hãng trước khi thực hiện thao tác phù hợp.
- Báo cước, tạo vận đơn và ghi nhận đã thu COD là ba việc khác nhau. Đối soát mã vận đơn và kết quả giao trên đơn; sau đó kiểm tra số tiền, trạng thái đối soát hoặc chứng từ nhận tiền. Xem hướng dẫn [Ma trận cước vận chuyển theo hãng](ma-tran-cuoc-van-chuyen-theo-hang.md) khi cần so yêu cầu nhập liệu theo hãng.

## Khi nào chuyển sang hướng dẫn nghiệp vụ nội bộ?

| Mục cần kiểm tra | Dùng hướng dẫn |
| --- | --- |
| Đơn bán, đơn mua, bán tại quầy và thanh toán | [Đơn hàng bán, đơn hàng mua và bán lẻ (POS)](don-ban-don-mua-ban-le-va-thanh-toan.md): kiểm tra duyệt, kỳ thanh toán và số đã trả riêng. |
| Từ báo giá sang đơn hoặc từ hợp đồng sang ký | [Báo giá và hợp đồng](bao-gia-hop-dong-va-ky-dien-tu.md): kiểm tra hiệu lực báo giá và chính sách; phân biệt tạo bản hợp đồng điện tử với gửi đi ký. |
| Sản phẩm, biến thể và kho | [Kho hàng, xuất nhập, chuyển và kiểm kho](van-hanh-kho-thuc-te-va-doi-soat-ton.md): xem đúng mã/biến thể, kho, trạng thái phiếu và phân biệt tồn thực với tồn dự kiến. |
| Chính sách giá, quà và điểm | [Chính sách giá, quà tặng và tích điểm](chinh-sach-gia-qua-tang-va-tich-diem.md): kiểm tra hiệu lực, đối tượng, ngưỡng số lượng; tách giá, quà và điểm đã ghi nhận. |

Tài liệu không xác nhận cước hoặc thời gian đồng bộ thực tế, việc bật sẵn từng tích hợp trên tài khoản cụ thể, hay sửa/hủy và đối soát tiền hai chiều cho mọi kênh. Đối chiếu theo đúng kênh và đúng nhánh được nêu.
