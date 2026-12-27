# Rà soát tích hợp Getfly CRM v6

Ngày rà soát 26/12/2026. Phạm vi là bản tri thức tiếng Việt 3.0.0, cấu hình web, điểm nhận dữ liệu, xử lý nền và quy tắc nghiệp vụ liên quan có thể đọc tại chỗ. Không gọi nhà cung cấp, không chạy giao dịch thật và không sử dụng dữ liệu khách hàng. Không suy ra trạng thái triển khai từ việc có mã xử lý.

**Kết luận về trả hàng.** Ở KiotViet bán lẻ, Getfly tiếp nhận thay đổi khách hàng và hóa đơn. Khi nhận hóa đơn hủy, Getfly tìm đơn tương ứng và thử hủy nếu đủ điều kiện. Chưa tìm được đường nhận chứng từ trả hàng độc lập để xác nhận tự nhập trả, tự hoàn tiền hoặc tự giảm công nợ, dù trả một phần hay toàn bộ. Salon có luồng nhập khác. Câu hỏi về tự động trả hàng phải giữ `PARTIAL_ANSWER` và nêu phần còn thiếu.

## Phạm vi bằng chứng

- Đã kiểm kê 69 điểm điều khiển tích hợp theo nhóm chức năng, 61 nhóm xử lý ứng dụng (gồm thành phần dùng chung), các màn hình cấu hình, 10 nhóm tác vụ nền tích hợp, các kênh tiếp thị, mạng xã hội, gọi điện và nhắn tin. Đây là số đơn vị kiểm kê, không phải số nhà cung cấp hay số luồng đã thử thành công.
- Đã đối chiếu nhánh xử lý KiotViet bán lẻ và Salon, tạo và hủy đơn, giới hạn lượng nhập trả, phiếu kho chờ duyệt và điều chỉnh công nợ. Bản mã cấp trên có thay đổi sau lần tạo tri thức. Các thành phần tích hợp, đơn hàng, kho và tài chính thực tế được đọc trùng phiên bản được bản tri thức tham chiếu. Màn tích hợp web và tác vụ KiotViet không thay đổi giữa hai lần đối chiếu. Chưa xác nhận bản đang chạy tại từng doanh nghiệp.
- Dùng cùng trình tự cho từng nhóm bên dưới. Xác định đối tác và phiên bản, tìm thao tác có trên giao diện, đối chiếu điểm tiếp nhận và xử lý, tìm bằng chứng công khai, nêu giới hạn và bước đối soát. **Luồng** là có hành vi nghiệp vụ được đối chiếu. **Cấu hình** chỉ xác nhận có chức năng quản lý kết nối hoặc chọn đối tác. **Dấu vết** là tên, giao diện hoặc bộ xử lý tìm được nhưng chưa xác minh toàn bộ đường thực thi. Các mã `vi-…` trỏ tới tài liệu hỏi đáp, không phải mã quy tắc.
- 168 câu hỏi chính trong kho có chứa “KiotViet” hoặc “Kiot Viet”. Chỉ `vi-9537` trong tập này có bản đối chiếu nội dung trong danh sách kiểm chứng câu trả lời hiện hành. Các mã còn lại cung cấp tham chiếu công khai. Mức xác minh của các quy tắc mới dựa trên lần rà soát luồng nêu trên. Không dùng số tài liệu làm số quy tắc đã kiểm chứng.

## KiotViet theo từng nghiệp vụ

