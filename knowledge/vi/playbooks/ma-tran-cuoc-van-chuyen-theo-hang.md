# Ma trận trọng lượng, thu hộ và báo giá vận chuyển theo hãng

Các công thức sau là giá trị màn hình Getfly chuẩn bị trong phiên bản đã đối chiếu, không phải quy định tính cước của hãng. Luôn so trọng lượng kiện thật và dữ liệu vận đơn được hãng xác nhận.

## Trọng lượng và dòng hàng

| Hãng | Phép tính đã đối chiếu | Quà tặng và lưu ý |
|---|---|---|
| Giao Hàng Tiết Kiệm | Cộng trọng lượng đơn vị nhân số lượng | Gồm hàng bán và quà; thiếu trọng lượng danh mục điền 0. |
| Giao Hàng Nhanh | Màn tạo và tính phí cộng trực tiếp ô trọng lượng từng dòng | Gồm hàng bán và quà; tổng gửi đi có thể khác tổng nhân số lượng. Số lượng dòng vẫn được gửi riêng. |
| SPX | Cộng gam nhân số lượng rồi chia 1.000, làm tròn ba chữ số để gợi ý kg | Quà là dòng riêng có giá 0. Tên trùng được thêm hậu tố trong danh sách gửi. |
| Ship60 | Cộng trọng lượng danh mục nhân số lượng | Gồm cả quà; thiếu trọng lượng dùng giá trị gợi ý 1 mỗi đơn vị. |
| Lalamove | Tổng số lượng món cộng hàng và quà | Loại xe có giới hạn kích thước và tải trọng riêng; tổng số món không phải số kiện. |
| Nhất Tín | Điều kiện tính phí yêu cầu trọng lượng và số kiện lớn hơn 0 | Phải chọn dịch vụ, phương thức thanh toán và tỉnh huyện hai đầu. |

## Thu hộ và giá trị khai báo

- GHN, GHTK: ô tiền thu hộ và giá trị khai báo được điền từ số tiền đơn ban đầu. Hai trường độc lập; nếu đã thanh toán trước thì đối chiếu và sửa số cần thu.
- SPX: khi tắt tùy chọn thu hộ thì số tiền gửi sang hãng bằng 0. Không thay số đã thu của chứng từ bán.
- Đã tạo vận đơn, đã thu hộ, đã thanh toán trên CRM và đã xuất kho là các mốc khác nhau; kiểm tra từng đối tượng và không tạo giao dịch thay thế chỉ vì một trạng thái chưa đổi.

## Báo giá và địa chỉ

- GHTK chỉ hỏi cước sau khi có tỉnh huyện của cả hai đầu và địa chỉ giao. Địa chỉ đơn ưu tiên hơn địa chỉ hồ sơ nếu đã nhập.
- GHN đổi kho hoặc phường nhận làm lấy lại dịch vụ, yêu cầu chọn lại. Không coi giá cũ là giá của địa chỉ mới.
- Lalamove khi chọn tạo vận đơn sẽ lấy báo giá mới và dùng kết quả mới để đặt giao; giá đã tính trước đó không phải cam kết của lần tạo.
- Ngày dự kiến giao trên đơn và thông tin dự kiến phía hãng có thể khác do cách liên kết dữ liệu. Chưa xác minh từng hãng ngoài các nhánh đã nêu.
