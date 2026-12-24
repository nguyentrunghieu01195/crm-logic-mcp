# Hướng dẫn kết nối và đối soát KiotViet Salon

KiotViet Salon là kết nối riêng với KiotViet bán lẻ, lấy khách hàng và đơn từ hệ thống Salon. Các quy tắc dưới đây được đọc và đối chiếu từ phiên bản Getfly CRM v6 đã rà. Ví dụ số học được kiểm chứng độc lập trong môi trường giả lập, không phải kết quả đồng bộ hóa đơn thật.

## Thiết lập và vòng đời

1. Người có quyền quản trị vào **Cài đặt → Tích hợp → Tích hợp phần mềm khác → KiotViet Salon**.
2. Chuẩn bị thông tin do nhà cung cấp cấp. Điền ba trường bắt buộc **Tên cửa hàng**, **Mã bảo mật**, **ClientId**, không chia sẻ thông tin kết nối trong chat.
3. Nhấn **Kết nối**; trạng thái được lưu sau khi kiểm tra kết nối hợp lệ. Trạng thái đã kết nối không chứng minh hóa đơn đã được nhận hay tạo đơn.
4. Khi đã kết nối, các trường cấu hình bị khóa. Muốn thay cửa hàng, lên kế hoạch đối soát rồi ngắt và kết nối lại. Ngắt không xóa dữ liệu đã tạo; không dùng nó như bằng chứng toàn bộ yêu cầu nền đã dừng. Nếu đơn vẫn xuất hiện sau ngắt, chuyển hỗ trợ kiểm tra.

## Ma trận lấy dữ liệu và xử lý ngoại lệ

| Tình huống | Hành vi đã xác minh trong phạm vi luồng Salon | Đối soát |
|---|---|---|
| Lấy hóa đơn | Lịch mặc định 23:59 theo ngày hệ thống hiện tại; lấy cùng một ngày mua ở đầu/cuối khoảng thời gian; nguồn có điều kiện trạng thái hóa đơn | Kiểm tra ngày mua, ngày tạo và mã |
| Phân trang | Lấy 50 hóa đơn mỗi trang, tiếp tục theo tổng nguồn; gom dữ liệu và đảo thứ tự danh sách trước khi ghi nhận | Không nhầm giới hạn trang với tổng mỗi ngày |
| Lỗi trang sau | Có thể giữ dữ liệu các trang đã lấy, dừng khi trang sau rỗng; chưa xác minh cơ chế lấy bù từ trang lỗi | Kiểm tra mã thiếu, không dùng tổng yêu cầu |
| Xử lý | Lịch riêng ba phút; mỗi lượt tối đa 50 yêu cầu chưa qua xử lý | Đây không phải SLA |
| Trạng thái | Nếu có danh sách trạng thái áp dụng, kiểm tra trước tìm mã; trạng thái nguồn thiếu được xét như 0 | Bộ chọn trạng thái không hiển thị tại màn Salon đã rà; cần hỗ trợ xác minh thiết lập |
| Yêu cầu đã bị loại | Các kết quả trả bình thường như trùng mã hoặc bị loại được đánh dấu đã xử lý; lượt thường không quét lại | Không mặc định tự phục hồi khi đổi bộ lọc |
| Mã đơn đã tồn tại | Bỏ qua trước lập khách và dòng hàng; không ghi đè đơn | Kiểm tra chi tiết, trạng thái, phiếu thu nếu có |
| Nhãn xử lý | Nhãn thành công không đủ chứng minh số đơn tạo thực; phát hiện nguy cơ ghi nhãn sai từ phân tích và kiểm thử phép so sánh cô lập | Luôn kiểm theo mã đơn lưu, đề nghị hỗ trợ xem kết quả chi tiết |
| Hóa đơn cũ/hủy/trả hàng/hoàn tiền | Chưa tìm thấy nhánh cập nhật đơn cũ, hủy hoặc hoàn tiền theo thay đổi hóa đơn; màn không có nút nhập lịch sử | Không áp dụng quy trình Retail hoặc tự gửi lại cả ngày |

## Ma trận khách hàng và sản phẩm

