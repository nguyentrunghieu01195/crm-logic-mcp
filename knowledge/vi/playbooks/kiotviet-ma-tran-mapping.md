# Ma trận mapping KiotViet sang Getfly

Phạm vi: nhận thay đổi hóa đơn và Đồng bộ ngay theo khoảng ngày trong bản được rà soát. Đây là dữ liệu mà bước ghép chuyển sang quy trình Getfly, không phải lời bảo đảm chứng từ lưu cuối giống nguyên hóa đơn nguồn. Luồng kéo riêng một ngày chưa được xác nhận có cùng quy tắc cho mọi trường.

## Khách hàng và liên hệ

| KiotViet | Getfly | Điều kiện, mặc định và cách cập nhật | Mức xác minh |
|---|---|---|---|
| Mã khách | Mã hồ sơ | Dò mã trước; nếu không khớp, thử tiêu chí đã chọn và rà trùng trước khi tạo. Không ghép theo tên đơn thuần. | Đã xác minh |
| Tên | Tên hồ sơ | Dùng khi tạo mới; không ghi đè hồ sơ đã khớp. | Đã xác minh |
| Điện thoại | Điện thoại hồ sơ | Chuẩn hóa khi ghi; chỉ điền nếu còn trống ở các nhánh cho bổ sung. Khi khớp ngay theo điện thoại hoặc email, không mặc định ghi đè. | Đã xác minh |
| Email | Email hồ sơ | Có thể dùng để rà trùng trước khi tạo. Nhánh bổ sung chỉ điền khi đang trống. | Đã xác minh |
| Địa chỉ | Địa chỉ thanh toán | Với hóa đơn có định danh khách, ưu tiên trường hồ sơ nguồn nếu có giá trị khác rỗng kiểu không có dữ liệu; chuỗi trống được trả riêng không mặc định lấy lại từ hóa đơn. Sau khi khớp, không thay địa chỉ đã có. | Đã xác minh |
| Nhóm khách | Nhóm của hồ sơ | Tìm nhóm theo mã chuẩn hóa từ tên, có thể tạo nhóm thiếu; chỉ bổ sung, không gỡ nhóm cũ. | Đã xác minh |
| Ghi chú, ngày sinh, mã số thuế | Mô tả, ngày sinh, mã số thuế | Chuẩn bị khi tạo mới nếu có dữ liệu; không ghi đè đại trà trên hồ sơ có sẵn. Ngày sinh không có thì không điền từ nguồn này. | Đã xác minh |
| Nhân viên bán của hóa đơn | Người phụ trách | Tra nhân viên KiotViet trong gian hàng và đối chiếu số di động với Getfly. Thông báo khách riêng không mặc định gửi người bán của hóa đơn. | Đã xác minh |
| Khách mới tạo theo luồng | Nguồn khách và liên hệ | Nguồn KiotViet; chuẩn bị một dòng liên hệ từ tên, email và điện thoại của khách. Không phải sao chép cả danh bạ liên hệ. | Đã xác minh |
| Hóa đơn không gắn định danh khách | Liên kết khách | Không tự dò bằng tên hoặc điện thoại ghi trên hóa đơn; đơn có thể tiếp tục mà thiếu hồ sơ liên kết. | Đã xác minh |
| Xóa, ngừng hoạt động | Trạng thái hồ sơ | Không thấy nhánh xóa hoặc phục hồi hồ sơ qua luồng này; không kết luận cho các luồng tích hợp khác. | Chưa đủ bằng chứng cho xử lý mọi trạng thái |

## Danh mục sản phẩm và dòng hàng

