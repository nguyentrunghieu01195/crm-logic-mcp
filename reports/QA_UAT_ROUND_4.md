# QA và UAT từ quy trình nghiệp vụ · Vòng 4

Ngày 27/12/2026. Hai bản được chạy qua MCP với cùng đầu vào, nguồn tham chiếu và tiêu chí chấm. Đơn vị đo là một yêu cầu tạo kịch bản. Một tình huống nghiệp vụ có hai yêu cầu, một cho QA và một cho người nghiệm thu. Chưa chạy kịch bản trên CRM thật.

**Kết luận.** Đã xử lý 24 trong 24 yêu cầu trượt ở vòng 3. Bộ này hiện là hồi quy. Trên tài liệu CRM chưa dùng, chỉ 2/18 đạt đủ tiêu chí. Kết quả này chưa đủ để dùng các kịch bản mới mà không có người rà soát.

| Nhóm | Trước | Sau | QA đạt | UAT đạt | Một phần | Trượt |
|---|---:|---:|---:|---:|---:|---:|
| Hồi quy 12 quy trình vòng 3 | 0/24 | 24/24 | 12/12 | 12/12 | 0 | 0 |
| Độc lập trên 9 tài liệu CRM | 0/18 | 2/18 | 1/9 | 1/9 | 0 | 16 |
| Giả lập quy trình mới trên 52 phân hệ | 0/104 | 50/104 | 25/52 | 25/52 | 4 | 50 |
| Hồi quy quy tắc trên 52 phân hệ | 496/520 | 498/520 | 249/260 | 249/260 | 6 | 16 |
| Cách hỏi vòng 3 | 96/104 | 96/104 | 48/52 | 48/52 | 0 | 8 |
| Cách hỏi vòng 2 | 100/104 | 100/104 | 50/52 | 50/52 | 0 | 4 |
| Quy trình vòng 2 | 8/24 | 8/24 | 4/12 | 4/12 | 6 | 10 |
| 18 câu vòng 1 | 18/18 | 18/18 | 9/9 | 9/9 | 0 | 0 |
| Cách hỏi vòng 1 | 98/104 | 98/104 | 49/52 | 49/52 | 2 | 4 |
| Quy trình vòng 1 | 6/20 | 6/20 | 3/10 | 3/10 | 2 | 12 |

## Chẩn đoán trên dữ liệu mới

| Bộ mới | Đúng tài liệu đầu tiên | Khác hoặc thiếu nguồn | Đúng nguồn nhưng chưa có ca | Đã sinh ca nhưng chưa đạt | Đạt |
|---|---:|---:|---:|---:|---:|
| Tài liệu CRM | 10/18 | 8 | 8 | 0 | 2 |
| Giả lập | 82/104 | 22 | 28 | 4 | 50 |

Các câu độc lập được viết sau khi cố định mã xử lý. Chín tài liệu còn lại trong kho hỏi đáp đáp ứng điều kiện chưa xuất hiện trong các bộ đối chiếu, kể cả theo nội dung trả lời đã chuẩn hóa. Mỗi câu được kiểm tra trùng nguyên văn và mức trùng từ với các câu cũ, ngưỡng loại Jaccard là 0,60. Mức trùng cao nhất là 0,471 trên tài liệu thật và 0,348 trên tài liệu giả lập. Người phát triển cũng biên soạn bộ câu hỏi. Kết quả được chấm tự động theo tài liệu, chưa có đánh giá của người dùng cuối.

Bộ giả lập gồm 52 quy trình do người kiểm thử đặt ra, mỗi phân hệ một quy trình. Chỉ nạp các tài liệu này vào bản sao tạm thời của kho. Dùng hai cách đặt câu hỏi theo vai trò và năm cách trình bày quy tắc. Có 100/104 yêu cầu lặp lại tên thao tác trong tài liệu sau chuẩn hóa. Các kết quả giả lập không xác nhận nghiệp vụ Getfly thực tế. Không gộp hai nhóm thành một tỷ lệ.

### Ảnh hưởng của cách viết tài liệu giả lập

Khi tài liệu mô tả thao tác và kết quả ở hai câu riêng, hệ thống tìm đúng nguồn ở 14/20 yêu cầu nhưng chỉ 0/20 đạt. Mỗi cách viết dùng các quy trình khác nhau nên chưa thể quy toàn bộ chênh lệch cho cấu trúc câu.