- Nguồn khách và nguồn đơn KiotVietSalon được tìm/tạo khi có yêu cầu cần xử lý.
- Thứ tự tìm khách: **mã khách** trước; nếu chưa khớp thì kiểm email hồ sơ, sau đó điện thoại hồ sơ đã chuẩn hóa. Nếu cả hai dẫn đến hai hồ sơ khác nhau, điện thoại ưu tiên. Không tự gộp hai hồ sơ.
- Trùng mã khách: dùng hồ sơ hiện hữu, không sửa. Trùng email/điện thoại khi mã khác: điền các trường rỗng, không ghi đè các trường đã có, không lập thêm liên hệ trong nhánh đó. Khách thật sự mới có thể nhận tên, điện thoại, địa chỉ, email, ghi chú, mã số thuế, ngày sinh và loại khách từ nhóm Salon; lập liên hệ kèm theo. Tìm/tạo loại khách diễn ra trước kiểm email/điện thoại trong nhánh chưa khớp mã.
- Hóa đơn không có tham chiếu khách hoặc bị giới hạn lập hồ sơ: luồng có thể tiếp tục tạo đơn không gắn khách nếu các điều kiện đơn còn lại đạt.
- Không ánh xạ nhân viên Salon thành người phụ trách đơn; không mặc định chỉ tiêu KPI cá nhân được ghi nhận cho người làm dịch vụ bên Salon.
- Dùng sản phẩm đã có theo mã; mã chưa có tạo từ mã, tên, giá dòng hóa đơn. Không cập nhật giá niêm yết sản phẩm cũ chỉ vì giá dòng nguồn đổi.
- Không thấy ánh xạ riêng loại dịch vụ/gói dịch vụ/biến thể/hệ số quy đổi, thuế phí hoặc điểm nguồn. Phân loại dịch vụ và quy tắc biến thể của Getfly vẫn ảnh hưởng. Ngày đơn lấy ngày tạo hóa đơn (không giữ giờ tạo nguồn).

## Ma trận tiền và công thức

| Trường | Lúc nhận Salon | Lúc tạo Getfly |
|---|---|---|
| Giá và số lượng | Lấy trên dòng hóa đơn, giá trị thiếu chuẩn bị như 0 | Phải có dòng, số lượng dương, giá không âm; cấu hình biến thể vẫn có ảnh hưởng |
| Giảm dòng | Nếu giảm một đơn vị dương: tiền giảm = giảm đơn vị × số lượng; tỷ lệ = giảm đơn vị / giá × 100 | Nếu tỷ lệ dương, tính lại tiền giảm từ tỷ lệ sau làm tròn; chính sách giá khớp không cho sửa có thể thay giá/giảm |
| Giá gốc | Đầu đơn tạm được chuyển = tổng nguồn + khoản giảm cấp hóa đơn | Tổng số lượng × đơn giá đã xử lý |
| Tổng sau giảm | Tổng nguồn tạm đưa vào đầu đơn | Cộng thành tiền các dòng, tính thuế/phí theo dữ liệu đơn, trừ giảm cấp đơn, làm tròn tiền rồi giá trị thực làm tròn số nguyên |
| Thuế/phí/điểm nguồn | Không thấy ánh xạ riêng các trường này | Tính theo quy tắc/dữ liệu của Getfly; điểm tính trên đơn không chứng minh đã cộng điểm thực |
| Thanh toán/phiếu thu | Không ánh xạ thanh toán nguồn | Không tự ghi nhận phương thức, phiếu thu hay số thực thu từ luồng nhập Salon |

Ví dụ giả lập không có chính sách giá thay thế, thuế/phí bằng 0: 2 × 100.000, giảm mỗi đơn vị 10.000 → tiền giảm dòng 20.000, tỷ lệ 10%, thành tiền 180.000; giảm cấp hóa đơn 10.000 → giá thực 170.000. Giá trị gốc là 200.000, không phải 180.000. Nếu một dòng đơn giá dương giảm đúng 100%, thành tiền dòng 0; tỷ lệ lớn hơn 100% dừng tạo đơn. Chiết khấu âm của dòng không được biến thành phụ phí trong bước chuyển. Giá 0 với giảm dương là tình huống không thể tính tỷ lệ, cần hỗ trợ đối soát. Nếu cấu hình tiền 2 chữ số, giá 100,335 → 100,34; với một dòng, không giảm/thuế/phí, tổng giá trị thực cuối làm tròn số nguyên thành 100. Không kỳ vọng mọi tổng nguồn được giữ nguyên sau tính lại.

## Đồ thị phụ thuộc nghiệp vụ

