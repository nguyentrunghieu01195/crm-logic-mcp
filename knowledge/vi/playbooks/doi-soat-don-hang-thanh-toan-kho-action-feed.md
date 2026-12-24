# Đơn hàng – thanh toán – kho: đối soát đề xuất Action Feed và lỗi ghi nhận một phần

## Đồ thị nghiệp vụ

- Tạo/chỉnh sửa/khôi phục đơn → kiểm tra trạng thái Chờ duyệt → đề xuất Duyệt đơn hàng tới người có quyền xem và duyệt.
- Duyệt đơn → không cần đề xuất duyệt nữa; nếu kho bật và còn hàng có thể lập phiếu thì đề xuất xuất (đơn bán) hoặc nhập (đơn mua); nếu còn tiền và tới khoảng ngày nhắc, đề xuất thanh toán tới người thực hiện.
- Duyệt phiếu kho có nguồn đơn → cập nhật trạng thái nhập/xuất tương ứng của đơn → rà lại đề xuất kho. Phiếu nhập/xuất độc lập không mặc nhiên là phiếu gắn đơn.
- Khoản thanh toán được lập/xóa, kỳ được tạo/sửa/xóa/đánh dấu → rà lại số còn lại và hạn của đơn → cập nhật đề xuất thanh toán.
- Thu nhiều khoản trên đơn bán → kiểm tra danh sách kỳ → mỗi khoản thực hiện riêng → ghi giao dịch → cập nhật công nợ khách → cập nhật đề xuất và thống kê liên quan. Không dùng thẻ Action Feed thay cho sổ công nợ.
- Hiển thị thẻ → đối chiếu khả năng và trạng thái hiện tại của chứng từ nếu sẵn có → lọc thẻ không còn phù hợp. Một thay đổi nền chậm không đồng nghĩa thao tác trên đối tượng nguồn thất bại.

## Ma trận trạng thái và điều kiện

| Tình huống | Duyệt | Kho | Thanh toán |
|---|---|---|---|
| Đơn hợp lệ đang Chờ duyệt | Có nếu đủ quyền | Không | Không |
| Đã duyệt, phân hệ Kho bật, còn hàng | Không | Có nếu đủ quyền xem và lập phiếu đúng loại | Chỉ xét nếu còn tiền và tới khoảng nhắc |
| Đơn nhập/xuất một phần | Không | Có thể còn nếu còn khả năng lập phiếu | Xét số dư độc lập |
| Chỉ còn dịch vụ, không thể lập phiếu | Không | Không khi khả năng thực tế được kiểm tra | Xét số dư độc lập |
| Đã nhập/xuất hết | Không | Không | Vẫn có thể nhắc nếu còn tiền |
| Đã ghi nhận thanh toán đủ | Tùy trạng thái | Nếu còn hàng và đủ điều kiện | Không |
| Đơn đã hủy hoặc không còn hiệu lực | Không | Không | Không ở tập đề xuất |
| Không có người thực hiện | Tùy quyền người duyệt | Tùy quyền kho | Không có người nhận đề xuất |

Phạm vi: thẻ đề xuất đơn hàng, không phải điều kiện đầy đủ của mọi thao tác nghiệp vụ. Mốc nhắc mặc định có thể được cấu hình ở hệ thống; không khẳng định có cài đặt giao diện dành cho người dùng.

## Công thức và ví dụ

