# Đối chiếu Tồn kho theo phân loại và Excel

## Chọn đúng điều kiện
- Chọn kho, kiểm tra khoảng số lượng. Khoảng số lượng lọc bản ghi tồn theo mã và kho, không mặc nhiên là tổng gộp hoặc khả dụng. Ô tìm chung dò theo chuỗi tên/mã; ô Mã sản phẩm riêng dùng mã cụ thể.
- Tồn thực tế khác khả dụng. Với mã không phân loại, nếu chưa hoàn tất các phiếu đủ điều kiện thì nhập/chuyển đến cộng vào dự kiến, xuất/chuyển đi trừ khỏi dự kiến. Không coi số dự kiến là hàng đã nhập kho.
- Ở mỗi ô khả dụng có chênh lệch, mở biểu tượng thông tin để xem chứng từ theo mã và kho. Nếu là biến thể, khung không tự lọc riêng màu/cỡ. Mở chứng từ gốc để xem dòng thuộc tính và trạng thái. Hai số bằng nhau có thể do các hướng dự kiến triệt tiêu.

## Biến thể và tệp Excel
- Các dòng cùng mã có nhãn thuộc tính khác là các phân loại khác, không phải hồ sơ trùng. Số thứ tự trên web chỉ hiện ở biến thể đầu của một sản phẩm.
- Cột Tổng của từng biến thể cộng các kho được chọn, riêng Thực tế và Khả dụng. Excel ghép thông tin thuộc tính vào tên hàng và không thêm dòng tổng mẹ khi đã xuất các dòng biến thể.
- Ô không có bản ghi theo kho có thể hiển thị 0 trên web nhưng trống trong Excel. Dòng Tổng cuối tệp lại lấy tồn cấp sản phẩm theo kho, vì thế cần đối chiếu với tổng biến thể nếu có chênh; không mặc định hai nguồn số giống nhau.
- Khi đổi bộ lọc hoặc kỳ, tìm kiếm trước khi tải Excel. Trên Thẻ kho, phân biệt ngày lập phiếu với ngày chứng từ nhập/xuất.

Thứ tự đối soát: mã sản phẩm → biến thể → kho → trạng thái và ngày chứng từ → cột thực tế/khả dụng → ngày kiểm tra và tệp cùng bộ lọc. Không tạo lại chứng từ chỉ vì thấy số lệch mà chưa xác định nguyên nhân.