| Nghiệp vụ | KiotViet bán lẻ → Getfly | KiotViet Salon → Getfly | Đối soát và tài liệu |
|---|---|---|---|
| Đồng bộ khách | Công tắc riêng. Khi nhập hóa đơn vẫn có thể tìm hoặc tạo khách nếu đủ dữ liệu. | Tìm hoặc tạo khách khi xử lý hóa đơn. | Kiểm tra nguồn và khách gắn trên đơn. vi-657, vi-5008, vi-5708 |
| Sản phẩm | Tìm từng dòng theo mã. Mã mới có thể tạo từ mã, tên và giá. | Dùng mã, tạo khi thiếu. | Chưa xác nhận đồng bộ nguyên danh mục hoặc tồn. vi-5001, vi-5713 |
| Hóa đơn | Nhận thông báo hoặc lấy theo khoảng ngày mua. Kiểm tra trạng thái vận đơn theo gian hàng đối với hóa đơn thường. | Có lịch lấy mặc định 23:59, theo ngày mua và điều kiện trạng thái. | Kích thước trang tương ứng là 100 và 50 hóa đơn. vi-5027, vi-5028, vi-5706, vi-5707, vi-8327 |
| Đơn hàng | Tạo đơn bán từ hóa đơn đạt điều kiện. Mã đối chiếu có thêm chi nhánh nếu có. | Tìm đơn theo mã, dùng nguồn riêng khi tạo mới. | Chưa xác minh nhập độc lập mọi đơn đặt hàng của nhà cung cấp. vi-5014, vi-5015, vi-5708, vi-5709 |
| Hủy hóa đơn | Xét trước lọc vận đơn. Tìm đơn còn hiệu lực, thử hủy theo quy tắc Getfly. Không lập đơn hủy mới khi chưa có đơn khớp. | Không thấy nhánh cập nhật hủy trong luồng nhập đã rà. | Kiểm tra kết quả hủy thực tế. vi-1323, vi-5226, vi-8330 |
| Hủy đơn hàng | Đang giao, Đã hoàn thành, Đã hủy hoặc vướng điều kiện lượng hàng có thể chặn hủy. Không ép hủy khi bị chặn. | Mã đơn đã có được bỏ qua. | Chưa xác minh sự kiện hủy đơn nguồn riêng hoặc đồng bộ chiều ngược. vi-5017, vi-9537, vi-5709 |
| Trả hàng | Chưa thấy nhánh tự tạo phiếu nhập trả từ chứng từ trả hàng. | Chưa thấy xử lý trả hàng trong luồng lấy hóa đơn. | Xác định loại chứng từ trước khi thao tác. vi-5206, vi-8330 |
| Trả một phần | Chưa xác minh tự đồng bộ. Tại Getfly, lượng còn được trả bằng lượng đã xuất trừ lượng đã nhập trả theo dòng hoặc phân loại. | Chưa xác minh ánh xạ lượng trả. | Phiếu chờ duyệt chưa chứng minh tăng tồn hoặc đủ điều kiện hủy. vi-4809, vi-5227 |
| Trả toàn bộ | Chưa xác minh tự đồng bộ. Sau duyệt cuối, dấu đã trả chỉ cho thấy có phát sinh trả. | Chưa xác minh ánh xạ tất cả dòng trả. | Đối soát đủ từng dòng, tiền hoàn và số dư riêng. vi-748, vi-5206, vi-8330 |
| Trùng lặp | Hóa đơn thường đã khớp đơn hiệu lực bị bỏ qua. | Đơn đã khớp mã không được tạo lại. | Chưa có cơ sở bảo đảm xử lý đúng một lần khi đồng thời. vi-5014, vi-5202, vi-5709 |
| Liên kết khách | Dò mã trước, sau đó theo cấu hình. Bước rà cuối xét email rồi điện thoại chuẩn hóa. Thiếu định danh nguồn có thể để trống khách trên đơn. | Mã trước, sau đó email và điện thoại. Có thể tạo đơn không có khách khi thiếu tham chiếu. | Không gộp hai hồ sơ chỉ vì có trường trùng. vi-1322, vi-5010, vi-5710, vi-8338 |
| Cập nhật dữ liệu | Khớp mã khách có thể bổ sung trường trống và nhóm. Không ghi đè sản phẩm đã có. Hóa đơn thường trùng không tự sửa đơn. | Không cập nhật khách đã khớp mã, giá danh mục hay đơn đã có trong nhánh nhập. | Kiểm tra riêng dữ liệu danh mục và dữ liệu trên dòng đơn. vi-5011, vi-5002, vi-5014, vi-5710, vi-8341 |
| Lỗi | Sản phẩm, khách hoặc một số khoản tiền có thể đã ghi dù bước sau lỗi. | Có thể còn dữ liệu đã ghi trước khi tạo đơn thất bại. | Kiểm tra từng đối tượng trước khi gửi lại. vi-8301, vi-8302, vi-5022, vi-8361 |
| Đồng bộ lại | Lượt mới bắt đầu ở đầu khoảng ngày mua. Không mặc định tiếp tục đúng trang lỗi hoặc bù thu thiếu. | Lịch xử lý yêu cầu chờ chưa chứng minh thử lại mọi lỗi. Chưa thấy nút lấy lịch sử trên màn đã rà. | Không nhập lại cả lô để bù một khoản tiền. vi-5207, vi-8375, vi-8329, vi-8376 |
| Trạng thái chứng từ | Đã xử lý có thể là bỏ qua, hủy hoặc không qua lọc. Duyệt đơn theo cấu hình Getfly. | Trạng thái xử lý khác số đơn thực tạo. | Tra đơn, trạng thái duyệt và lịch sử thanh toán. vi-5031, vi-5018, vi-5707 |
| Kho | Nhận đơn không tự xuất kho từ chi nhánh. Khi hủy thành công, phiếu đang chờ có thể bị từ chối. | Chưa thấy ánh xạ kho như đơn POS. | Đối chiếu phiếu đã duyệt riêng. vi-5024, vi-5025, vi-8352 |
| Công nợ và tiền | Đơn duyệt có khách liên kết và khoản thu hợp lệ ảnh hưởng phải thu theo quy tắc CRM. Xử lý nợ khi hủy đơn khác hoàn tiền. | Chưa thấy nhập thanh toán nguồn, công nợ theo đơn và thanh toán tại Getfly. | Chưa xác minh giảm nợ hay hoàn tiền tự động từ chứng từ trả. vi-5211, vi-5220, vi-8353, vi-8355 |

