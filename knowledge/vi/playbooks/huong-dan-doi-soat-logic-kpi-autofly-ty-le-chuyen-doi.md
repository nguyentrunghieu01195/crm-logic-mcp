# Đối soát KPI v3, Automation, AutoFly và báo cáo Tỷ lệ chuyển đổi liên phân hệ

Phân biệt **nguồn dữ liệu**, **trạng thái** và **mốc ngày** trước khi so số giữa các chức năng. Những quy tắc dưới đây phản ánh phiên bản đã đối chiếu mã nguồn; không phải xác nhận dữ liệu thực tế của khách hàng.

## 1. Ma trận đo lường bán hàng

| Chỉ tiêu | Nguồn tính | Điều kiện mặc định quan trọng | Đối soát khi khác số |
|---|---|---|---|
| Số lượng đơn hàng KPI | Số đơn | Đơn hợp lệ; Chờ duyệt, Đã duyệt, Đang giao, Hoàn thành; theo ngày đơn, người/phòng phụ trách | Một đơn chưa duyệt có thể đã tăng số lượng nhưng chưa tăng Doanh thu. |
| Doanh thu KPI | Tổng giá trị thực của đơn | Đã duyệt, Đang giao, Hoàn thành; ngày đơn, người/phòng phụ trách; có thể thêm điều kiện lọc ngày thanh toán | Không phải số tiền khách đã trả. Nếu một khoản thanh toán làm đơn đạt bộ lọc ngày thanh toán, vẫn cộng giá trị thực của đơn. |
| Doanh thu/Tổng doanh thu | Cùng loại trị giá thực | Tổng doanh thu không tự gắn người/phòng mặc định | Hai nhân viên có thể có cùng số Tổng doanh thu. |
| Doanh số theo sản phẩm | Tổng tiền gốc của các dòng phù hợp (chế độ sản phẩm) | Nhận cả Chờ duyệt; không tính dòng quà tặng hoặc không hợp lệ | Nếu tính theo đơn, chuyển sang tổng doanh số gốc của cả đơn. |
| Doanh thu theo sản phẩm | Thành tiền các dòng phù hợp (chế độ sản phẩm) | Mặc định bỏ Chờ duyệt; không tính dòng quà tặng hoặc không hợp lệ; không thống kê khi toàn bộ điều kiện trống | Cấu hình tính theo sản phẩm hay theo đơn; không lấy số tiền đã thu. |
| Số lượng sản phẩm bán được | Tổng số lượng trên dòng đơn | Có thể gồm Chờ duyệt, bỏ dòng quà tặng và dòng không hợp lệ | Đơn đặt 10 món mới xuất 4 vẫn có thể cộng 10, không phải 4. |
| Số tiền chưa thanh toán KPI | Giá trị thực trừ số đã ghi thanh toán trên đơn chưa tất toán | Ngày đơn; đơn hợp lệ và mặc định cả Chờ duyệt | Không dùng báo cáo hạn thu thay cho chỉ tiêu này. |
| Tổng số tiền đã thanh toán / Số tiền đã thanh toán KPI | Khoản thanh toán hợp lệ, cộng theo ngày trả | Số tiền đã thanh toán còn thêm điều kiện về hiệu lực và tập trạng thái mặc định của đơn bán; Tổng số tiền đã thanh toán không mặc định giới hạn hai điều kiện cấp đơn này | Kiểm tra ngày trả, từng khoản và trạng thái đơn trước khi cộng. |
| Doanh thu dựa trên phiếu thu KPI | Phần tiền đơn trên phiếu thu hợp lệ | Ngày phiếu; mặc định phiếu đã thu vào quỹ; mặc định theo người/phòng của đơn liên quan | Phiếu 1 triệu, phần ghi cho đơn 600.000, lấy 600.000, không mặc định ghi thành doanh thu người lập phiếu. |
| Doanh thu/Doanh số khách hàng mua lần đầu | Tập khách có lần mua đầu thuộc kỳ; cộng đơn bán phù hợp theo tiền thực/tiền gốc | Tập khách dựa ngày lần mua đầu; điều kiện của đơn bán và người/phòng; không có giới hạn riêng ngày của đơn tiếp theo ở nhánh đã rà | Có thể cộng đơn sau kỳ mua lần đầu. Không gọi là tổng doanh thu tháng của tất cả khách mới. |

**Lưu ý đối soát Tổng doanh số đơn mua:** phiên bản đã rà yêu cầu nguồn tổng doanh số gốc nhưng nhánh trả giá trị lại lấy tổng tiền thực của đơn mua. Nếu số khác với chỉ tiêu Doanh số, cần kiểm thử trong môi trường được phép trước khi khẳng định kết quả cụ thể.

