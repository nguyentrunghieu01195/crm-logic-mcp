# Trường tùy chỉnh và cài đặt hệ thống

## Chọn đúng nơi trước khi tạo

Vào **Cài đặt → Định nghĩa dữ liệu**, chọn phân hệ và đặt tên thuộc tính. Màn hình tự sinh mã từ tên khi tạo mới; ô mã không nhập trực tiếp. Thay nhãn của trường đã lưu không tự đổi mã. Nếu báo trùng, hãy đối chiếu mã được sinh với các trường trong đúng phân hệ.

| Muốn lưu ở đâu | Chọn nhóm nào |
| --- | --- |
| Hồ sơ khách, danh mục hàng | Khách hàng hoặc Sản phẩm |
| Thông tin chung của đơn | Đơn bán hoặc Đơn mua theo đúng loại |
| Thông tin riêng theo từng dòng hàng | Chi tiết đơn |
| Báo giá, công việc hoặc hợp đồng | Nhóm Báo giá, Công việc, Hợp đồng mua hoặc Hợp đồng bán tương ứng |
| Chăm sóc và sau bán | Yêu cầu hỗ trợ hoặc Phiếu bảo hành |
| Cơ hội trong một chiến dịch | Chiến dịch, rồi chọn đúng chiến dịch có nhu cầu dùng trường |

Không thể chuyển một định nghĩa đã lưu sang phân hệ khác. Nếu cần dùng cùng thông tin trên đơn mua và đơn bán, khai báo trường tương ứng ở mỗi nhóm rồi đối soát dữ liệu; hai định nghĩa không tự chuyển giá trị cho nhau. Mục **Cài đặt thuộc tính chi tiết đơn hàng** quản lý danh sách tên và mã thuộc tính riêng; không thay cho việc tạo trường có kiểu dữ liệu trong Định nghĩa dữ liệu.

## Chọn kiểu dữ liệu và sửa an toàn

- Ô văn bản dùng cho thông tin ngắn, đoạn văn bản cho ghi chú dài, ô số cho giá trị số. **Ngày** không giữ giờ; dùng **Ngày giờ** khi cần ghi lịch hẹn cụ thể. Có kiểu liên kết, nhãn, ô đánh dấu và danh sách chọn.
- Ô đánh dấu không chọn nhiều được dùng như Có hoặc Không. Muốn thu nhiều lựa chọn, chọn kiểu danh sách phù hợp và bật **Cho phép chọn nhiều giá trị**. Có thể dùng **Thêm nhiều thuộc tính**, nhập các tên phân cách bằng dấu phẩy rồi chuyển đổi. Ví dụ nhập Áo, Quần để tạo hai dòng.
- Nếu chỉ đổi nhãn một lựa chọn đang được dùng, sửa ngay dòng cũ. Xóa rồi thêm cùng tên tạo mục mới. Khi đổi từ kiểu có danh sách sang kiểu không có danh sách, các lựa chọn cũ ngừng hiệu lực. Các biểu mẫu đọc lựa chọn hợp lệ có thể hiển thị trống trường chọn một hoặc bỏ riêng lựa chọn đã xóa ở trường chọn nhiều.
- **Bắt buộc** và **Ẩn khi thêm mới hoặc sửa** không bật cùng nhau. Bắt buộc không tự điền giá trị cho hồ sơ cũ. Với kiểm tra trường số không âm, nhập 0 khác để trống. Ẩn thay cách trình bày trên biểu mẫu, không xóa giá trị và không cấp hay thu quyền dữ liệu.
- Xóa trường tự tạo làm định nghĩa không còn hiệu lực; thao tác không quét xóa giá trị của từng hồ sơ. Khôi phục bật lại định nghĩa cũ và vẫn kiểm tra hạn mức trường. Trường cố định không được xóa hay đổi mã hoặc kiểu dữ liệu; có thể sửa một số thuộc tính hiển thị được phép.

## Danh sách, nhập tệp, mẫu in và tự động hóa

