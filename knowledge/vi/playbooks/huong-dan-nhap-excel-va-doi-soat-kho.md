# Nhập Excel và đối soát chứng từ kho trong Getfly

## Phiếu nhập kho: nạp dòng sản phẩm, không phải hoàn tất nhập
1. Trong **Quản lý kho → Phiếu nhập kho**, nếu nhập hàng không cần lấy dòng từ đơn mua, chọn **Nhập theo sản phẩm → Tải lên sản phẩm** và tải mẫu của màn. Phiếu nhập theo đơn lấy dòng từ chứng từ nguồn; không đổi loại chỉ để thấy nút Excel.
2. Dùng đúng tiêu đề mẫu: **Mã sản phẩm, Tên sản phẩm, Số lượng, Đơn giá** và **Ghi chú** khi cần. Không thêm các cột tự đặt như Kho hoặc Đơn vị. Chọn kho trên phiếu, đối chiếu tên và đơn vị đã gắn với mã hàng. Không trông chờ Excel quy đổi thùng/lẻ; nhập đúng theo đơn vị được duyệt. Số lượng lẻ có thể bị mất phần thập phân ở luồng này, trong khi đơn giá giữ phần lẻ.
3. Xử lý lỗi theo tên cột hoặc dòng trong bảng lỗi. Tải thành công sẽ thay danh sách dòng đang có, không cộng dồn. Kiểm tra số dòng, mã, kho, số lượng, đơn giá và ghi chú trước khi lưu. Nếu cột tồn hiển thị 0 chưa rõ nguyên nhân, kiểm lại tồn ở đúng kho và đúng biến thể.
4. Tải thành công chỉ dựng biểu mẫu. Sau khi lưu, mở đúng mã phiếu để xem trạng thái; chỉ ghi nhận nghiệp vụ đã hoàn tất khi chứng từ đạt mốc hoàn thành tương ứng.

## Kiểm kho: tách tồn sổ, hàng tốt, hàng mẫu và hàng lỗi
1. Chọn đúng kho và ngày kiểm, rồi chọn **Nhập biên bản từ file Excel** hoặc chọn danh mục rồi bấm **Nhập**. Lấy theo danh mục dùng danh sách hàng còn tồn dương, đúng kho/ngày và không phải dịch vụ. Nạp lại bằng một trong hai cách có thể thay bảng đang điền.
2. Tải đúng mẫu kiểm kho. Cột **Số lượng** đi vào số **hàng tốt**. Nhập hàng mẫu và hàng lỗi vào các ô riêng trên biên bản; kiểm lại tổng thực đếm là tổng ba nhóm. Đừng gộp tất cả vào Excel rồi nhập thêm hai nhóm lần nữa.
3. Đổi kho sau khi đã đếm sẽ đặt lại danh mục/dòng và lấy dữ liệu kho khác; giữ bảng đếm phục vụ đối chiếu trước khi đổi. Mở từng biến thể để kiểm số chính xác thay vì suy từ tổng mã.
4. Khi lập phiếu nhập/xuất từ biên bản, màn chỉ lấy dòng đủ điều kiện và dùng chênh lệch với **hàng tốt** ở số gợi ý đã rà. Biên bản có hàng mẫu/lỗi thì phải rà riêng tổng đếm và điều kiện nghiệp vụ; gợi ý không phải một phát sinh kho đã hoàn thành.

## Phiếu chuyển kho và file đối soát
- Đối chiếu kho đi, kho đến và tồn kho đi của đúng mã, đúng biến thể. Xóa dòng nhập nhầm còn trống trước khi lưu. Không cộng tồn kho đến vào lượng có thể lấy ở kho đi.
- Trước khi tải Excel, đặt phạm vi đúng ở danh sách: mã, **Ngày yêu cầu**, trạng thái và hạch toán. File lấy kết quả theo bộ lọc chứ không chỉ trang đang mở; ngày tạo là thông tin khác ngày yêu cầu.
- Dòng đầu của mỗi nhóm có thông tin phiếu; các dòng tiếp theo có thể chỉ có sản phẩm. Khi đối chiếu, nhóm các dòng theo đúng mã phiếu và mở chi tiết nếu cần kiểm lượng theo màu, cỡ. Đừng dùng tổng số dòng Excel như số phiếu.

## Cài đặt người xử lý
Trong màn sửa kho, đối chiếu riêng người liên quan, đối tượng được yêu cầu và người hoàn thành của từng quy trình nhập, xuất và kiểm kê. Đổi thủ kho có thể điền lại người hoàn thành trên cả ba cấu hình đang soạn. Rà cả ba trước khi lưu.

Không xử lý nhập danh mục sản phẩm, báo cáo tồn tổng hợp hoặc tạo phiếu xuất theo lô. Chưa xác minh quy đổi đơn vị tự động ở mọi cấu hình, quyền theo từng vai trò và gói, hoặc dữ liệu thực tế của một kho cụ thể.