### Lợi nhuận KPI v3 và kho

Khi Kho đang bật, chỉ tiêu Lợi nhuận yêu cầu đơn có phát sinh xuất kho hợp lệ, ngoài bộ lọc của đơn; nhãn Đã duyệt hoặc phiếu mới lập chưa đủ. Điều kiện này xét phát sinh, không yêu cầu riêng nhãn xuất hết. Sau đó xét cấu hình để tính:

- Bật giá vốn trực tiếp trên dòng đơn: cộng số lượng × (giá bán − giá vốn dòng), trừ tổng chiết khấu của đơn và cộng phí lắp đặt. Ví dụ 2 × (100.000 − 60.000) − 10.000 + 5.000 = **75.000**.
- Không dùng Kho, không bật giá vốn dòng đơn: cộng số lượng × giá bán, trừ tổng chiết khấu, cộng phí lắp đặt; ví dụ cùng số liệu nhưng không trừ giá vốn = **195.000**. Không coi là lợi nhuận kế toán.
- Dùng Kho, không bật giá vốn trực tiếp toàn đơn: phần bán hàng hữu hình được tính trên các dòng có phát sinh kho thường; phần dịch vụ tùy thiết lập giá vốn dịch vụ. Trừ trị giá vốn xuất kho thường ròng (giảm bởi trị giá vốn nhập trả nếu có phát sinh xuất thường), trừ chiết khấu, cộng lắp đặt. Ví dụ vốn xuất 600.000, nhập trả 120.000, vốn ròng là **480.000**. Không coi nhập trả là đã hoàn tiền khách.
- Số liệu phụ thuộc dữ liệu kho và cách ghi chiết khấu trên đơn, không mặc nhiên gồm mọi khoản phí, thuế, hoàn tiền và chi phí kinh doanh khác. Kết quả tạm có thể thay đổi khi tính lại; số đã chốt cần đối soát riêng.

## 2. Ma trận nguồn sự kiện Automation và AutoFly

| Nguồn/thao tác | Cách hiểu về sự kiện |
|---|---|
| Tạo, sửa, duyệt, hủy đơn bán thường | Các sự kiện riêng, khi thao tác thành công, cho phép hoạt động tự động hóa và quy trình đáp ứng điều kiện. |
| Tạo đơn POS bán lẻ, sao chép ra đơn POS bán lẻ | Luồng tạo đã rà tắt tự động hóa cho lần tạo. Không suy quy tắc này áp dụng cho mọi tích hợp. |
| Nhập Excel đơn bán | Mặc định tùy chọn tự động hóa tắt; cùng tùy chọn xét tạo/cập nhật đơn và khoản tự thanh toán do lần nhập tạo. |
| Nhập Excel đơn mua | Tạo/sửa theo tùy chọn tự động hóa; chưa đủ điều kiện kết luận khoản tự thanh toán cũng bị chặn khi tắt, vì nhánh xử lý không sao chép tùy chọn giống đơn bán. |
| Tạo khoản thanh toán đơn | Sự kiện khác tạo đơn, duyệt đơn; không mặc định đợi tất toán. Kiểm tra điều kiện số tiền đã thanh toán và quy trình. |
| Tắt quy trình đang hoạt động | Lượt xử lý cũ bị đánh dấu không còn hiệu lực; bật lại không phục hồi bước Chờ cũ. Không tự hoàn tác dữ liệu đã ghi hay nội dung đã gửi. |
| AutoFly nhận phản hồi lặp sau khi tác vụ đã xử lý | Luồng bỏ qua; kiểm thử giả lập trạng thái đã xác nhận. Không suy bảo đảm tuyệt đối khi nhiều phản hồi tới đồng thời. |
| AutoFly trả kết quả khi quy trình tắt hoặc lượt nguồn không còn hiệu lực | Kiểm tra lại điều kiện trước khi tạo các bước sau; không tạo bước không đủ điều kiện. |
| AutoFly yêu cầu duyệt | Kết quả đề xuất chưa phải dữ liệu CRM đã cập nhật. Có điểm chưa nhất quán về tiếp tục luồng: xử lý phản hồi yêu cầu đi tiếp nhưng khâu kiểm tra lưu bước sau không nhận trạng thái Chờ duyệt. Chưa kết luận bước sau chạy ngay hay tự chạy sau duyệt. |
| Duyệt Action nhưng gặp lỗi | Lỗi nghiệp vụ đã biết có thể ghi lượt tiêu hao; lỗi kỹ thuật trong nhánh duyệt có hoàn lượt đã dành và ghi 0. Xem lý do lỗi. |

