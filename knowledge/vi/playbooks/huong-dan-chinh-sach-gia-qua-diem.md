# Getfly v6: quản trị giá, quà tặng và điểm cho đơn bán CRM

Phạm vi: chính sách trong CRM, không áp dụng mặc định cho POS, cửa hàng, nhập đơn từ nền tảng khác hoặc mọi phiên bản Getfly. Tên nút có thể khác theo quyền và giao diện. Không có dữ liệu thật nào được thử khi làm hướng dẫn này.

## Chính sách giá: chốt phạm vi trước khi bật

Vào **Chính sách bán hàng → Chính sách giá**. Kiểm tra theo thứ tự: chính sách đang bật và còn hiệu lực, đối tượng khách hàng, nhân viên được áp dụng, phạm vi sản phẩm hoặc nhóm sản phẩm, bậc số lượng và điều kiện giá trị đơn. Nếu có nhiều lựa chọn, đừng cộng tất cả mức giảm. Giá theo từng sản phẩm được xét trước giảm chung. Khi xét giá theo sản phẩm và cùng đủ điều kiện, mức cho mọi số lượng được xét trước mức theo bậc lượng. Nếu đã chọn đích danh một chính sách không khớp, không mặc định Getfly sẽ thử sang chính sách khác.

**Sửa giá** và **sửa chiết khấu** là hai tùy chọn khác nhau trên dòng đơn bán. Với giảm chung cho biến thể, đối chiếu cả giá niêm yết và phần chênh thuộc tính trước khi nhân tỷ lệ giảm. Ví dụ 200.000 đồng cộng 30.000 đồng phụ thu, giảm 10% thì số giảm cho một món là 23.000 đồng.

**Nhập Excel:** Chọn mẫu theo số lượng nếu cần nhiều bậc; mẫu không theo số lượng có cột chiết khấu phần trăm hoặc tiền. Kiểm mã trùng trên toàn bộ tệp, kể cả giữa các sheet. Ô trống không phải giá 0 và cột có dữ liệu luôn cần tiêu đề bậc. Nếu tải vào chính sách có sẵn và được phép cập nhật, tệp thay phần chi tiết, không phải nối thêm. Một chính sách mới tạo bằng tệp mặc định cho tất cả khách/nhân viên, có thời hạn từ ngày nhập đến ngày cách 30 ngày. Kiểm tra các tiêu chí này trước khi bật. Để dừng áp dụng, xem thao tác Tắt riêng thay vì cố sửa các dòng giá của chính sách đã dùng.

## Chính sách quà: phân biệt gợi ý và quà đã giao

Vào **Chính sách bán hàng → Chính sách quà tặng**. Kiểm tra thời hạn và đối tượng, sau đó rà từng cặp sản phẩm mua – sản phẩm tặng và lượng của từng dòng. Điều kiện lũy kế theo khách cần một hồ sơ khách để đối chiếu lịch sử; không lấy giá trị của đơn đang nhập chưa lưu thay lịch sử. Nếu nhiều chương trình đủ điều kiện, có thể có nhiều dòng gợi ý và không tự động chỉ giữ quà dành riêng cho khách.

- Với quà theo nhóm lượng, phần chưa đủ nhóm không sinh thêm quà. Với ngưỡng lớn hơn hoặc lớn hơn hay bằng, số quà theo mức cấu hình, không tự nhân theo số nhóm.
- Công tắc chọn chương trình quà theo nhu cầu là cài đặt riêng; quyền sửa nội dung của một chương trình không tự thay quyền đổi cài đặt chung.
- Món quà có thể hiện trong gợi ý dù mã hàng đang khóa. Xác nhận khả năng lập đơn và giao hàng riêng. Bản in chính sách cho biết điều kiện đã cài, không phải chứng từ giao quà. Đối chiếu đơn và phiếu xuất/giao trước khi chốt đã tặng.

## Tích điểm: chọn đúng loại thao tác và số cần đối chiếu

**Chính sách tích điểm** quản lý cách thưởng theo giá trị hoặc theo sản phẩm. Điểm dự kiến trên đơn, điểm đã ghi vào hồ sơ khách, và số dư tiền thưởng là ba dữ liệu khác nhau. Khi một dòng khớp hai chính sách điểm, không mặc định cộng cả hai. Kiểm tra nhóm khách, thời hạn, quy tắc lượng hoặc giá trị, và điều kiện thanh toán trước khi kết luận thiếu điểm.

**Tải điểm** chỉnh số dư của hồ sơ khách theo mã. Mặc định là **Ghi đè**; chọn **Cộng dồn** nếu muốn tăng thêm. Chế độ dùng cho cả cột Điểm và Tiền thưởng. Ví dụ đang có 20 điểm và 50.000 đồng, tệp ghi 5 điểm và 10.000 đồng: Ghi đè thành 5 điểm và 10.000 đồng, Cộng dồn thành 25 điểm và 60.000 đồng. Tải số dư để đối chiếu trước khi làm với nhiều khách. Mã khách trống hoặc không tồn tại chặn trước bước ghi; sau khi qua bước kiểm mã, vẫn đọc số thành công/thất bại theo kết quả nhập. Tải xuống ở tab này xuất số dư khách, không sao chép chương trình đã cấu hình.

**Báo cáo điểm** cho xem số đầu kỳ, tích lũy, đã dùng và còn lại theo bộ chọn tháng. Tích lũy và đã dùng cộng riêng các lần tăng và giảm; giảm điểm có thể do trả bằng điểm, điều chỉnh hoặc hết hạn. Cột tiền quy đổi cuối kỳ lấy tỷ lệ quy đổi hiện hành, khác số dư Tiền thưởng. Với khách lâu không biến động, màn báo cáo có thể dùng tháng biến động gần nhất không sau kỳ chọn; nếu cần chốt phát sinh của đúng một tháng, đối chiếu từng dòng trong lịch sử điểm.

**Hết hạn điểm** chạy theo lịch hằng ngày, không trừ ngay khi lưu cài đặt. Sau lượt xử lý, xem lịch sử điểm để phân biệt hết hạn với các lý do giảm khác.

## Hồ sơ đối soát tối thiểu

Lưu mã chính sách, kỳ áp dụng, mã khách và nhóm khách, nhân viên, mã hàng/biến thể, số lượng, số giảm và nguồn thay đổi điểm. Việc thấy chương trình bật, thấy gợi ý và thấy cập nhật đã ghi nhận là ba bước riêng. Đối chiếu một đơn hoặc một hồ sơ trước khi kết luận về cả chương trình.
