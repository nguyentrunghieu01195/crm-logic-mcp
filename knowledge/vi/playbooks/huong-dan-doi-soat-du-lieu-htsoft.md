# Đối soát dữ liệu HTSoft nhập vào Getfly

## Thiết lập
Vào Cài đặt → Tích hợp → Tích hợp phần mềm khác → HTSoft. Kiểm tra danh sách chi nhánh cần nhận. Màn có nút thêm khi dưới 100 dòng. Khi đã kết nối, dùng Cập nhật để lưu thay đổi; các nút bật/tắt đồng bộ khách và đơn là lựa chọn riêng. Kiểm tra lại cấu hình đã lưu, không đổi bừa trạng thái.

## Khách hàng
- Mã khách là điều kiện để bản ghi vào bước chuẩn bị. Đối chiếu mã, tên, điện thoại, email và ngày tạo nguồn. Ngày sinh và ngày tạo tách riêng; hồ sơ và liên hệ chính cũng cần kiểm tra riêng vì dữ liệu chuẩn bị liên hệ không tự lấy đủ các trường của khách.

## Đơn hàng và sản phẩm
- Đơn nguồn phải có mã và định danh khách. Khách được tìm theo mã; nếu chưa có, luồng có thể lấy hồ sơ nguồn để tạo khách trước. Không tìm thấy khách nguồn thì bỏ qua đơn.
- Người thực hiện được đối chiếu theo số di động nhân viên; phương thức thanh toán theo tên đã chuẩn hóa; tên, điện thoại và email lấy hồ sơ khách liên kết, địa chỉ lấy đơn HTSoft. Phương thức không chứng minh đã thu tiền.
- Hàng được ghép mã sản phẩm. Hàng mới có thể tạo từ hồ sơ nguồn, dùng giá bán lẻ, bán buôn, giá vốn và đơn vị tính. Dòng đơn lấy số lượng, đơn giá, thuế suất, tỷ lệ giảm và tiền giảm riêng. Nếu thiếu hàng nguồn, cần đối chiếu số dòng đã nhập.

## Kiểm tra kết quả
So từng mã khách/đơn/hàng, người phụ trách và các khoản trên bản ghi đã lưu. Phân biệt dữ liệu chuẩn bị với kết quả cuối. Các thông tin trên không bảo đảm nhập thành công, không hướng dẫn nạp lại hoặc tạo lại hàng loạt nếu chưa kiểm tra.
