# Tạo và kiểm tra vận đơn VNPost, EMS, Nhất Tín, AhaMove và SPX trong Getfly

## Trước khi tạo vận đơn
1. Vào **Cài đặt → Tích hợp → Tích hợp vận chuyển** để kiểm tra hãng cần dùng. VNPost và VNPost V2 là hai lựa chọn riêng; đã có cấu hình bản cũ không có nghĩa là dùng được V2. Chỉ tài khoản được phép vào màn tích hợp và thao tác trên đơn mới nên thực hiện các bước dưới đây.
2. Mở đơn bán cần gửi, kiểm tra kho, người nhận và cách đóng gói thực tế. Chọn hãng ở phần giao hàng, kiểm tra điểm gửi, địa chỉ nhận, dịch vụ và các lựa chọn bổ sung.
3. Đối chiếu ba khoản riêng: **giá trị hàng, tiền thu hộ và cước vận chuyển**. Nếu khách đã trả trước, không dùng số gợi ý làm số thu hộ nếu chưa đối chiếu. Tính lại cước sau khi đổi dữ liệu có ảnh hưởng.
4. Kiểm tra trên đúng đơn bán xem vận đơn đã có mã hoặc đang chờ hãng trả mã. Đừng gửi tạo lần nữa chỉ vì chưa thấy mã ngay.

## VNPost và VNPost V2
- **VNPost bản cũ:** chọn dịch vụ trước khi tính cước. Đổi tỉnh nhận thì chọn lại huyện và xã. Lấy hàng tại địa chỉ và gửi tại bưu cục là hai hình thức riêng. Khi không thu hộ, mở kiểm tra giá trị thu hộ trên biểu mẫu; không chỉ dựa vào việc ô nhập bị ẩn.
- **VNPost V2:** nếu có nhiều tài khoản/điểm gửi, đối chiếu lại lựa chọn gợi ý. Đổi dịch vụ chính thì rà lại yêu cầu bổ sung. Giờ giao mong muốn là yêu cầu ở đầu nhận, không thay hình thức gửi ở đầu gửi.
- Nếu tổng trọng lượng giảm khi bấm tính lại, kiểm tra từng dòng sản phẩm/quà. Hàng thiếu trọng lượng trong danh mục có thể được tính gợi ý rất nhỏ lúc mở màn nhưng hiện 0 ở dòng chi tiết. Dùng cân nặng kiện thực tế.

## EMS
- Bắt đầu bằng việc ghép **đúng kho trên đơn Getfly** với điểm gửi EMS trong cài đặt tích hợp. Khi kho chưa được ghép, khung tạo vận đơn không mở; kết nối EMS thành công không thay được bước ghép kho.
- Màn khởi tạo gợi ý **Dịch vụ thường**, không tự bật yêu cầu kiểm hàng hoặc hàng dễ vỡ. Chọn theo kiện và dịch vụ thực tế.
- Quà có thể xuất hiện ở chi tiết hàng gửi nhưng không được cộng vào tổng số lượng gợi ý. Kiểm tra số lượng thực tế và nhập đúng số tiền còn cần thu hộ, không nhầm với giá trị hàng.

## Nhất Tín
- Chọn địa chỉ lấy hàng đúng để điền lại thông tin người gửi. Có thể tính phí với khu vực gửi/nhận cấp tỉnh, huyện; khi tạo cần thêm địa chỉ đầy đủ, xã/phường và nội dung kiện theo yêu cầu màn hình.
- Số kiện gợi ý là **1**, không phải số món hàng. Điền theo số kiện đã đóng. Khối lượng dùng kg; cân cả hàng/quà và bao bì, không dựa vào giá trị mặc định khi danh mục thiếu cân nặng.

## AhaMove
- Chọn tỉnh/thành trước rồi chọn dịch vụ đang được cung cấp ở khu vực đó. Đổi tỉnh/thành sẽ xóa dịch vụ đã chọn; hãy chọn lại trước khi tính phí/tạo.
- Nếu xem được cước mà chưa tạo được, kiểm tra khách và liên hệ nhận hàng trên đơn, cùng địa chỉ cho cả lộ trình.
- Nếu chuyến kết thúc kèm kết quả **hoàn trả**, trạng thái này không phải giao thành công. Kiểm tra lịch sử giao nhận và xử lý hoàn hàng theo quy trình; đừng coi trạng thái chuyến là chứng từ thu tiền.

## SPX Express
- Getfly ưu tiên địa chỉ lấy hàng đã ghép với kho bán; nếu màn hình gợi ý địa chỉ khác, kiểm tra lại kho và điểm gửi. Nếu chọn hãng tới lấy, chọn khung giờ; nếu tự mang hàng đi gửi, không giữ khung giờ cũ.
- Tính lại phí sau khi đổi người gửi/nhận, kiện hoặc cách gửi. Màn này kiểm tra cân nặng từ **0,001 đến 17 kg**; nếu bật thu hộ thì số tiền nguyên từ **1 đến 20.000.000 đồng**. Tạo đơn còn cần danh sách món hàng, dù trước đó đã xem được cước. Các ngưỡng này là kiểm tra của màn đã đối chiếu, không phải cam kết dùng chung cho mọi dịch vụ SPX.
- Nếu đã nhận mã tham chiếu nhưng chưa có mã vận đơn, kiểm tra kết quả lần gửi hiện tại ở đúng đơn/đối chiếu phía hãng trước khi tạo lại. Trạng thái cập nhật trễ không nhất thiết thay đổi mốc đang hiển thị.

## Sau khi hãng cập nhật
Kiểm tra riêng **trạng thái giao hàng**, **khoản thanh toán trên Getfly** và **đối soát tiền hãng thực nhận**. Việc hệ thống ghi thanh toán trên đơn ở một số luồng không xác nhận hãng đã chuyển tiền; cũng không dùng một trạng thái vận đơn để kết luận về phiếu xuất, hoàn kho hoặc tiền thực nhận. Nếu chưa rõ có vận đơn hay không, tìm trên đúng đơn và đối chiếu mã với hãng trước khi đặt giao lần nữa.

Hướng dẫn này chưa xác minh phí thực tế, điều kiện hiện hành của từng hãng, quyền chi tiết theo từng vai trò, hủy đơn, đối soát COD hoặc xử lý phiếu kho ở mọi tổ hợp.