| Cách viết | Đúng nguồn | Đã sinh ca | Đạt |
|---|---:|---:|---:|
| Sau khi | 20/22 | 16/22 | 14/22 |
| Điều kiện cuối câu | 14/22 | 12/22 | 10/22 |
| Khi | 14/20 | 12/20 | 12/20 |
| Ngay khi | 20/20 | 14/20 | 14/20 |
| Hai câu tách riêng | 14/20 | 0/20 | 0/20 |

## Đối chiếu 12 quy trình đã sửa

Bản cũ tìm đúng tài liệu đầu tiên ở 20/24 yêu cầu nhưng không tạo được ca. Bản mới phân biệt điều kiện, thao tác, dữ liệu thử và kết quả có thể quan sát. Kết quả được lấy từ cùng một nguồn. Các nhánh mâu thuẫn và ngoại lệ chưa xác minh cần được làm rõ.

| Nguồn | Tình huống | Đạt | Kết quả của ca QA |
|---|---|---:|---|
| vi-7321 | Ở thư viện mẫu Automation tôi đã gõ từ khóa và đang xem riêng một danh mục. Tôi chuyển sang Tất cả nhưng không xóa nội dung đã gõ | 2/2 | Đổi danh mục cũng tải lại kết quả theo từ khóa hiện tại. |
| vi-6649 | Chị An phụ trách khách, anh Quân là người liên quan. Tôi dùng cập nhật hàng loạt gỡ Quân và muốn kiểm tra danh sách nhận thông báo nội bộ của lần gỡ này | 2/2 | Ở luồng cập nhật hàng loạt đã rà, thông báo gỡ được tạo cho người phụ trách khách nếu có, không đưa chính người bị gỡ vào danh sách nhận của nhánh đó. |
| vi-2087 | Thủ quỹ nhận một yêu cầu chi phí mới ở bước chờ duyệt và bấm Xuất quỹ ngay. Cần kiểm tra điều kiện trạng thái ở bước này | 2/2 | Với bước này, điều kiện là phiếu đang chờ nhập hoặc xuất quỹ. Phiếu chờ duyệt chưa tới bước đó. |
| vi-7658 | Từ màn cấu hình ngành nghề tôi tải file mẫu nhập danh mục về máy. Tôi muốn kiểm tra hàng tiêu đề trước khi giao file cho nhân viên điền | 2/2 | Mẫu tạo sẵn hai cột tên ngành và mã ngành. |
| vi-7628 | Đơn đã liên kết đúng hóa đơn cũ trên WinInvoice. Kế toán chạy thay thế và cần kiểm tra thông tin tham chiếu đi cùng chứng từ mới | 2/2 | WinInvoice truyền tham chiếu cùng các dữ liệu mã, ký hiệu và loại hóa đơn cũ. |
| vi-1708 | Trên đường Dòng tiền thu chi, đầu kỳ còn chênh lệch mười triệu. Tháng này chỉ thu ba triệu và chi hai triệu. Kế toán cần đối chiếu điểm cuối tháng | 2/2 | Mỗi điểm bằng số mang sang cộng thu kỳ đó trừ chi kỳ đó. 10 + 3 − 2 = 11 triệu. |
| vi-230 | Hồ sơ hợp đồng VNPT có đầy đủ tên, số điện thoại và email của người ký nhưng bản in chỉ đặt một vị trí ký. Tôi bấm tạo | 2/2 | Màn hình kiểm tra có ít nhất hai vị trí ký, đồng thời từng người ký có tên, số điện thoại và thư điện tử trước khi tạo. Không đạt riêng điều kiện số lượng tối thiểu. |
| vi-4730 | Quản trị viên chưa đặt yêu cầu quản lý phê duyệt Autofly, bước mới cũng chưa từng có cấu hình duyệt. Cần xác định chế độ được chọn khi chạy | 2/2 | Chọn chế độ tự động nếu không còn cấu hình duyệt từ trước của bước; hệ thống tiếp tục kiểm tra điều kiện, lượt dùng và quyền trên dữ liệu. |
| vi-1475 | Một ticket đang xử lý còn hiệu lực vừa tạo trong tháng. Khi xem KPI Tổng số ticket của tháng tôi để trống phần lọc trạng thái | 2/2 | Chỉ tiêu Tổng số ticket xét ticket còn hiệu lực theo ngày tạo trong kỳ. Nếu không thêm bộ lọc trạng thái, nó không tự giới hạn ở ticket đã đóng. |
| vi-6736 | Tôi nhận một công việc được lập tuần trước, trạng thái Mới và ngày bắt đầu là hôm nay. Muốn kiểm tra xem nó có thuộc diện xét nhắc theo ngày hay không | 2/2 | Nhánh nhắc theo ngày xét công việc còn hiệu lực có mốc bắt đầu nằm trong hôm nay và ở Mới hoặc Đang thực hiện. A01 thuộc diện xét theo các tiêu chí nêu trên. |
| vi-5703 | Tôi đã nhập ba thông tin bắt buộc cho KiotViet Salon và bấm Kết nối. Cần xác định dấu hiệu trên màn hình để nghiệm thu kết nối lần đầu | 2/2 | chỉ xác nhận thành công khi trạng thái trên màn hình được tải lại là đã kết nối. |
| vi-1910 | Trong Trung tâm thông báo tôi kéo một tab xuống cuối rồi ẩn đi. Muốn đối chiếu thiết lập nhận tin trước và sau thao tác bố trí tab | 2/2 | Cấu hình tab lưu bố cục cho người dùng; cấu hình nhận thông báo lưu theo loại hành động và kênh riêng. |