1. **Số còn lại cấp đơn = Giá trị thực của đơn − tổng tiền đã thanh toán.** Đơn 1.000.000 đồng đã ghi 350.000 đồng còn 650.000 đồng; đã ghi 1.000.000 thì còn 0; ghi 1.100.000 thì số chênh −100.000. Thẻ chỉ xét còn dương, không thay cho kết quả công nợ tổng của khách.
2. **Ngày hạn nhắc:** với đơn bán, chọn kỳ chưa trả còn hiệu lực có ngày hợp lệ sớm nhất; nếu không có kỳ như vậy, dùng ngày duyệt + số ngày mặc định (1 ngày). Đơn mua dùng nhánh ngày duyệt. Ví dụ kỳ còn chưa trả vào ngày 25, 27, 29 thì chọn ngày 25; số tiền hiển thị là số còn lại của toàn đơn.
3. **Khoảng nhắc mặc định:** trước hạn 5 ngày tới quá hạn 90 ngày, gồm cả hai biên. Các mốc riêng 5/3/1 ngày, ngày tới hạn và quá hạn. Đơn kho cũ được giới hạn riêng mặc định 90 ngày từ đầu ngày hiện tại. Không suy rằng nợ biến mất sau khoảng nhắc.
4. **Thu trực tiếp nhiều dòng thông thường:** form lần lượt giới hạn khoản tiền theo phần còn lại, ví dụ còn 500 nghìn, hai dòng 300 + 400 nghìn thành 300 + 200 nghìn. Dòng gắn kỳ là ngoại lệ dùng đủ tiền kỳ; phải qua kiểm tra số tiền bằng kỳ.
5. **Thanh toán hàng loạt:** đường trực tiếp (khi không bật Quỹ) lấy giá trị thực của từng đơn trừ số đã thanh toán, không chia đều một tổng cho cả lô.

## Ma trận ngoại lệ và xử lý

| Dấu hiệu | Rà soát | Xử lý an toàn |
|---|---|---|
| Duyệt hàng loạt có một đơn lỗi | Mỗi đơn có kết quả riêng | Chỉ làm lại phần đang Chờ duyệt và đã sửa đúng nguyên nhân |
| Bước kiểm tra trước thành công | Chưa ghi tiền | Sau bước lưu, đối chiếu từng khoản thực ghi |
| Một kỳ được chọn hai lần hoặc kỳ thuộc đơn khác | Kiểm tra tất cả kỳ trước khi ghi | Sửa liên kết kỳ và số tiền, không tạo lặp |
| Bật Quỹ và một khoản trực tiếp không gắn kỳ | Ngoại lệ trực tiếp yêu cầu tất cả khoản gắn kỳ | Dùng luồng thu qua quỹ phù hợp |
| Kỳ Đã thanh toán nhưng khoản chưa có | Có nguy cơ cập nhật trạng thái kỳ xong rồi ghi khoản lỗi; phân biệt với xác nhận tay hoặc luồng phiếu quỹ | Đối chiếu trạng thái kỳ, lịch sử, quỹ, tiền đã nhận; chỉ bổ sung khoản thiếu sau khi xác nhận |
| Lịch sử đã có khoản nhưng công nợ chưa khớp | Công nợ là bước sau ghi khoản | Kiểm tra số đã trả và nhật ký công nợ; không thu lặp |
| Đã duyệt hoặc trả đủ nhưng thẻ cũ còn | Đề xuất đồng bộ nền; rà chứng từ nguồn, làm mới giao diện | Không thao tác nghiệp vụ lại chỉ vì thẻ |
| Không có thẻ nhưng đơn còn tiền/hàng | Rà tuổi đơn, hạn nhắc, người nhận, quyền, trạng thái, phân hệ | Kiểm tra danh sách đơn, chứng từ kho, lịch sử thanh toán và công nợ |

## Tiếp tục kiểm tra

Các hành vi nêu trên đã được đối chiếu tĩnh từ đường xử lý đang có. Ví dụ số dư và chuyển mốc nhắc đã thử trên phép tính cô lập; chưa kiểm thử cơ sở dữ liệu và hàng chờ, thao tác giao diện, phục hồi lỗi thật hoặc xử lý đồng thời. Không khẳng định sự cố ghi nhận một phần chắc chắn xảy ra trong mọi trường hợp; cần tái hiện trong môi trường kiểm thử trước khi kết luận bug.