- Nhận hóa đơn → kiểm tra điều kiện trạng thái → tìm mã đơn đã có. Nếu có, dừng nhánh tạo.
- Mã mới → xử lý sản phẩm từng dòng → xử lý nhóm/khách/liên hệ (nếu có tham chiếu khách) → tạo đơn và tính lại giá. Các bước lưu riêng, không có căn cứ hoàn tác toàn bộ khách/sản phẩm nếu tạo đơn không thành công.
- Đơn tạo thành công → lưu chi tiết → ghi nhận thống kê khách (nếu có khách) → có thể kích hoạt AutoFly Đơn hàng mới.
- Trạng thái đầu Chờ duyệt → tự duyệt theo quy trình chung nếu không bật quy trình duyệt đơn; khi quy trình duyệt bật thì không tự duyệt theo mặc định đã rà. Duyệt thành công có thể phát sinh đối soát công nợ khách, AutoFly Duyệt đơn, các tác động khác theo thiết lập CRM. Đơn toàn dịch vụ có thể được ghi Hoàn thành khi kho bật và không có số lượng hàng phải xuất; không đồng nghĩa đã thanh toán.
- Salon không tạo đơn POS Getfly có kho, không áp dụng luồng sinh phiếu xuất ngay khi lập đơn POS. Kiểm chứng chứng từ kho/chức năng tự động riêng trước khi kết luận tồn kho thay đổi.
- Không ánh xạ thanh toán nguồn; không đồng nghĩa tổng giá trị đơn đã được thu, công nợ đã giảm hay quỹ đã tăng. Duyệt đơn có khách kích hoạt tính công nợ theo quy tắc CRM.
- Nếu khách liên kết tồn tại, tạo đơn kích hoạt tính số đơn, tổng giá trị thực đơn bán hợp lệ (bao gồm Chờ duyệt, Đã duyệt, Đang giao, Hoàn thành) và cập nhật hoạt động khách theo ngày xử lý. Tổng này khác tổng thực thu. Số liệu cập nhật nền có thể chưa phản ánh tức thì. Không mặc định mọi chỉ tiêu báo cáo/KPI dùng chung tập dữ liệu.

## Ma trận đối chiếu chiều ngược

| Kết quả bất thường | Nguồn cần kiểm tra trước | Không nên suy diễn |
|---|---|---|
| Chưa thấy đơn | Ngày lấy, trang nguồn, trạng thái, mã trùng, ngày đơn, dòng giá/số lượng/giảm, giới hạn đơn | Gửi lại tất cả hóa đơn |
| Chỉ có sản phẩm/khách nhưng thiếu đơn | Bước tạo đơn sau cùng, mã sản phẩm/khách, lỗi dòng hoặc giới hạn | Toàn bộ dữ liệu hoàn tác |
| Nhầm khách | Mã, email, điện thoại và dữ liệu hồ sơ hiện hữu | Tự gộp hai hồ sơ |
| Sai giá thực | Giá/chính sách giá, tỷ lệ và tiền giảm, làm tròn từng cấp, tổng dòng, thuế/phí nguồn chưa ánh xạ | Đồng nhất giá gốc nguồn và giá trị thực |
| Chưa duyệt | Quy trình duyệt CRM, trạng thái cuối, quyền và điều kiện duyệt | Trạng thái hoàn tất Salon = duyệt CRM |
| Đã duyệt, công nợ còn | Giá thực, thanh toán CRM, sổ công nợ, khách liên kết | Đã trả Salon = đã trả CRM |
| Không có phiếu xuất, phiếu thu | Loại đơn, kho/chứng từ, phương thức thanh toán, AutoFly | Có đơn = có mọi chứng từ |
| KPI nhân viên không tăng | Người phụ trách CRM, ngày dùng trong chỉ tiêu, trạng thái, phạm vi và công thức KPI | Nhân viên Salon được tự ánh xạ |
| Đã tồn tại nhưng thiếu hệ quả | Mã, chi tiết, thanh toán, công nợ, kho, AutoFly | Chạy lại mã sẽ tự bổ sung |
| Hoạt động khách và doanh thu lệch ngày/tiền | Ngày hệ thống xử lý, ngày đơn, tổng giá trị thực, thực thu | Hoạt động gần nhất ghi thời điểm Salon hoặc tổng doanh thu là tiền mặt |

## Giới hạn bằng chứng

Đã đọc độc lập luồng Salon; không dùng Retail để suy ra. Chưa kiểm thử tích hợp đầu cuối, không kết nối nhà cung cấp, không chạm dữ liệu thật. Chưa xác minh khả năng dừng mọi yêu cầu khi ngắt, khôi phục theo trang lỗi, bảo đảm chống trùng đồng thời hoặc xử lý đúng một lần, ánh xạ quy đổi/gói dịch vụ, trả hàng/hoàn tiền nguồn, từng chỉ tiêu KPI, và điều kiện tác động của các thiết lập doanh nghiệp khác. Không đưa ra cam kết về các khả năng đó.
