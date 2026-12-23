# Bán lẻ tại quầy: kiểm giá, quà, điểm và giao dịch trả

## Trước khi thêm hàng

Mở **Bán lẻ POS** trong nhóm **Bán hàng**. Chọn đúng kho và kiểm **Bảng giá** hiện trên quầy. POS ưu tiên bảng đang bật của kho, sau đó mới xét bảng mặc định đang bật. Khi không có bảng áp dụng, màn hình lấy giá niêm yết và mức giảm của sản phẩm trong danh sách kho. Nếu đang dùng bảng riêng mà không thấy một mã, kiểm tra mã hoặc phân loại đã nằm trong bảng giá đó chưa.

Chọn kho trước khi thêm hàng: khi đổi kho, màn hình khởi tạo lại giỏ và khoản thanh toán đang nhập. **Sử dụng làm kho hàng mặc định** chỉ nhớ lựa chọn trong trình duyệt. Đó không phải **Sử dụng làm bảng giá mặc định** trong màn Bảng giá bán lẻ. Không dựa riêng vào ngày kết thúc ghi trên bảng để kết luận POS đã đổi giá; kiểm cả trạng thái bật của bảng đang được chọn.

## Lập hóa đơn và nhận tiền

1. Thêm đúng mã và phân loại. Chọn lại cùng phân loại sẽ tăng số lượng của dòng đó. Tab hóa đơn mới trên quầy chỉ là chỗ chuẩn bị; nó chưa phải đơn đã lưu.
2. Chọn đúng khách trước khi kiểm quà hoặc điểm. Màn quầy nạp lại quà khi đổi khách hoặc đổi lượng mua. Nếu vừa đổi khách, mở lại **Thanh toán nhiều phương thức** để rà các dòng dùng điểm: số dư hiển thị đã đổi nhưng khoản định dùng chưa tự xóa.
3. Kiểm giá dòng, tổng tiền hàng, chiết khấu toàn đơn và số cần trả. Hai ô chiết khấu toàn đơn (% và tiền) là hai cách nhập thay thế; mức giảm từng món tính riêng. Khi có nhiều phương thức, chỉnh từng dòng, không chỉnh số tổng ở ngoài. Số tổng gồm giá trị quy đổi của điểm, không phải tất cả là tiền mặt.
4. Khi bấm **Thanh toán**, kết quả lưu đơn và việc mở cửa sổ in là hai bước. Không thấy bản in thì tra lại đơn theo giờ, khách và số tiền trước khi bấm lại. So dữ liệu lưu, khoản thanh toán hoặc phiếu thu và phiếu xuất kho riêng; đừng lấy ô tổng ở màn quầy làm bằng chứng tất cả chứng từ đã hoàn tất.

## Quà và đổi trả

| Việc đối soát | Mở thông tin nào |
| --- | --- |
| Quà thay đổi khi sửa lượng mua | Xem bảng **Quà** và liên kết chính sách. Chọn đúng phân loại quà nếu được yêu cầu; không đổi mã quà để bù cho hàng hết. |
| Đơn có quà nhưng cần xác nhận đã giao | Xem đúng mã, phân loại và trạng thái phiếu xuất. Quà vật lý là dòng xuất có đơn giá 0; quà là dịch vụ không có dòng xuất. Việc quầy không báo thiếu dòng bán không chứng minh quà đã xuất. |
| Nhận lại hàng từ đơn tại quầy | Đối chiếu phiếu nhập trả đã duyệt, đúng kho và đơn. Xem khoản hoàn tiền và lịch sử điểm độc lập; phiếu nhập trả không chứng minh tiền hoặc điểm đã hoàn. |
| Xử lý khoản dùng điểm và phần điểm thưởng với đơn trả | Kiểm khoản thanh toán gốc và nhật ký điểm của khách. Trong luồng hoàn thanh toán đơn đã kiểm tra, không dùng phương thức Điểm để trả điểm. Khi một khoản trả bằng điểm bị xóa theo đúng quy trình, hệ thống có thể trả điểm đã dùng và thu hồi điểm thưởng nếu đơn từ đủ tiền thành thiếu; đọc hai biến động riêng. |

Khác biệt với đơn bán thường: bảng giá gợi ý theo kho là bước riêng của POS; bộ tính lúc ghi đơn còn có thể xét chính sách giá phù hợp. Màn POS không tự nhận mọi tình huống mua 0 đồng hay hoàn lẻ; với giao dịch không thu tiền/đổi trả một phần, đối chiếu quy trình đơn vị và dữ liệu đã ghi. Không giả nhập tiền thu để qua kiểm tra.

Đọc tiếp [Đơn hàng bán, đơn hàng mua và bán lẻ (POS)](don-ban-don-mua-ban-le-va-thanh-toan.md), [Chính sách giá, quà tặng và tích điểm](chinh-sach-gia-qua-tang-va-tich-diem.md) và [Kho hàng, xuất nhập và tồn kho](kho-hang-xuat-nhap-ton.md).