Quy tắc công khai kế thừa `kiot.invoice.returns`. Các quy tắc bổ sung là `kiot.invoice.cancel`, `kiot.salon.invoice.changes`, `kiot.invoice.duplicate`, `kiot.customer.match`, `kiot.invoice.products`, `kiot.invoice.processed` và `kiot.invoice.retry`. Mỗi quy tắc chỉ áp dụng trong phạm vi ghi trên tiêu đề và dùng lại cho các vai trò. Số phiên bản tự đặt không được quy đổi sang bán lẻ hoặc Salon.

## Các tích hợp khác

### Đơn hàng, khách hàng, biểu mẫu và hội thoại

| Đối tác hoặc kênh | Mức | Phạm vi đã đối chiếu và giới hạn | Tài liệu |
|---|---|---|---|
| Haravan | Luồng | Kết nối, đăng ký nhận thay đổi và kéo bằng ngày tạo là các bước riêng. Thành công có thể gồm tạo và cập nhật. | vi-658, vi-659, vi-9443 |
| POS Nhanh và Nhanh.vn v3 | Luồng | Tách cấu hình lọc trạng thái bản cũ với ghép người dùng và nhận cập nhật theo mã của v3. | vi-660, vi-661, vi-1324 |
| Pancake | Luồng | Tách cửa hàng nhận và cửa hàng đẩy. Kiểm mã nguồn trước khi kết luận trùng. | vi-662, vi-9443 |
| Shopee | Luồng | Kiểm từng shop, nhật ký đơn và ghép SKU. Đối chiếu số liệu thống kê với đơn thực tạo. | vi-5627, vi-7819, vi-7823, vi-7826 |
| HTSoft | Luồng | Lấy lại khách và đơn dùng mốc ngày khác nhau. Không mặc định ghi đè mã đã có. | vi-1360, vi-1361 |
| Google Sheets bản cũ và v2 | Luồng | Bản cũ nhận dữ liệu gửi sang, có điều kiện tạo cơ hội. V2 đọc dòng khách hàng. Số dòng xếp chờ không đo số khách mới. | vi-5557, vi-5578, vi-10076 |
| Ladipage | Luồng | Nhận form, đối chiếu khách hoặc liên hệ. Kiểm tra cơ hội và chiến dịch riêng. | vi-1332, vi-5926, vi-5929 |
| TopCV | Luồng | Nhận ứng viên đủ dữ liệu vào nhóm hồ sơ khách. Chưa có căn cứ tự lập hồ sơ nhân sự. | vi-1334 |
| Facebook, Google Ads, TikTok Form, Zalo Ads | Luồng | Phân biệt kết nối tài khoản, chọn form, lượt gửi, các dòng trùng và hồ sơ tạo. Mốc kéo dữ liệu không chứng minh tất cả lượt thành công. | vi-655, vi-1340, vi-1341, vi-5381 |
| Facebook, WhatsApp, Zalo OA, Subiz, Insider | Luồng | Kiểm quyền, kênh đang bật, định danh và ánh xạ từng kênh. Có hội thoại chưa chứng minh có khách mới. | vi-654, vi-1349, vi-5719, vi-5730, vi-9482 |
| CNV Loyalty, Hana AI, Fchat | Dấu vết | Thẻ hướng dẫn không xác nhận chiều truyền, lịch sử nhận hoặc kết nối thực tế. | vi-5918, vi-5919, vi-5921, vi-5924 |
| ChiliShop, GetResponse | Cấu hình | Có thao tác đọc và lưu cài đặt. Chưa xác minh luồng nhận đơn hoặc gửi chiến dịch đầu cuối. | Chưa có tham chiếu riêng được xác minh |

