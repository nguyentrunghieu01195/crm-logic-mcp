# Tiếp thị, chiến dịch, Autofly, biểu mẫu, trang đích và cửa hàng

## Chiến dịch: kiểm tra người được thao tác và tình trạng chiến dịch

- Người phụ trách có thể khóa, mở khóa và chia cơ hội; quyền xem tất cả không tự thay thế vai trò người phụ trách ở các thao tác này. Chiến dịch khóa không chia cơ hội, không sửa, không sao chép và không gỡ người liên quan. Người phụ trách vẫn có thể thêm người liên quan vào chiến dịch còn hợp lệ.
- Sao chép yêu cầu người phụ trách có quyền thêm chiến dịch, một tên mới và một kiểu sao chép. Bản sao mang theo các bước tiếp cận, người liên quan và thiết lập hành động.
- Chia ngẫu nhiên chỉ lấy cơ hội hợp lệ chưa có người nhận. Chia 10 cơ hội cho 3 người: mỗi người có 3 cơ hội trước, một cơ hội còn lại được phân ngẫu nhiên.
- Chia theo tỉ lệ phải đủ 100%; người không nhận cơ hội không được có tỉ lệ dương. Chia đều hoặc chia lần lượt khi lập chiến dịch phải có ít nhất một người liên quan bật nhận cơ hội.

## Autofly: xem trạng thái trước khi xử lý kết quả

1. Nếu bật yêu cầu quản lý phê duyệt, phân biệt kết quả đang chờ duyệt với dữ liệu đã cập nhật trên CRM. Người từ chối cần có quyền truy cập mục Tự động hóa và thuộc danh sách người liên quan của tác vụ.
2. Duyệt đúng hành động còn chờ xử lý; việc tác vụ còn chờ duyệt không làm phần đã giải quyết được duyệt lại.
3. Không chạy lại khi tác vụ đang chạy, đang đợi kết quả hoặc đã từ chối. Ngay cả khi tác vụ đã tự động chấp nhận, nếu các hành động chưa hoàn tất và chưa phát sinh lỗi thì vẫn bị chặn chạy lại.
4. Số lượt trên màn hình có thể cũ. Khi chạy hoặc chạy lại, hệ thống đối chiếu số lượt hiện có với tổng lượt của các hành động bật. Ví dụ ba hành động cần tổng 3 lượt thì còn 2 lượt không đủ.

## Biểu mẫu: tách việc ghi khách hàng và tạo cơ hội

- Khi tra hồ sơ sẵn có, luồng ưu tiên email trước điện thoại và có thể xét thông tin người liên hệ. Nếu khách gửi lại, chiến dịch không cho trùng và khách đã có cơ hội hợp lệ trong đó, hệ thống dùng cơ hội sẵn có.
- Biểu mẫu tìm hoặc tạo khách trước. Nếu không có chiến dịch dùng được, sự hiện diện của khách hàng không có nghĩa một cơ hội mới đã được tạo.
- Khi cấu hình tiếp thị liên kết, tên miền cần được trỏ về tên miền Getfly cấp và được chọn ở trang đích; thêm tên miền vào cấu hình chưa tự gán nó cho các trang.
- Với khách mới từ biểu mẫu, thông tin khách hàng giới thiệu được xét trước thông tin nhân viên giới thiệu nếu có cả hai.

## Trang đích và cửa hàng: từ đặt hàng đến tra soát

- Khi sinh đường dẫn, nếu tên đã được dùng bởi một trang khác, hệ thống thêm một đoạn 5 chữ cái và kiểm tra lại. Trang có tùy chọn lập chỉ mục Google riêng; bật tùy chọn không bảo đảm thứ hạng hoặc thời điểm xuất hiện.
- Giỏ cần ít nhất một mặt hàng, số lượng nguyên dương, tên khách, điện thoại, email và địa chỉ. Trang đích và cửa hàng đều chặn sản phẩm bị khóa. Chỉ dòng của sản phẩm có biến thể mới ghi biến thể đã chọn.
- Giá trực tuyến sau giảm không xuống dưới 0. Ví dụ mức giá 200.000 đồng giảm 30.000 đồng thì giá mỗi món là 170.000 đồng, tỷ lệ giảm 15% và 2 món có tổng tiền hàng 340.000 đồng.
- Đơn cửa hàng có thể lấy địa chỉ thanh toán sẵn có trên hồ sơ khách trước địa chỉ vừa nhập; đối chiếu địa chỉ của đơn trước khi giao.
- Sepay mặc định khi kết nối bật và có tài khoản ngân hàng; nếu không, mặc định là thanh toán khi nhận hàng. Kiểm tra chuyển khoản trực tuyến cần kỳ thanh toán còn chưa trả và kết nối còn dùng được.
- Đã duyệt hay Đang giao hàng là tình trạng đơn, không chứng minh đã trả tiền. Đối chiếu mục thanh toán và kỳ thanh toán của đơn.