| KiotViet | Getfly | Điều kiện, mặc định và cách cập nhật | Mức xác minh |
|---|---|---|---|
| Mã hàng | Sản phẩm liên kết | So theo mã, không theo tên. Nếu tìm thấy thì dùng lại, không sửa tên và giá danh mục. | Đã xác minh |
| Tên và đơn giá | Sản phẩm mới nếu chưa tìm thấy | Tạo dữ liệu tối thiểu từ mã, tên đã bỏ khoảng trắng ngoài và giá dòng tại đầu vào; vẫn chịu điều kiện tạo sản phẩm. | Đã xác minh |
| SKU khác mã hàng, mã vạch, biến thể, đơn vị tính, thuế danh mục, tình trạng khóa, tồn kho | Danh mục Getfly | Không có ánh xạ tương ứng trong bước tạo sản phẩm từ hóa đơn đã đối chiếu. Getfly có thể dùng dữ liệu danh mục đang có và áp kiểm tra riêng. Không dùng kết quả này để suy ra hỗ trợ đồng bộ danh mục độc lập. | Không ánh xạ trong luồng này |
| Số lượng và đơn giá | Dòng đơn bán | Nhận từ dòng hóa đơn; thiếu thì đầu vào có thể là 0 nhưng vẫn qua kiểm tra nghiệp vụ, không coi 0 là hợp lệ. | Đã xác minh |
| Giảm tiền dương; giảm tiền âm | Chiết khấu dòng; giá đầu vào | Giảm dương được nhân số lượng; giảm âm được cộng trị tuyệt đối vào giá đầu vào. Không suy diễn đây là hoàn tiền. | Đã xác minh |
| Tỷ lệ giảm | Tỷ lệ giảm dòng | Không được chuyển nhất quán trong luồng Đồng bộ ngay theo khoảng ngày. Nếu tỷ lệ dương được nhận, phép tính chung lấy tỷ lệ để tính lại tiền giảm, không trừ cả tỷ lệ lẫn tiền. | Khác biệt giữa các nhánh |
| Thuế VAT từng dòng | Thuế dòng | Không chuyển trực tiếp thuế dòng từ KiotViet ở nhánh này; Getfly áp dụng dữ liệu và quy tắc của mình. | Không ánh xạ trong luồng này |

## Đầu đơn, tiền và thanh toán

| KiotViet | Getfly | Điều kiện, mặc định và cách cập nhật | Mức xác minh |
|---|---|---|---|
| Mã hóa đơn và chi nhánh | Mã đối chiếu đơn | Có chi nhánh thì dùng cùng mã hóa đơn; không dùng chi nhánh để xác định kho xuất. Đơn thường đã khớp mã còn hiệu lực không bị ghi đè. | Đã xác minh |
| Ngày mua | Ngày đơn | Lấy theo ngày mua, không phải ngày sửa hóa đơn hay ngày Getfly tiếp nhận. Khi thiếu ngày không kết luận lưu đơn được. | Đã xác minh |
| Người bán | Người phụ trách | Ghép qua số di động. Không khớp thì bước ghép không tự gán người bán nguồn; dữ liệu phòng ban có thể theo người dùng Getfly được xác định. | Đã xác minh trong luồng này |
| Khách và liên hệ đã xác định | Thông tin khách trên đơn | Tên, mã, điện thoại, địa chỉ thanh toán, email và liên hệ gần nhất lấy từ hồ sơ Getfly đã xác định. Không sao chép riêng người nhận vận chuyển theo ánh xạ này. | Đã xác minh |
| Ghi chú, tổng hóa đơn | Mô tả, tổng tiền đầu vào | Mô tả nguồn được chuyển; nếu thiếu, trống. Tổng hóa đơn là dữ liệu đầu vào, Getfly còn tính lại theo dòng và quy tắc đơn bán. | Đã xác minh |
| Tiền giảm cả hóa đơn | Tiền giảm cấp đơn | Thiếu hoặc âm thì 0. Đây là giảm cấp đơn, không phải tiền giảm từng món. | Đã xác minh |
| Thuế VAT và phí vận chuyển cả đơn | Thuế và phí riêng | Không điền trực tiếp từ hóa đơn nguồn trong bộ ghép đã rà. Đối chiếu các mục này riêng trước khi kết luận tổng tiền lệch do một nguyên nhân cụ thể. | Không ánh xạ trong luồng này |
| Tình trạng giao hàng | Bộ lọc đầu vào | Không phải trạng thái đơn Getfly. Đơn mới đi qua quy trình chờ duyệt và điều kiện duyệt Getfly. Xem ma trận ngoại lệ để phân biệt bộ lọc với nhánh hủy. | Đã xác minh |
| Danh sách khoản thanh toán | Khoản trực tiếp trên đơn mới | Mỗi khoản dùng số tiền và ngày của chính giao dịch, mã giao dịch đi vào diễn giải. Cần ngày hợp lệ, số tiền dương. Không tự gắn kỳ trả theo từng khoản hoặc sinh phiếu thu Quỹ. | Đã xác minh |
| Phương thức thanh toán | Phương thức có tên | Nhận diện Ví, Thẻ, Chuyển khoản, Tiền mặt. Ngoài các loại này thì không có tên ánh xạ từ nguồn trong nhánh đã rà. | Đã xác minh |
| Số dư công nợ bên KiotViet | Công nợ Getfly | Không sao chép nguyên số dư. Duyệt đơn và ghi thanh toán hợp lệ là hai phát sinh theo quy tắc khách liên kết của Getfly. | Đã xác minh |
