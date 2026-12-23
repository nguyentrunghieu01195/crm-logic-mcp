# Chiến dịch: thiết lập khách mục tiêu và hành động cơ hội

## Thiết lập chiến dịch
Mở Quản lý chiến dịch, chọn thêm hoặc sửa trên chiến dịch được phép. Màn có bốn phần: **Thông tin chiến dịch**, **Cài đặt chiến dịch**, **Các bước xử lý cơ hội**, **Khách hàng và mục tiêu**. Tên ban đầu và người quản lý là gợi ý; kiểm tra trước khi lưu. Cấu hình mới mặc định tắt tự chia, cho phép trùng cơ hội. Người tham gia khác người được nhận cơ hội tự động; kiểm tra riêng danh sách nhận, phương thức chia và các tỷ lệ phải cộng đủ 100%. Người không nhận không được đặt tỷ lệ dương. Khi đổi giữa chia đều/chia lần lượt, kiểm tra lại công tắc điều kiện số khách phụ trách, quan hệ, phép so sánh và ngưỡng không âm.

## Khách hàng và mục tiêu
- Chọn từng khách hoặc bật từng nhóm lấy dữ liệu. Nhánh lựa chọn cụ thể khác nhánh bộ lọc.
- **Thêm từ danh sách khách hàng**: cần ít nhất một đầu ngày tạo; ngày đầu từ 00:00, ngày cuối đến 23:59:59. Lấy hồ sơ còn hiệu lực có người phụ trách thuộc người liên quan chiến dịch. Có hiển thị Không tương tác trong và Không đặt hàng trong; chưa xác nhận hai ô đó thực sự lọc trong lượt lấy khách khi lưu đã rà. Đối chiếu kết quả trước khi dùng làm tiêu chí chắc chắn.
- **Thêm từ nhóm khách hàng**: chọn ít nhất một mục trong Loại, Tỉnh, Người phụ trách, Ngành. Giữa các tiêu chí đã điền là điều kiện đồng thời; không tự lấy toàn bộ nếu cả bốn mục đều trống. Nhánh nhóm không tự ràng buộc người phụ trách như nhánh ngày tạo.
- **Tự động thêm từ đơn hàng**: cần ít nhất một đầu ngày đơn. Màn hiện tại chỉ lưu khoảng giá trị khi cả hai đầu có giá trị; tổng giá trị là tiền thực của đơn chứ không phải tổng chi tiêu hồ sơ. Nếu thêm nhiều điều kiện sản phẩm, đơn chỉ cần có dòng phù hợp một trong các điều kiện; giá là giá trên dòng đơn. Không hứa đủ tất cả sản phẩm hay chạy liên tục cho mọi đơn tương lai chỉ dựa tên mục.
- Sau lưu, mở danh sách cơ hội thực tế của đúng chiến dịch, đối chiếu hồ sơ khách và đơn gốc. Một khách đã có cơ hội có thể bị loại khỏi lượt tạo theo bộ lọc; không đếm khách ở nhiều bộ lọc như nhiều cơ hội.

## Hành động sau khi có kết quả
Trong **Cài đặt chiến dịch**, chọn riêng Hành động khi thành công và Hành động khi thất bại, bật Tạo cơ hội trong chiến dịch mới và chọn chiến dịch đích hợp lệ. Luồng xử lý khi kết quả khớp tạo bản sao cơ hội ở đích, không chuyển mất nguồn. Cơ hội mới dùng bước đầu của đích nếu đã khai báo bước; nếu người nhận cũ không nằm trong danh sách liên quan của đích thì không giữ người đó. Kiểm tra người nhận và bản ghi thực tế sau khi lưu/chốt; không suy cấu hình đồng nghĩa bản sao đã được tạo. Danh mục Lý do thất bại là mục riêng, không nhầm với tên bước tiếp cận.
