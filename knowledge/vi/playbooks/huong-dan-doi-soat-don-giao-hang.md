# Đối soát mã vận đơn, điều kiện gửi hàng và Ship60

## Theo dõi từ danh sách đơn bán

- Vào danh sách Đơn bán, mở bộ lọc Vận chuyển. Có thể tìm theo một phần mã vận đơn, hoặc đánh dấu Không có mã vận đơn. Hai điều kiện loại trừ nhau; khi chọn Không có mã, ô nhập mã bị khóa. Không có mã không đồng nghĩa chưa giao.
- Chọn hãng rồi chọn trạng thái giao. Đổi hãng sẽ đặt lại trạng thái cũ. Lọc theo tên/mã của hãng phù hợp và kho nếu cần.
- Cột Mã vận đơn trên danh sách đơn bán có thể kèm cột Trạng thái vận đơn. Một mã có thể mở trang tra cứu của hãng nếu có thông tin hãng; mã gõ tay có thể chỉ là chữ. Trạng thái của hãng khác trạng thái duyệt đơn, trạng thái kho và số tiền đã thanh toán.
- Nút Tạo vận đơn hàng loạt xuất hiện ở tab đơn bán phù hợp và người có quyền sửa; hộp chọn hàng loạt hiện xét J&T Express. Không mặc định hỗ trợ hàng loạt mọi hãng. Không gửi lại cả danh sách nếu một số đơn đã tạo mã thành công.

## Ship60: kiểm tra trước khi tạo từng vận đơn

- Chọn đơn bán có hồ sơ khách hợp lệ; mở khung Ship60 khi tích hợp đã được thiết lập và người dùng có quyền tạo vận đơn. Điền thông tin gửi, nhận, mã tham chiếu và nội dung kiện; kiểm tra tỉnh, huyện, xã ở cả hai đầu. Địa chỉ chữ của người nhận ưu tiên địa chỉ trên đơn, trong khi tỉnh/huyện gợi ý theo hồ sơ khách.
- Sau khi đổi tỉnh hoặc huyện, chọn lại cấp địa chỉ phía dưới. Không gửi cho địa chỉ chỉ trông đúng ở một trường.
- Kiểm tra trọng lượng (g), ba kích thước (cm), giá trị kiện và COD. COD gợi ý từ số tiền đơn trên màn hình, không tự tính số còn thiếu theo khoản cọc ở khung này. Điều chỉnh COD theo số cần thu thực tế; giá trị kiện là ô riêng. Nhập mô tả kiện thực tế.
- Khi hãng trả mã, đối chiếu mã và hãng trên đơn đã lưu trước khi thao tác tiếp. Không coi việc có mã là tiền đã thu.

## Đối soát giao và thu tiền

- Khi Ship60 báo giao thành công, nhánh cập nhật nghiệp vụ đang xét có thể ghi thanh toán cho đơn chưa có giao dịch thanh toán hợp lệ. Số tiền dùng tổng thực trả của đơn CRM, không mặc định bằng COD đã khai với hãng. Nếu đơn đã cọc, nhánh này không tự ghi nốt phần thiếu chỉ vì trạng thái giao thành công.
- Đối chiếu riêng bốn phần: trạng thái hãng, trạng thái của đơn, chứng từ kho, và tiền thu/lịch sử/chứng từ quỹ. Kiểm tra mã đơn, mã vận đơn, tiền trước và sau giao, khoản cọc, số COD thực nhận. Không tự đánh dấu hoặc tạo lại khoản thu nếu chưa đối soát.

Chỉ mô tả màn hình và điều kiện đã xem, không giả định mọi hãng hoặc phiên bản chung một quy tắc, không xác nhận dịch vụ thực tế hiện đang vận hành hay tự sinh phiếu quỹ.