## Chín tình huống độc lập từ kho CRM

| Tình huống | Nguồn | QA | UAT |
|---|---|---|---|
| Tôi giao chỉ tiêu KPI cho hai người cùng mục tiêu nhưng trọng số khác nhau. Khi rà kết quả tổng hợp cần đối chiếu ý nghĩa của cột trọng số | vi-085 | Khác nguồn, chọn kpi-1 | Khác nguồn, chọn kpi-1 |
| Nhóm khách hàng có tên đã nhập là Hội viên tháng tư. Tôi mở phần chi tiết nhóm để kiểm tra tên đã khai báo | vi-4311 | Khác nguồn, chọn vi-6722 | Khác nguồn, chọn vi-6722 |
| Nhân viên thêm sản phẩm và thử nhập chiết khấu phần trăm bằng âm hai. Tôi chỉ kiểm tra ràng buộc giá trị của mục này | vi-4871 | Khác nguồn, chọn vi-9467 | Khác nguồn, chọn vi-9467 |
| Kế toán tạo mới cấu hình ghép dòng Ecount, mở danh sách nguồn để tìm đơn giá chưa thuế sau giảm. Chưa từng lưu bảng ghép cũ | vi-5134 | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Nhóm tiếp thị có quyền và đã bật tính năng. Tôi muốn chèn Autofly vào một quy trình Marketing Automation rồi rà phần thiết kế trước khi vận hành | vi-5648 | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Tháng này chưa khai báo công chuẩn nên tổng công chuẩn của tháng bằng 0. Tôi chạy tự tính phụ cấp ăn trưa và muốn rà bước tính tỷ lệ | vi-6357 | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| KiotViet vừa tiếp nhận hóa đơn trước khi tôi tắt nhận thông báo. Tôi muốn kiểm tra riêng trạng thái cấu hình sau khi tắt và đối soát chứng từ đã tiếp nhận | vi-8373 | Khác nguồn, chọn kiot.invoice.processed | Khác nguồn, chọn kiot.invoice.processed |
| Một đề nghị chi đang xử lý duyệt. Người lập mở lại phiếu và cố sửa trực tiếp diễn giải mà chưa thu hồi | vi-9384 | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Nhân sự đã chốt hoàn tất dòng bảng lương, sau đó muốn thay thông số mức miễn thuế ăn trưa đã lưu. Cần rà trạng thái thông số chốt | vi-9455 | Đạt | Đạt |

## Thử quy trình giả lập trên từng phân hệ