### Giao vận

Mỗi hãng phải đối soát riêng báo cước, mã vận đơn, liên kết với đơn, giao hàng, thu hộ, cập nhật kho và khoản tiền thực ghi. Không áp dụng quy tắc tự thu hoặc tự xuất của một hãng cho hãng khác.

| Đối tác | Mức | Thao tác hoặc giới hạn cần kiểm | Tài liệu |
|---|---|---|---|
| GHN | Luồng | Tính phí, gắn kho và tạo vận đơn riêng. | vi-1366 |
| GHTK | Luồng | Nhận trạng thái theo mã vận đơn. | vi-1367 |
| Viettel Post, Viettel Post V2 | Cấu hình / Luồng V2 | Bản cũ có cấu hình. V2 cần lưu liên kết vận đơn, kiểm khoản thanh toán đã có trước khi tính tự thu. | vi-5230, vi-5231 |
| VNPost và VNPost V2 | Luồng | Cấu hình riêng, V2 tách tài khoản, kho và dịch vụ. | vi-5772 |
| AhaMove, Lalamove | Luồng | Đối chiếu lại dịch vụ theo địa chỉ, thời điểm báo giá và yêu cầu lập vận đơn. | vi-5790, vi-5402 |
| EMS, Nhất Tín, Ship60 | Luồng | Kiểm tra lần lượt kho bán, số kiện và trọng lượng đầu vào theo hãng. | vi-5782, vi-5408, vi-5409 |
| J&T Express, SPX Express | Luồng | Tách kết quả giao khỏi xuất kho. SPX cần kiểm danh sách dòng hàng và trọng lượng. | vi-1506, vi-5405, vi-5801 |
| PCS, Tin Tốc | Dấu vết | Có thành phần giao diện. Chưa xác minh có thể kích hoạt hoặc tạo vận đơn qua hệ thống. | Chưa có tham chiếu riêng được xác minh |

### Kế toán, tiền, hóa đơn và hợp đồng

| Đối tác | Mức | Thao tác hoặc giới hạn cần kiểm | Tài liệu |
|---|---|---|---|
| MISA AMIS Kế toán | Luồng | Gửi sau duyệt. Lỗi truyền không hoàn tác duyệt đơn. | vi-5747, vi-5748 |
| Safebooks | Luồng | Đối chiếu riêng khách, hàng, hóa đơn, đơn. Dữ liệu gửi chưa xác nhận tiền thực thu. | vi-5759, vi-5760, vi-5762 |
| Ecount | Luồng | Kiểm tra quyền, kết nối và ghép trường dòng đơn riêng. | vi-5101 |
| SePay và VietQR | Luồng | Tách xác nhận kỳ, khoản thanh toán trên đơn và phiếu Quỹ khi bật Quỹ. | vi-1355, vi-1356, vi-9481 |
| VNPay Invoice, VNPT Invoice, Viettel Invoice | Luồng | Điều kiện lập, người mua, thuế và thay thế phụ thuộc từng hãng. Tách VNPay Invoice khỏi đối soát giao dịch thanh toán. | vi-1357, vi-8801, vi-8810, vi-8816 |
| BKAV, eHoaDon Online, Hilo | Luồng | Kiểm dữ liệu hóa đơn gốc, điều kiện thêm dòng giảm và tùy chọn phát hành. | vi-5149, vi-8493, vi-5767 |
| EasyInvoice, M-Invoice, WinInvoice | Luồng | Kiểm địa chỉ, ký hiệu và phương thức thanh toán theo nhà cung cấp. | vi-7616, vi-7617, vi-7618 |
| VNPT EContract | Luồng | Kết nối hợp đồng, chọn mẫu và gửi ký tách với VNPT Invoice. | vi-227, vi-5548, vi-8495 |

### Dịch vụ dùng chung, tiếp thị và liên lạc

