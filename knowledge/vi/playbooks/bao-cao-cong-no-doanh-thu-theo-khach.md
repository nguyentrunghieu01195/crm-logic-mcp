# Getfly v6: đối soát công nợ và doanh thu theo khách

Đừng bắt đầu bằng việc so hai số tiền. Trước hết xác định bạn đang xem **số dư tại một ngày**, **phát sinh trong kỳ**, **số còn lại trên đơn**, **doanh thu theo ngày đơn**, hay **tiền thực thu**. Trùng tên khách và tháng không làm các số này có cùng cách tính.

## Chọn màn hình theo câu hỏi

| Cần tìm | Màn hình nên dùng | Mốc và nguồn số |
|---|---|---|
| Một khách còn phải thu hoặc phải trả tại 30/6 | Tài chính → Công nợ, chọn Thời gian 30/6 | Lấy số lưu tại mốc ngày lọc; bộ lọc trạng thái khách vẫn xét số hiện lưu. Cột Ngày tuổi công nợ không quay về 30/6. |
| Khoản nào làm tăng hoặc giảm công nợ trong tháng 6 | Mở hồ sơ công nợ → Chi tiết công nợ | Lọc Ngày chứng từ. Xem Dư đầu kỳ, Phát sinh Nợ, Phát sinh Có và Dư cuối kỳ trong tab; ba số đầu trang là số hiện tại. |
| Ai cập nhật công nợ và khi nào | Hồ sơ công nợ → Lịch sử | Xem thời điểm cập nhật và số trước/sau; không kế thừa khoảng ngày đã chọn ở tab Chi tiết. |
| Một đơn còn bao nhiêu chưa thanh toán | Hồ sơ công nợ → Đơn hàng, lọc mã và chọn đơn bán hoặc đơn mua | Dùng cột Còn lại. Danh sách không chỉ gồm đơn còn nợ; đơn đã trả đủ hoặc đơn hủy còn khoản thanh toán có thể xuất hiện. |
| Doanh thu và phần còn lại của các đơn của riêng một khách theo tháng | Hồ sơ khách → Thống kê | Biểu đồ cột dùng năm đã chọn và nhóm theo Ngày đơn. Hai biểu đồ tròn sản phẩm không dùng bộ lọc năm này. |
| Danh sách khách có/không có đơn bán phù hợp và doanh thu theo sản phẩm | Báo cáo khách hàng → Thời gian mua hàng | Chọn khoảng Ngày đơn, trạng thái mua và bộ lọc khách/sản phẩm; cần quyền xem tất cả Báo cáo khách hàng để tab hiện. |

## Khi đối chiếu theo kỳ

1. Ghi mã khách, kỳ, ngày chứng từ và mã đơn/phiếu trước khi so hai màn. Nếu xem số chốt đã nhập, ngày chốt được tính tới cuối ngày: giao dịch ghi đúng ngày chốt không phải phát sinh **sau** chốt khi tính lại.
2. Trên Chi tiết công nợ, đối chiếu số đầu kỳ với các khoản phát sinh Nợ/Có của đúng kỳ. Nếu dòng thanh toán trực tiếp không có mã phiếu, kiểm tra lịch thanh toán ở đơn và diễn giải chứ đừng tạo lại phiếu. Tiền thực thu cần bằng chứng phù hợp như khoản ghi nhận hoặc phiếu quỹ đã xử lý.
3. Không suy bảng trống là số 0. Trong giao diện v6 đã đối chiếu, **Thống kê công nợ** có bộ lọc nhưng thao tác Tìm kiếm của tab chưa lấy số liệu. Dùng Công nợ hoặc Chi tiết công nợ để đối soát. Không khái quát điều này cho mọi bản triển khai.
4. Khi người phụ trách yêu cầu bản Excel, xác nhận xuất **danh sách công nợ** hay **đơn hàng của một khách**. Tệp danh sách có Phải thu và Phải trả, không có cột Công nợ hiện tại giống bảng màn hình. Nếu đối chiếu bản in PDF với màn hình mà dư đầu kỳ âm, kiểm tra riêng công thức và từng khoản phát sinh trước khi dùng PDF chốt số.

## Cách đọc doanh thu theo khách

- **Hồ sơ một khách:** Đơn bán tháng 6 trị giá 1 triệu và đã thu 400.000 đồng đóng góp 1 triệu vào Doanh thu và 600.000 đồng vào Phải thu của nhóm đơn tháng 6. Thu thêm sau đó có thể đổi phần còn lại của nhóm tháng 6 khi xem lại; đây không phải số dư chốt ngày 30/6. Cột Phải trả làm tương tự với đơn mua. Doanh thu trên hồ sơ có thể gồm đơn Chờ duyệt; không dùng biểu đồ thay cho sổ đã ghi nhận.
- **Báo cáo Thời gian mua hàng:** Không lọc sản phẩm thì Doanh thu lấy giá trị thực trên đơn. Chọn riêng A thì chỉ lấy thành tiền dòng bán A hợp lệ; quà tặng A không làm khách được xem là đã mua A. Nếu cùng chọn sản phẩm và danh mục thì dòng bán phải khớp cả hai. Tổng đơn hàng là số đơn, không phải số dòng.
- **Khi phân trang hoặc xuất:** Dòng “Tổng” cộng các khách trên trang đang mở; dòng “Tổng cộng” của báo cáo lấy số tổng riêng theo bộ lọc. Excel lấy bộ lọc nhưng không mang theo trang hay thứ tự Doanh thu đã chọn. Lưu cùng bộ lọc và thời điểm khi cần tái lập đối soát.

Phạm vi: hướng dẫn phản ánh nguồn giao diện và cách tính đã đối chiếu, không xác nhận số liệu của một doanh nghiệp hay vị trí tính năng trên phiên bản khác.