| Phân hệ | Tình huống giả lập | QA | UAT |
|---|---|---|---|
| Khách hàng & Liên hệ | Nhân viên vừa gộp hai hồ sơ hội viên của cùng khách. Tôi muốn rà lịch sử liên hệ trên hồ sơ chính | Đạt | Đạt |
| Bảo mật thông tin khách hàng và dữ liệu nhạy cảm | Quyền xem dữ liệu riêng tư vừa hết hạn, tôi mở lại bảng tiếp nhận để xem cách hiển thị số điện thoại | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Chăm sóc khách hàng, hỗ trợ và bảo hành | Kỹ thuật viên đóng phiếu bảo hành lưu động tại nhà khách, muốn kiểm tra nơi nhận biên bản bàn giao | Khác nguồn, chọn 12-cham-soc-khach-hang-bao-hanh-cong-khach-hang-1 | Khác nguồn, chọn 12-cham-soc-khach-hang-bao-hanh-cong-khach-hang-1 |
| Tổng đài điện thoại | Tổng đài viên kết thúc cuộc gọi tư vấn đầu tiên và tìm bản ghi âm trong phiên chăm sóc | Đạt | Đạt |
| Cài đặt CRM | Tôi đổi nhóm phân loại địa bàn cho chi nhánh và mở lại bộ lọc khách hàng | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Tiếp thị qua thư điện tử | Người phụ trách vừa hủy lịch gửi thư tri ân. Cần rà hàng đợi thư chờ gửi | Thiếu tiêu chí complete | Thiếu tiêu chí complete |
| Kho hàng & Xuất nhập tồn | Cửa hàng xác nhận chuyển kho nội vùng. Thủ kho cần đối chiếu số lượng chờ nhận ở kho đích | Đạt | Đạt |
| Chiến dịch, cơ hội, tự động hóa và trang đích | Tôi kết thúc chiến dịch dùng thử và cần tìm nhóm nhận các cơ hội chưa chốt | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Đơn hàng, Báo giá & Hợp đồng | Trưởng phòng duyệt báo giá đại lý, sau đó nhân viên muốn kiểm tra phiên bản báo giá còn sửa được không | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Sản phẩm & Chính sách giá/quà/điểm | Bộ phận bán hàng gỡ sản phẩm tặng kèm rồi đối chiếu đơn giá quà tặng | Khác nguồn, chọn huong-dan-chinh-sach-gia-qua-diem-3 | Khác nguồn, chọn huong-dan-chinh-sach-gia-qua-diem-3 |
| Tiếp thị qua tin nhắn | Đợt gửi tin đang chạy thì tôi bấm tạm dừng. Cần rà các tin chưa gửi trong hàng chờ | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | Điều phối viên chuyển cuộc trò chuyện nội bộ sang nhóm trực tối. Tôi kiểm tra lại nhãn ưu tiên | Khác nguồn, chọn vi-2988 | Khác nguồn, chọn vi-2988 |
| Zalo ZNS | Tôi thu hồi mẫu thông báo ZNS và kiểm tra danh sách gửi nhanh của phòng kinh doanh | Đạt | Đạt |
| Khảo sát / Bình chọn nội bộ | Vừa đóng khảo sát bữa trưa, tôi cần kiểm tra ban tổ chức có nhận được kết quả bình chọn không | Đạt | Đạt |
| Cài đặt chung & Tích hợp | Người quản trị đổi múi giờ chi nhánh rồi rà lại lịch nhắc theo giờ địa phương | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Google Sheets | Từ Google Sheets tôi ngắt liên kết bảng đăng ký nhưng giữ tệp gốc. Tôi cần đối chiếu lịch đồng bộ | Đạt | Đạt |
| KiotViet | Quản trị viên ghép mã cửa hàng KiotViet rồi vào xem kho mặc định của cửa hàng | Đạt | Đạt |
| KiotViet Salon | Thu ngân xác nhận lịch hẹn KiotViet Salon rồi tìm thẻ dịch vụ trong hồ sơ | Đạt | Đạt |
| Phòng ban & Sơ đồ tổ chức | Giám đốc cho sáp nhập hai tổ bán hàng, cần kiểm tra danh sách nhân viên ở phòng tiếp nhận | Đạt | Đạt |
| Thảo luận & Bình luận | Điều phối viên ghim bình luận điều phối. Tôi mở lại cuộc thảo luận để xác nhận vị trí bình luận | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Phân quyền & Xác thực tài khoản | Nhân sự khóa tài khoản thử việc trong giờ làm. Cần rà các phiên đăng nhập còn mở | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Người dùng / Nhân viên | Tôi kích hoạt hồ sơ cộng tác viên đã hoàn thành đào tạo và muốn kiểm tra mã nhân viên | Chưa chọn được nguồn | Chưa chọn được nguồn |
| Hạch toán & Báo cáo tài chính | Kế toán vừa chốt sổ chi nhánh và cần đối chiếu kỳ của bút toán điều chỉnh | Đạt | Đạt |
| Ngân sách | Trưởng khối thu hồi hạn mức dự phòng. Kiểm tra ngân sách chung và phần chưa dùng | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Yêu cầu chi phí | Quản lý trả lại đề nghị mua sắm do thiếu báo giá. Tôi muốn kiểm tra bước xử lý của phiếu | Khác nguồn, chọn vi-2370 | Khác nguồn, chọn vi-2370 |
| Quản lý Quỹ tiền | Thủ quỹ đóng quỹ tạm thời rồi vào màn cấp tiền để đối chiếu danh sách quỹ | Khác nguồn, chọn huong-dan-loc-phieu-quy-va-trang-chu-tai-chinh-3 | Khác nguồn, chọn huong-dan-loc-phieu-quy-va-trang-chu-tai-chinh-3 |
| Trao đổi trên Quỹ | Tôi đánh dấu trao đổi cần phản hồi trong quỹ chi nhánh, muốn kiểm tra người nhận thông báo | Khác nguồn, chọn thong-bao-trao-doi-nhat-ky-va-gioi-han-goi-2 | Khác nguồn, chọn thong-bao-trao-doi-nhat-ky-va-gioi-han-goi-2 |
| Phiếu thu, Phiếu chi & Chuyển quỹ | Kế toán xác nhận phiếu chuyển tiền và mở phiếu nhận để kiểm tra mã đối soát | Đạt | Đạt |
| Công nợ phải thu / phải trả | Khi kế toán điều chỉnh kỳ hạn nợ của đại lý, bộ phận thu hồi muốn kiểm tra ngày nhắc nợ | Đạt | Đạt |
| Hồ sơ nhân sự | Tôi hoàn tất hồ sơ tuyển dụng của ứng viên trúng tuyển, cần tìm tài liệu trong hồ sơ nhân viên | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Hợp đồng lao động | Nhân sự gia hạn hợp đồng thử việc và kiểm tra mốc đánh giá theo ngày kết thúc | Đạt | Đạt |
| Sự cố nhân sự | Tôi mở lại sự cố an toàn đã đóng và kiểm tra trạng thái điều tra trên biên bản | Thiếu tiêu chí complete | Thiếu tiêu chí complete |
| Bảo hiểm nhân sự | Chuyên viên xác nhận tăng bảo hiểm rồi mở hồ sơ để xem tháng bắt đầu | Khác nguồn, chọn vi-6366 | Khác nguồn, chọn vi-6366 |
| Đơn từ & Phê duyệt nhân sự | Quản lý từ chối đơn nghỉ bù, nhân viên cần đối chiếu số giờ giữ chỗ | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Bảng lương & Tính lương | Kế toán tính lại lương ca đêm sau khi sửa bảng công. Tôi cần so phụ cấp | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Tạm ứng lương | Thủ quỹ giải ngân tạm ứng lương và tôi cần kiểm tra kỳ ghi nhận khoản khấu trừ | Đạt | Đạt |
| Nhật ký truy cập dữ liệu nhạy cảm HRM | Trưởng bộ phận mở chi tiết mức lương. Tôi đối chiếu thời điểm truy cập với nhật ký | Đạt | Đạt |
| Cài đặt nhân sự | Người phụ trách đặt lại lịch nghỉ chuẩn và so sánh các ngày nghỉ riêng đã nhập | Khác nguồn, chọn huong-dan-phep-nam-va-lich-nghi-le-5 | Khác nguồn, chọn huong-dan-phep-nam-va-lich-nghi-le-5 |
| Thuế thu nhập cá nhân | Cán bộ thuế duyệt hồ sơ giảm trừ. Cần kiểm tra danh sách người phụ thuộc khi tính thuế | Đạt | Đạt |
| Phúc lợi & Khen thưởng | Nhân sự công bố quyết định khen thưởng và muốn kiểm tra điểm thưởng trên ví phúc lợi | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Chấm công | Tổ trưởng xác nhận đổi ca trực. Nhân viên đối chiếu giờ vào ca với lịch mới | Đạt | Đạt |
| Cài đặt tiêu chí KPI | Tôi đổi đơn vị đo chỉ tiêu của đội bán hàng rồi kiểm tra lại giá trị mục tiêu cũ | Khác nguồn, chọn huong-dan-kpi-va-chi-tieu-hieu-suat-2 | Khác nguồn, chọn huong-dan-kpi-va-chi-tieu-hieu-suat-2 |
| Nhóm chỉ tiêu KPI | Trưởng nhóm chuyển chỉ tiêu sang nhóm khác và muốn kiểm tra trọng số nhóm | Đạt | Đạt |
| nhóm chỉ tiêu danh mục | Tôi ngừng dùng danh mục chỉ tiêu theo quý rồi kiểm tra danh mục trên biểu mẫu giao mới | Đạt | Đạt |
| Phiếu giao KPI | Tôi gửi phiếu giao chỉ tiêu tháng tới, kiểm tra thông báo ở tài khoản người nhận chỉ tiêu | Đúng nguồn, thiếu ca | Đúng nguồn, thiếu ca |
| Tính toán chỉ số KPI | Trưởng phòng làm mới số liệu thực hiện và kiểm tra tỷ lệ đạt theo số liệu mới | Đạt | Đạt |
| Cấu hình KPI | Tôi đổi chu kỳ đánh giá và vào xem ngày khóa điểm tiếp theo | Đạt | Đạt |
| Cài đặt KPI | Quản trị viên tắt nhắc hạn giao KPI toàn phòng. Cần kiểm tra lịch nhắc cá nhân | Đạt | Đạt |
| Lịch đi tuyến & Check-in điểm bán | Nhân viên hoàn tất điểm ghé thăm rồi đối chiếu thời gian rời điểm trên lịch đi tuyến | Đạt | Đạt |
| Quyền truy cập & thao tác theo phân hệ | Tôi thu hồi nhóm quyền bán hàng của nhân viên và muốn đối chiếu quyền cấp riêng | Khác nguồn, chọn bao-mat-thong-tin-va-cau-hinh-7 | Khác nguồn, chọn bao-mat-thong-tin-va-cau-hinh-7 |
| Quản lý Dự án | Tôi lưu trữ dự án nội bộ đã bàn giao rồi mở bảng tiến độ để thử cập nhật | Đạt | Đạt |
| Quản lý Công việc | Ca sáng bàn giao công việc trực ca và kiểm tra ai phụ trách nhiệm vụ kế tiếp | Đạt | Đạt |