Khi có lỗi: mở nhật ký Automation đúng phiên bản, tab Thực thi AutoFly nếu có, đối chiếu lần chạy theo thời gian và đối tượng. Sau đó kiểm tra dữ liệu CRM/chứng từ đã thay đổi hay chưa. Không chạy lại toàn bộ một đợt nhập hoặc tạo lại đơn nếu chỉ thiếu một hành động phụ.

## 3. Tỷ lệ chuyển đổi: công thức theo dữ liệu nguồn

- **Tổng tương tác:** Email hợp lệ đã gửi và đã đọc + SMS gửi thành công + cuộc gọi đi đã nghe máy gắn khách + công việc hợp lệ khác Hủy trong thời gian xử lý + trao đổi người dùng trên khách. ZNS thành công có số riêng, nhưng phiên bản đã rà không cộng ZNS vào tổng. Với 2 email, 3 SMS, 4 ZNS, 5 cuộc gọi, 6 việc, 7 trao đổi, tổng hiện được tính là 23, không phải 27. Đây là chênh lệch công thức cần xác minh kỳ vọng.
- **Số đơn hàng / số khách mua:** tổng đơn bán hợp lệ đúng phạm vi chia số khách gắn đơn khác nhau; 5 đơn, 2 khách = 2,5 đơn/khách. Khách mua một lần/nhiều lần xét số đơn thuộc kỳ, không xét toàn bộ lịch sử mua.
- **Đơn đã thanh toán:** số đã trả từ giá trị thực trở lên; độc lập trạng thái Hoàn thành.
- **Hợp đồng:** theo ngày ghi trên hợp đồng, không hủy, lọc nhân viên theo người lập; nhóm gia hạn lọc loại Gia hạn. Số phiếu kho nhận cả phiếu hợp lệ chưa hủy, chưa nhất thiết hoàn tất; khi không bật Kho không có dữ liệu của chỉ số đó.
- **Nguồn khách:** phần doanh thu chỉ hiện các nhóm có giá trị dương, sắp giảm dần. Không hiện nguồn không chứng minh không có khách.
- **Chế độ nhân viên/phòng:** doanh thu theo phần được chia, nhưng đã thanh toán và còn lại cộng tiền của các đơn đủ điều kiện, không tự nhân tỷ lệ chia. Một đơn 1 triệu, đã trả 800.000, chia 300.000 cho nhân viên có thể dẫn tới tỷ lệ thanh toán 266,67% ở màn giới hạn nhân viên. Kiểm tra mẫu số trước khi kết luận sai công nợ. Nếu không giới hạn nhân viên/phòng, tổng doanh thu lấy giá trị thực của đơn.

## 4. Truy vết trước và sau

| Bước nguồn | Tác động trực tiếp có thể có | Đối soát ngược |
|---|---|---|
| Nhập đơn / POS / tạo đơn thường | Số đơn, dữ liệu đơn, các sự kiện tạo đơn khác nhau | Có đơn nhưng không có Automation: xét loại đơn, công tắc và nhật ký. |
| Duyệt đơn | Đơn đổi tập trạng thái, đủ điều kiện một số chỉ tiêu doanh thu | KPI số đơn tăng nhưng doanh thu chưa tăng: xét ngày và trạng thái, không chỉ tiền. |
| Xuất kho hợp lệ | Có thể đưa đơn vào chỉ tiêu Lợi nhuận khi Kho bật; giá xuất, nhập trả ảnh hưởng giá vốn | Kiểm tra phiếu thực sự hoàn tất và phát sinh kho còn hiệu lực. |
| Ghi khoản trả / thu qua phiếu | Tiền đơn, nguồn chỉ tiêu thanh toán, phiếu thu và báo cáo riêng | Đơn tháng 6 trả tháng 7: phân biệt ngày đơn, ngày trả và ngày phiếu. |
| Nhận phản hồi AutoFly / phê duyệt | Kết quả đề xuất và xử lý hành động; xét điều kiện luồng tiếp | Hành động trước có thể đã ghi CRM nhưng bước sau không chạy; kiểm tra trạng thái, nhật ký và điều kiện còn hoạt động. |
| KPI / Tỷ lệ chuyển đổi | Áp công thức, ngày, nhóm trạng thái và vai trò khác nhau | So theo cùng nhân viên, phòng, ngày, đối tượng, tiền gốc/thực/chia/đã trả. |

Không suy sự kiện được kích hoạt nghĩa là mọi bước sau hoàn tất; không suy số đã chốt hoặc báo cáo tạm là dữ liệu bất biến của chứng từ. Không có kết luận bảo đảm xử lý đúng một lần toàn hệ thống; chưa kiểm thử concurrency hay môi trường CRM thực tế.