| Kênh | Mức | Phạm vi và giới hạn | Tài liệu |
|---|---|---|---|
| Google Calendar, Google Meet | Luồng / Cấu hình | Lịch có kết nối và đồng bộ. Có thao tác lập lịch họp, chưa xác minh kết quả bên nhận hay mọi quy tắc mời họp. | vi-5437 cho Calendar |
| Google Drive, Dropbox | Luồng | Tách kết nối khỏi quyền với tệp và thư mục. | vi-2067, vi-5653 |
| Google Translate, Google Speech-to-Text, Gemini | Luồng | Dịch, phiên âm và chọn mô hình có cấu hình riêng. Không suy rộng việc tự xử lý toàn bộ dữ liệu cũ. | vi-8476, vi-8477, vi-8487 |
| ChatGPT, Claude, DeepSeek, PiScale, MCP | Cấu hình | Có màn hoặc bộ xử lý riêng. Chưa kiểm tra khả năng gọi thực tế theo gói, cấp quyền, độ trễ và lịch sử. | vi-8491, vi-7501 cho PiScale và MCP |
| API, OAuth và webhook chung | Cấu hình | Kiểm tra kích hoạt, quyền thay đổi sự kiện, nhật ký và gửi lại từng yêu cầu. Không suy ra nhận đúng một lần. | vi-4805 cho cấu hình webhook |
| Email | Luồng | Có nhánh SMTP và MailGun. Không suy ra mọi tên trong danh sách lựa chọn đều gửi được. | vi-5970 |
| SMS, ZNS | Luồng theo kênh | Tách cấu hình và gửi thử khỏi khách đã nhận. Kiểm nhà cung cấp, mẫu, phản hồi và tin thực tế. | vi-5946, vi-5947, vi-1173 |
| Tổng đài, BlueSea và BlueSea V2 | Luồng theo kênh | Cấu hình gọi khác cấu hình SMS. Đối chiếu riêng ghi âm và lấy bù lịch sử theo hãng. | vi-5739, vi-5741, vi-6000 |

**Danh sách bộ xử lý và lựa chọn cần kiểm chứng theo gói.** Các tên sau được kiểm kê để tránh bỏ sót. Không coi sự hiện diện là cam kết kích hoạt hoặc xác nhận gửi thành công.

- SMS có Abenla, Antit, CGV Telecom, CMC và CMC V3, eSMS, FPT, HTC, Incom, Mitek, MobiFone và V3, Moc Media, Neo, North Telecom, OneSMS V2/V3, SMS247, BlueSea, SMS Nhanh, South Telecom, Tel4VN, Twilio, VHT và V2/V3, VietGuys, Viettel và V2, VinaPhone, Vivas, VMG, Vnet, VNPT HN/ĐN, VoIP24h và VSMS.
- Tổng đài có Abenla, Alohub, CGV, CMC, CareSoft, CloudPBX, CloudFone, Diginext, ePacific, eTelecom, FTI, Fastcall, Getfly, GTC, ITY, Mitek, Mobi3C, MOC, OmiCall, OnCall, OnCall CX, OnCall V3, PA, SVTEL, South Telecom, Stringee, TSV, Tâm, Tel4VN, Thiên Lộc, VFone, VBot, VoIP24h và Zenify.
- ZNS có các nhánh quản lý Zalo, eTelecom, VoiceCloud, Mitek, ATPSoftware, ViHAT, South Telecom, Abenla, One, FPT, Mini, Vinacis, Tel4VN, VoIP24 và Incom. Kiểm trạng thái OA và mẫu ở đúng nhà cung cấp.
- Email có thêm tên Amazon, SendGrid, Linex, InfoBip và Maraz.io trong hướng dẫn lựa chọn. Cần xác minh riêng từng đường gửi hoạt động trước khi cam kết.

## Kiểm tra và phần còn mở

Chạy `node --import tsx tests/integrations/kiotviet.test.mjs` để kiểm tra quy tắc, phạm vi phiên bản, tham chiếu và cách diễn đạt. Đây là kiểm tra hàm nghiệp vụ của MCP. Kiểm thử qua công cụ và kết quả AI phía khách hàng phải tính riêng. Không tính đối tác chưa thử là đạt.

Để xác minh trả hàng đầu cuối, cần môi trường thử có sự kiện trả riêng, hóa đơn và đơn có thể đối chiếu, chứng từ xuất và thanh toán ban đầu. Thử trả một phần, trả hết phần còn lại, gửi lặp, gửi đồng thời và gửi khi đơn bị chặn hủy. Ghi nhận riêng lượng nhập thực tế, trạng thái phiếu, số đã hoàn, công nợ, lịch sử xử lý và chiều đồng bộ. Đến khi có kết quả, các tác động tự động này vẫn là **UNVERIFIED**. Với các đối tác khác, áp dụng cùng cách đối chiếu đầu vào, kết quả ở hai bên và lỗi từng phần theo đúng chức năng của từng kênh.