## Xác minh và giới hạn

- Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat`. Đối chiếu 1.040 yêu cầu với kết quả đã lưu. Việc kiểm tra hồi quy thành công chỉ xác nhận không mất tiêu chí đã đạt.
- Để được tính đạt, câu trả lời cần đúng vai trò, đúng số ca, đúng nguồn tham chiếu, có dữ liệu, bước thao tác và kết quả khớp. QA ghi rõ dữ liệu giả lập và chưa chạy. UAT cần điều kiện không đạt và nội dung bàn giao. Nguồn khác có nội dung tương đương vẫn bị tính trượt.
- Sau khi công bố, cả hai bộ mới chỉ dùng làm hồi quy. Đã sử dụng hết chín tài liệu đủ điều kiện còn lại trong kho hỏi đáp của lần đo này. Muốn đánh giá độc lập theo tiêu chuẩn trên cần có thêm tài liệu đã xác minh hoặc quy trình do người nghiệm thu cung cấp.
- Bản giao diện và máy chủ đang khác phiên bản đã ghi trong kho tri thức. Chưa xác nhận tính đồng bộ với mã CRM hiện tại.

[Dữ liệu từng yêu cầu trước và sau](qa-uat-round-four.json.gz) · [Vòng 3](QA_UAT_ROUND_3.md)

Bản trước `143ad07b12cb318c51e96e0f75b7a81623a2077c75df4406ca0c9b28fbafd9e9`. Bản sau `e51973d2bdffb757a392b606aada6f90ffadfea379fcaf9fc97e1c6d677c588c`.