- **Tùy chỉnh cột** là lựa chọn theo người dùng và theo phân hệ, không xóa định nghĩa. Nếu bộ chọn mở từ trước còn chứa trường đã xóa, tải lại danh sách để chọn cột hợp lệ. Độ rộng là cỡ cột; mức 3 cho 300 điểm ảnh ở danh sách khách, không tăng độ dài dữ liệu.
- **Nhập danh sách khách hàng:** tạo định nghĩa trước, rồi dùng cột có sẵn trong mẫu nhập tương ứng. Cột tự thêm vào tệp không tạo trường mới. Với dạng chọn, dùng tên lựa chọn đã cấu hình và định dạng được hướng dẫn bởi mẫu nhập. Chọn đúng tệp xuất khi cần lấy đủ cột tùy chỉnh; bản tải theo cột đang nhìn không mặc định có mọi trường.
- **Mẫu in đơn bán:** biến thông tin khách và biến thông tin của đơn thuộc các nhóm riêng. Chọn đúng nhóm đối tượng, ngay cả khi nhãn trường giống nhau. Danh sách chọn nhiều được hiện bằng tên lựa chọn ở luồng in đã kiểm tra.
- **Tự động hóa:** loại trường quyết định toán tử điều kiện. Ví dụ trường Ngày được so theo ngày, không tìm bằng phép Chứa như văn bản; trường danh sách dùng lựa chọn có trong cấu hình. Đổi định nghĩa trường nên rà lại các điều kiện đã dùng trường đó.
- **Biểu mẫu đăng ký Getfly:** danh sách chọn của trường tùy chỉnh đọc từ định nghĩa khách hàng phù hợp. Muốn cập nhật trường khi khách đã có hồ sơ gửi lại, bật lựa chọn cập nhật và ánh xạ đúng trường. Ô bỏ trống không xóa giá trị cũ; số 0 không bị coi là trống. Không coi mọi trường trên biểu mẫu đều là biến đặt tên cơ hội.
- **Cổng khách hàng:** không suy ra trường chỉnh được trên CRM sẽ chỉnh được trên C3S. Chỉ mô tả cách sửa trên cổng khi màn hình và quy tắc công bố của cổng đó xác nhận đúng trường.

## Những cài đặt dễ nhầm

- **Giới hạn xem giá in phiếu kho** kiểm tra quyền xem đơn liên kết khi in mẫu có giá; không phải công tắc tắt mọi bản in phiếu.
- **Chặn sửa báo giá đã duyệt** chỉ bỏ hoặc bật ràng buộc theo tình trạng duyệt. Không tự cấp quyền sửa báo giá.
- **Chỉ tích điểm cho thanh toán thực tế** loại phần thanh toán bằng điểm khỏi tỷ lệ thưởng ở bước đủ thanh toán. **Hết hạn điểm thưởng** là công tắc khác, dùng số ngày và lượt ghi điểm đã lưu.
- **Kiểm tra vị trí đi tuyến nghiêm ngặt** cho dùng bán kính tính theo mét. Đúng bằng bán kính không trượt vì điều kiện vượt bán kính; tắt chế độ không thay các kiểm tra khác khi ghi nhận lượt đi.
- **Bảo mật hai lớp** có riêng công tắc cấp hệ thống, chế độ bắt buộc, thời điểm áp dụng và tùy chọn buộc đăng nhập lại. Quyền quản trị cài đặt khác quyền sửa hồ sơ. Các trường dữ liệu nhạy cảm còn cần quyền đọc phù hợp, không dùng Ẩn khi thêm/sửa thay cho bảo vệ dữ liệu.
- **KPI và nhân sự:** kiểm tra kỳ đang tính hoặc đã chốt trước khi đổi mục tiêu, tỷ lệ bảo hiểm hay phụ cấp. Các giá trị cấu hình được diễn giải theo cách phần mềm tính, không thay cho quy định pháp luật hoặc chính sách nội bộ.
