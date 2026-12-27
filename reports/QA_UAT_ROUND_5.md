# QA và UAT từ quy trình nhiều bước · Vòng 5

Ngày 27/12/2026. Đơn vị đo là yêu cầu tạo một kịch bản qua MCP. Mỗi tình huống có một câu QA và một câu UAT. Các phép đo đánh giá kịch bản được sinh ra. Chưa chạy các bước trên CRM thật và chưa có người dùng cuối nghiệm thu.

**Kết quả chính.** Đã xử lý 16/16 câu chưa đạt từ vòng 4. Bộ 18 câu nay là hồi quy. Bộ độc lập cuối đạt 80/104 trên quy trình giả lập. Riêng các điều kiện phủ định “không còn” đạt 0/18. Trên 13 tình huống từ tài liệu cài đặt Getfly, lần đo đầu đạt 12/26. Cần người kiểm tra trước khi sử dụng.

| Nhóm | Bản trước | Đo lần đầu | Bản cuối | QA cuối | UAT cuối |
|---|---:|---:|---:|---:|---:|
| Hồi quy 18 câu vòng 4 | 2/18 | — | 18/18 | 9/9 | 9/9 |
| Toàn bộ hồi quy cũ, gồm 18 câu trên | 900/1040 | — | 964/1040 | 482/520 | 482/520 |
| Cấu hình Getfly, 13 tình huống | 0/26 | 12/26 | 12/26 | 6/13 | 6/13 |
| Quy trình giả lập dùng để sửa, 52 phân hệ | 0/104 | 48/104 | 102/104 | 51/52 | 51/52 |
| Độc lập cuối, 52 quy trình giả lập khác | 0/104 | — | 80/104 | 40/52 | 40/52 |

Bộ hồi quy cũ không mất tiêu chí nào từng đạt. Không cộng điểm quy trình mô phỏng vào kết quả trên tài liệu Getfly. Hai câu cùng tình huống dùng chung dữ kiện nghiệp vụ. 104 yêu cầu tương ứng với 52 quy trình.

## Phạm vi thay đổi

- Trong 16 câu trượt vòng trước, 8 câu thiếu hoặc sai nguồn và 8 câu đã có nguồn nhưng thiếu ca. Bộ tìm kiếm đối chiếu thao tác, đối tượng và bằng chứng về kết quả trong cùng tài liệu. Các quy tắc về giá trị biên, trạng thái, phép chia, trường dữ liệu và cấu hình được dùng chung giữa các phân hệ.
- Bộ sinh kịch bản lưu điều kiện tiền đề, thứ tự thao tác, kết quả và tiêu chí không đạt. Khi không xác định được nhánh, hệ thống có thể trả lời một phần. Một yêu cầu không đủ dữ kiện không được tính đạt.
- Lần chạy đầu của bộ 52 quy trình phát hiện sáu yêu cầu đưa thao tác cuối vào kết quả mong đợi. Đã tách nhãn nút khỏi kết quả, xử lý điều kiện mở đầu và phân biệt câu nêu mục tiêu với thứ tự thực hiện. Chuyển bộ này thành hồi quy trước khi đo lần cuối.
- Chưa thay đổi quy tắc nghiệp vụ trong kho. Cơ chế tìm theo chuỗi được ưu tiên cho yêu cầu nêu rõ mục tiêu và số lượng một ca. Các phép đo này chưa kiểm chứng khả năng sinh nhiều ca từ cùng một quy trình.

## Lỗi còn lại trên bộ mới

| Bộ | Khác hoặc thiếu nguồn đầu | Đúng nguồn nhưng thiếu ca | Đúng nguồn, có ca nhưng chưa đạt | Đạt |
|---|---:|---:|---:|---:|
| Cấu hình Getfly | 12 | 0 | 2 | 12/26 |
| Giả lập sau khi sửa | 0 | 2 | 0 | 102/104 |
| Độc lập cuối | 8 | 16 | 0 | 80/104 |

- Với 18 câu có điều kiện “không còn”, phép đối chiếu có thể tìm thấy cả cụm khẳng định “còn…” bên trong cụm phủ định. Phần chọn nhánh cần nhận biết phạm vi phủ định theo từng điều kiện. Cả 24 câu trượt ở lần đo cuối đều chưa sinh được ca.
- Bộ cấu hình còn khó với giá trị số, mốc thời gian và tích hợp có nhiều phiên bản. Một số ca đạt chỉ hướng dẫn thử lại nghiệp vụ sau khi thay đổi cấu hình. Vẫn cần bổ sung các bước đặc thù trước khi giao người dùng chạy thử.

## Cách đo

- Giữ nguyên tám tiêu chí cũ về cấu trúc phản hồi, vai trò, nguồn, số lượng, dữ liệu, kết quả, yêu cầu riêng của QA hoặc UAT và trạng thái trả lời. QA cần ghi rõ dữ liệu giả lập và chưa chạy. UAT cần mô tả trường hợp không đạt và bàn giao. Chấm đúng mã nguồn tham chiếu, nên tài liệu khác có nội dung tương đương vẫn có thể trượt.
- Hai bộ giả lập mới kiểm tra thêm cả hai tiền đề, ba thao tác đúng thứ tự và việc loại bỏ kết quả của nhánh đối lập. Chỉ nạp quy tắc thử vào bản sao tạm của kho. Câu hỏi thường giữ nguyên tên thao tác và từ ngữ của tài liệu. Kết quả chưa đại diện cho cách diễn đạt tự do hoặc cho nghiệp vụ thật của cả 52 phân hệ.
- Tách theo mã nguồn, nội dung trả lời chuẩn hóa và câu hỏi cũ. Loại câu có độ trùng tập từ Jaccard từ 0,60. Bộ cấu hình lấy mô tả tác động từ kho cài đặt, có thể trùng chủ đề với tài liệu khác. Bộ cuối so sánh thêm với các câu biên soạn trong vòng này. Người phát triển cũng biên soạn câu hỏi. Độc lập ở đây nghĩa là không dùng bộ cuối để chỉnh mã.
- Cả hai phiên bản được đo với cùng câu hỏi và đáp án đối chiếu. Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat` để kiểm tra lại 1.274 yêu cầu. Việc phát lại chỉ kiểm tra không mất tiêu chí đã đạt. Các bộ đã công bố dùng để hồi quy ở vòng sau.
- Kiểm tra đồng bộ nguồn báo khác phiên bản giao diện và máy chủ so với bản ghi của kho tri thức. Chưa xác nhận tương thích với mã CRM hiện tại.

## 18 câu hồi quy từ vòng 4

| Nguồn | Trước | Sau | Kết quả mong đợi đã sinh |
|---|---:|---:|---|
| vi-085 | 0/2 | 2/2 | Mục tiêu là mốc được giao để so với thực hiện. Trọng số quy định phần đóng góp của chỉ tiêu vào kết quả chung. |
| vi-4311 | 0/2 | 2/2 | Thông tin “Tên nhóm khách hàng” thuộc dữ liệu chi tiết nhóm khách hàng. Kiểm tra sự hiện diện của trường trên bản ghi có dữ liệu, không suy ra mọi bản ghi đều có giá trị. |
| vi-4871 | 0/2 | 2/2 | Không đạt điều kiện của chiết khấu (%). Quy tắc áp dụng — phải là số, tối thiểu 0. |
| vi-5134 | 0/2 | 2/2 | nguồn đơn giá chưa thuế sau giảm vẫn được xử lý nếu cấu hình ghép cũ đã lưu, nhưng không nằm trong danh sách nguồn chọn mới đã đối chiếu. |
| vi-5648 | 0/2 | 2/2 | Trong bản thiết kế thực hiện được các bước sau. Mở quy trình cần dùng, chọn bước Autofly trong phần thiết kế và cấu hình đầu vào trong bước đó. Chưa kết luận lần chạy đã hoàn thành. |
| vi-6357 | 0/2 | 2/2 | Khi công chuẩn toàn tháng bằng 0, nhánh tự tính không thực hiện phép chia. |
| vi-8373 | 0/2 | 2/2 | Tắt nhận thông báo xử lý đăng ký và trạng thái cấu hình, chưa thấy bước xóa các yêu cầu đã được tiếp nhận trong thao tác này. Chỉ xác nhận thay đổi cấu hình. Chưa đủ căn cứ kết luận yêu cầu trước đó bị hủy. |
| vi-9384 | 0/2 | 2/2 | Hệ thống chặn sửa trực tiếp khi phiếu ở trạng thái đang xử lý duyệt. |
| vi-9455 | 2/2 | 2/2 | hệ thống khóa các thông số chốt (như mức miễn thuế ăn trưa đã lưu) để đảm bảo đối soát chi trả và xuất báo cáo. |

## Hai ví dụ UAT từ quy trình giả lập

Dưới đây là nội dung hệ thống đã sinh cho một ca thành công và một ca bị chặn. Cả hai đều là tình huống kiểm thử giả lập.

| Thành phần | Ca thành công trong bộ cuối | Ca bị chặn trong bộ hồi quy |
|---|---|---|
| Điều kiện | chủ hộ đã xác thực. thành viên còn liên kết. | phiên hỗ trợ còn hạn. thiếu mã đồng ý. |
| Dữ liệu thử | A01 — chủ hộ đã xác thực → thành viên còn liên kết → Vào hồ sơ gia đình → Nhập ngày sinh → Nhấn lập danh sách sinh nhật. | A01 — phiên hỗ trợ còn hạn → thiếu mã đồng ý → Mở phiếu mở dữ liệu → Chọn trường liên lạc → Bấm xin xem tạm thời. |
| Các bước | Vào hồ sơ gia đình. Nhập ngày sinh. Nhấn lập danh sách sinh nhật. Đối chiếu kết quả trên A01 sau bước cuối với trạng thái ban đầu. | Mở phiếu mở dữ liệu. Chọn trường liên lạc. Bấm xin xem tạm thời. Đối chiếu kết quả trên A01 sau bước cuối với trạng thái ban đầu. |
| Kết quả mong đợi | ngày sinh được bổ sung vào lịch gia đình. | hệ thống chặn yêu cầu mở dữ liệu. |
| Không đạt khi | Đã thực hiện đủ các bước nhưng thiếu hoặc sai kết quả “ngày sinh được bổ sung vào lịch gia đình”. | Đã thực hiện đủ các bước nhưng thiếu hoặc sai kết quả “hệ thống chặn yêu cầu mở dữ liệu”. |

## Cấu hình Getfly

| Phân hệ | Tình huống | QA | UAT |
|---|---|---|---|
| Báo giá | Tôi bật “Không cho phép sửa báo giá khi đã duyệt”. Trưởng nhóm duyệt báo giá quý hai, sau đó người đã tạo mở lại và thử thay ghi chú giao hàng | Đạt | Đạt |
| Khách hàng | Có hai lượt điểm đã qua hạn nhưng chưa xử lý. Tôi tắt “Cấu hình thời gian hết hạn điểm thưởng”, đợi tác vụ chạy rồi đọc số dư của hội viên | Đạt | Đạt |
| Định nghĩa dữ liệu – Bảo mật thông tin | Tôi tắt tùy chọn “Đánh dấu là dữ liệu nhạy cảm” trên một trường riêng. Tài khoản thử chưa được xem hồ sơ, tôi mở lại trường này và rà cả hai lớp kiểm tra | Đạt | Đạt |
| Khách hàng – Bảo mật thông tin | Doanh nghiệp đang áp dụng dữ liệu nhạy cảm. Tôi bật Cho phép người phụ trách khách hàng xem dữ liệu nhạy cảm. Giao một hồ sơ cho nhân viên trực rồi cho họ đọc trường riêng trên chính hồ sơ đó | Đạt | Đạt |
| Bảo mật tài khoản | Quản trị viên mở bảo mật và tắt tùy chọn “Bật bảo mật 2 lớp 2FA”. Trước khi lưu thay đổi cho toàn công ty, tôi kiểm tra bước xác nhận của quản trị viên | Đạt | Đạt |
| Nhân sự – Nghỉ phép | Tôi bật Tính phép năm cho thời gian thử việc. Nhân viên mới chỉ có hợp đồng thử việc, chưa ký chính thức. Tôi chạy cộng phép để rà thời điểm xét lại | Đạt | Đạt |
| Google Sheets | Bảng tính đã gửi thành công một lượt hồ sơ và tạo cơ hội. Tôi tắt “Kích hoạt Google Sheets (bản cũ)”. Gửi thêm dòng mới rồi rà cả khách và cơ hội đã có | Chưa kết luận | Chưa kết luận |
| Google Sheets | Một tác vụ định kỳ đang xếp hàng với trang tính đã ghép cột. Tôi tắt Kích hoạt Google Sheets v2 trước khi đến lượt chạy và rà tác vụ đang chờ | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |
| Khách hàng | Tôi đặt Độ dài số điện thoại là 10 trên hồ sơ khách. Tạo khách mới rồi gõ số gồm 11 chữ số, giữ nguyên những trường còn lại để rà giới hạn này | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |
| Nhân sự – Tiền lương | Nhân sự đổi Số tiền phụ cấp ăn trưa tối đa được miễn thuế giữa tháng. Kỳ lương còn mở và mức thứ hai còn hiệu lực đến hết tháng. Tính lại bảng lương chưa chốt rồi rà phần chịu thuế | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |
| Nhân sự – Tiền lương | Ở mục Cài đặt phần trăm lương P3 tôi chọn đúng phòng kinh doanh và đặt hiệu lực trọn tháng. Nhập tỷ lệ KPI tháng, chạy lương và rà phần P3 lấy từ hợp đồng | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |
| KiotViet | Trong Tìm kiếm khách hàng CRM KiotViet tôi chọn thêm email. Nhận một khách có mã chưa khớp nhưng trùng email rồi kiểm tra thứ tự dò trước khi lập hồ sơ | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |
| KiotViet | Tôi mở Trạng thái vận đơn cho phép tạo đơn KiotViet tại gian hàng thử và để trống danh sách. Nhận một hóa đơn thường rồi kiểm tra phạm vi lọc trước khi chuyển thành đơn | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |

## Độc lập cuối theo từng phân hệ

| Phân hệ | Tình huống | QA | UAT |
|---|---|---|---|
| Khách hàng & Liên hệ | Chủ hộ đã xác thực. Tôi thấy thành viên còn liên kết nên vào hồ sơ gia đình, nhập ngày sinh rồi thử lập danh sách sinh nhật | Đạt | Đạt |
| Bảo mật thông tin khách hàng và dữ liệu nhạy cảm | Tôi được giao rà lại bản trích xuất hỗ trợ. Tệp đã mã hóa và thời hạn còn hiệu lực. Tôi đã thực hiện bước chọn nhóm pháp chế rồi mới cấp bản sao giới hạn | Đạt | Đạt |
| Chăm sóc khách hàng, hỗ trợ và bảo hành | Ở sổ máy cho mượn, máy đã sát khuẩn nhưng thẻ không còn hạn. Tôi quét thẻ mượn. Muốn biết kết quả khi nhấn xuất máy dự phòng | Thiếu ca | Thiếu ca |
| Tổng đài điện thoại | Bên tôi ghi nhận người gọi đã xác thực. Đường truyền còn ổn định. Lúc thao tác trên danh bạ trực tuyến tôi nhập mã phòng rồi kết nối phiên họp | Đạt | Đạt |
| Cài đặt CRM | Bản dịch đã duyệt. Tôi thấy gói còn hiệu lực nên vào gói ngôn ngữ, chọn vùng áp dụng rồi thử đổi ngôn ngữ mặc định | Đạt | Đạt |
| Tiếp thị qua thư điện tử | Tôi được giao rà lại danh sách thư trả lại. Địa chỉ đã sửa và sự đồng ý còn hiệu lực. Tôi đã thực hiện bước chọn thư lỗi rồi mới phục hồi địa chỉ nhận | Đạt | Đạt |
| Kho hàng & Xuất nhập tồn | Ở khu hàng cách ly, mẫu đã đạt chuẩn nhưng niêm phong còn nguyên. Tôi quét nhãn kiện. Muốn biết kết quả khi nhấn giải phóng kiện hàng | Đạt | Đạt |
| Chiến dịch, cơ hội, tự động hóa và trang đích | Bên tôi ghi nhận khách đã tham dự. Mã mời còn hạn. Lúc thao tác trên bảng phân nhóm sự kiện tôi chọn buổi giới thiệu rồi ghi danh khách mời | Đạt | Đạt |
| Đơn hàng, Báo giá & Hợp đồng | Khách đã ký. Tôi thấy bảo lãnh không còn hạn nên vào hồ sơ gia hạn, nhập ngày đáo hạn rồi thử kéo dài thời hạn | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |
| Sản phẩm & Chính sách giá/quà/điểm | Tôi được giao rà lại danh mục hàng thay thế. Mẫu gốc đã ngừng kinh doanh và mẫu mới còn bán. Tôi đã thực hiện bước chọn mã tương đương rồi mới liên kết mẫu thay thế | Đạt | Đạt |
| Tiếp thị qua tin nhắn | Ở bảng mã phản hồi, đầu số đã đăng ký nhưng từ khóa còn hiệu lực. Tôi nhập cú pháp. Muốn biết kết quả khi nhấn kích hoạt phản hồi nhanh | Đạt | Đạt |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | Bên tôi ghi nhận nội dung đã duyệt. Kênh còn kết nối. Lúc thao tác trên thư viện trả lời nhanh tôi chọn ngôn ngữ rồi đăng mẫu hội thoại | Đạt | Đạt |
| Zalo ZNS | Nhãn hiệu đã xác thực. Tôi thấy gói tin còn dư nên vào bảng hạn mức ZNS, nhập số lượt rồi thử dành lượt gửi ưu tiên | Đạt | Đạt |
| Khảo sát / Bình chọn nội bộ | Tôi được giao rà lại bảng góp ý ẩn danh. Kỳ khảo sát đã đóng và khóa đọc còn hạn. Tôi đã thực hiện bước chọn nhóm phản hồi rồi mới tổng hợp góp ý | Đạt | Đạt |
| Cài đặt chung & Tích hợp | Ở hồ sơ đối tác, đối tác đã đăng ký nhưng chứng thư không còn hạn. Tôi chọn miền tin cậy. Muốn biết kết quả khi nhấn đăng ký miền nhận | Thiếu ca | Thiếu ca |
| Google Sheets | Bên tôi ghi nhận trang tính đã chia sẻ. Liên kết còn hoạt động. Lúc thao tác trên sổ nhập Google Sheets tôi chọn vùng nguồn rồi đọc thử tiêu đề | Đạt | Đạt |
| KiotViet | Hàng đã kiểm đếm. Tôi thấy mã đổi còn hạn nên vào nhật ký trả hàng KiotViet, quét mã trả rồi thử ghép phiếu hoàn | Đạt | Đạt |
| KiotViet Salon | Tôi được giao rà lại sổ liệu trình KiotViet Salon. Khách đã thanh toán và thẻ còn lượt. Tôi đã thực hiện bước chọn buổi chăm sóc rồi mới trừ lượt sử dụng | Đạt | Đạt |
| Phòng ban & Sơ đồ tổ chức | Ở bảng ủy nhiệm, giám đốc đã ký nhưng nhiệm kỳ còn hạn. Tôi chọn cấp phó. Muốn biết kết quả khi nhấn giao quyền điều hành | Đạt | Đạt |
| Thảo luận & Bình luận | Bên tôi ghi nhận bài viết đã duyệt. Đợt truyền thông còn mở. Lúc thao tác trên bảng tin nội bộ tôi chọn bình luận nổi bật rồi ghim lời nhắn | Đạt | Đạt |
| Phân quyền & Xác thực tài khoản | Chủ máy đã xác nhận. Tôi thấy mã đăng ký không còn hạn nên vào trang thiết bị tin cậy, quét mã đăng ký rồi thử ghi danh thiết bị | Thiếu ca | Thiếu ca |
| Người dùng / Nhân viên | Tôi được giao rà lại danh sách cố vấn. Nhân viên đã qua đào tạo và chương trình còn chỗ. Tôi đã thực hiện bước chọn người hướng dẫn rồi mới ghép cặp cố vấn | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |
| Hạch toán & Báo cáo tài chính | Ở bảng chênh lệch ngoại tệ, tỷ giá đã nhập nhưng niên độ còn mở. Tôi chọn loại tiền. Muốn biết kết quả khi nhấn đánh giá lại số dư | Đạt | Đạt |
| Ngân sách | Bên tôi ghi nhận kế hoạch đã duyệt. Nguồn cấp còn dư. Lúc thao tác trên dự toán mua thiết bị tôi nhập mã yêu cầu rồi giữ ngân sách mua sắm | Thiếu ca | Thiếu ca |
| Yêu cầu chi phí | Buổi họp đã kết thúc. Tôi thấy suất chi còn dư nên vào tập hóa đơn tiếp khách, chọn khách mời rồi thử nộp bảng kê | Đạt | Đạt |
| Quản lý Quỹ tiền | Tôi được giao rà lại sổ giao ca thủ quỹ. Ca trước đã đóng và két còn niêm phong. Tôi đã thực hiện bước quét mã két rồi mới nhận tiền đầu ca | Đạt | Đạt |
| Trao đổi trên Quỹ | Ở hòm thư chứng từ, biên lai đã quét nhưng hạn giải đáp không còn hiệu lực. Tôi chọn người nhận. Muốn biết kết quả khi nhấn chuyển thắc mắc | Thiếu ca | Thiếu ca |
| Phiếu thu, Phiếu chi & Chuyển quỹ | Bên tôi ghi nhận máy in đã kết nối. Dải số còn trống. Lúc thao tác trên bộ phiếu in liên tục tôi nhập số liên rồi cấp số phiếu | Đạt | Đạt |
| Công nợ phải thu / phải trả | Dư nợ đã xác nhận. Tôi thấy địa chỉ còn hợp lệ nên vào hộp thư nhắc nợ, chọn mẫu lịch sự rồi thử lập thư nhắc | Đạt | Đạt |
| Hồ sơ nhân sự | Tôi được giao rà lại sổ người thân. Nhân viên đã khai báo và giấy tờ còn hạn. Tôi đã thực hiện bước nhập mối quan hệ rồi mới đặt liên hệ khẩn cấp | Đạt | Đạt |
| Hợp đồng lao động | Ở sổ lưu hợp đồng, văn bản đã ký nhưng hộp lưu còn chỗ. Tôi quét nhãn hộp. Muốn biết kết quả khi nhấn xếp bản giấy | Đạt | Đạt |
| Sự cố nhân sự | Bên tôi ghi nhận thiệt hại đã xác định. Quyết định còn hiệu lực. Lúc thao tác trên sổ bồi hoàn tôi nhập giá trị rồi phát hành thông báo bồi hoàn | Đạt | Đạt |
| Bảo hiểm nhân sự | Kỳ thu đã mở. Tôi thấy thẻ không còn hiệu lực nên vào bảng thu bảo hiểm, chọn địa bàn rồi thử kết xuất danh sách thu | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |
| Đơn từ & Phê duyệt nhân sự | Tôi được giao rà lại sổ xin làm từ xa. Máy tính đã đăng ký và tuần làm việc còn mở. Tôi đã thực hiện bước nhập địa điểm rồi mới xin làm từ xa | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |
| Bảng lương & Tính lương | Ở danh sách trả lương, lương đã duyệt nhưng tài khoản còn hoạt động. Tôi chọn ngân hàng. Muốn biết kết quả khi nhấn lập lệnh chi lương | Đạt | Đạt |
| Tạm ứng lương | Bên tôi ghi nhận phiếu ứng đã duyệt. Quỹ còn đủ tiền. Lúc thao tác trên sổ giải ngân ứng lương tôi quét thẻ nhân viên rồi xác nhận nhận tiền | Đạt | Đạt |
| Nhật ký truy cập dữ liệu nhạy cảm HRM | Kiểm toán đã ký. Tôi thấy phạm vi còn hiệu lực nên vào báo cáo truy cập hồ sơ, nhập mã đợt rồi thử lập bản sao nhật ký | Đạt | Đạt |
| Cài đặt nhân sự | Tôi được giao rà lại thư viện ca linh hoạt. Lịch tuần đã công bố và tổ thử còn hoạt động. Tôi đã thực hiện bước chọn khoảng giờ rồi mới đặt giờ nghỉ giữa ca | Đạt | Đạt |
| Thuế thu nhập cá nhân | Ở sổ quyết toán năm, tờ khai đã duyệt nhưng chữ ký không còn hạn. Tôi nhập mã cá nhân. Muốn biết kết quả khi nhấn cấp chứng từ khấu trừ | Thiếu ca | Thiếu ca |
| Phúc lợi & Khen thưởng | Bên tôi ghi nhận nhân viên đã đăng ký. Chuyến đi còn chỗ. Lúc thao tác trên danh sách nghỉ dưỡng tôi chọn tuyến xe rồi giữ chỗ nghỉ dưỡng | Đạt | Đạt |
| Chấm công | Ca chính đã chốt. Tôi thấy hạn mức giờ còn dư nên vào sổ làm thêm, nhập giờ ra rồi thử xác nhận tăng giờ | Đạt | Đạt |
| Cài đặt tiêu chí KPI | Tôi được giao rà lại thư viện bằng chứng. Tiêu chí đã công bố và kỳ nhận còn mở. Tôi đã thực hiện bước chọn loại tệp rồi mới gắn mẫu minh chứng | Đạt | Đạt |
| Nhóm chỉ tiêu KPI | Ở bảng kế thừa chỉ tiêu, nhóm gốc đã duyệt nhưng nhóm nhận còn mở. Tôi chọn nguồn sao chép. Muốn biết kết quả khi nhấn nhân bản nhóm | Đạt | Đạt |
| nhóm chỉ tiêu danh mục | Bên tôi ghi nhận thang đo đã duyệt. Danh mục còn hiệu lực. Lúc thao tác trên cây danh mục năng lực tôi nhập ký hiệu rồi tạo nhánh năng lực | Đạt | Đạt |
| Phiếu giao KPI | Phiếu đã phát hành. Tôi thấy hạn góp ý không còn mở nên vào sổ phản hồi mục tiêu, nhập lý do rồi thử đề nghị thương lượng | Thiếu ca | Thiếu ca |
| Tính toán chỉ số KPI | Tôi được giao rà lại bảng tỷ lệ chuyển đổi. Mẫu số đã xác minh và kỳ so sánh còn mở. Tôi đã thực hiện bước chọn kênh bán rồi mới tính độ lệch | Đạt | Đạt |
| Cấu hình KPI | Ở hồ sơ mẫu đánh giá, mẫu đã ký nhưng chu kỳ còn mở. Tôi chọn cấp đánh giá. Muốn biết kết quả khi nhấn ấn định người chấm | Đạt | Đạt |
| Cài đặt KPI | Bên tôi ghi nhận chu kỳ đã đăng ký. Năm tài chính còn mở. Lúc thao tác trên danh sách kỳ đo tôi nhập mốc chốt rồi đặt kỳ đánh giá | Đạt | Đạt |
| Lịch đi tuyến & Check-in điểm bán | Điểm ghé đã xác minh. Tôi thấy vật phẩm còn tồn nên vào sổ vật phẩm đi tuyến, quét mã mẫu rồi thử bàn giao mẫu thử | Đạt | Đạt |
| Quyền truy cập & thao tác theo phân hệ | Tôi được giao rà lại sổ quyền tải tệp. Cấp trên đã ký và mã ủy nhiệm còn hạn. Tôi đã thực hiện bước chọn thư mục rồi mới cấp quyền tải bản sao | Đạt | Đạt |
| Quản lý Dự án | Ở bảng nguồn lực dự án, kế hoạch đã ký nhưng nhóm kỹ thuật không còn người. Tôi chọn vai trò. Muốn biết kết quả khi nhấn điều động kỹ sư | Thiếu ca | Thiếu ca |
| Quản lý Công việc | Bên tôi ghi nhận mẫu việc đã duyệt. Lịch còn hiệu lực. Lúc thao tác trên danh sách việc định kỳ tôi nhập chu kỳ rồi lên lịch lặp | Đạt | Đạt |

## Quy trình đã chuyển sang hồi quy

| Phân hệ | Tình huống | QA | UAT |
|---|---|---|---|
| Khách hàng & Liên hệ | Khách còn hoạt động, địa chỉ đã xác minh. Tôi mở sổ địa chỉ phụ rồi chọn nơi nhận thư. Muốn kiểm tra điều gì xảy ra khi đặt địa chỉ ưu tiên | Đạt | Đạt |
| Bảo mật thông tin khách hàng và dữ liệu nhạy cảm | Phiên hỗ trợ còn hạn nhưng thiếu mã đồng ý. Tôi vào phiếu mở dữ liệu để chọn trường liên lạc. Nếu vẫn thử xin xem tạm thời thì sao | Đạt | Đạt |
| Chăm sóc khách hàng, hỗ trợ và bảo hành | Sau khi kiểm tra thiết bị còn bảo hành và trạm đã nhận máy, tôi mở lệnh sửa ngoại tỉnh. Tôi nhập mã linh kiện rồi bấm đăng ký thay thế | Đạt | Đạt |
| Tổng đài điện thoại | Nhóm đã kiểm tra hai điều kiện, máy nhánh đang rảnh và ca trực đã mở. Trên sổ gọi lại buổi tối, tôi chọn cuộc gọi nhỡ và thử đặt giờ gọi lại | Đạt | Đạt |
| Cài đặt CRM | Tôi cần rà thao tác phát hành bộ nhãn trong bộ nhãn liên hệ. Bối cảnh là bản nháp còn hạn và nhóm thử đã xác nhận. Tôi vừa chọn nhãn ưu tiên | Đạt | Đạt |
| Tiếp thị qua thư điện tử | Danh sách đã lọc, thiếu xác nhận tên miền. Tôi mở hộp thư bản tin rồi chọn nhóm độc giả. Muốn kiểm tra điều gì xảy ra khi gửi bản tin tuần | Đạt | Đạt |
| Kho hàng & Xuất nhập tồn | Lô hàng còn tồn nhưng kiểm định đã kết thúc. Tôi vào phiếu tách lô để nhập số thùng. Nếu vẫn thử tách lô kiểm định thì sao | Đạt | Đạt |
| Chiến dịch, cơ hội, tự động hóa và trang đích | Sau khi kiểm tra trang đăng ký còn mở và khách đã đồng ý, tôi mở bảng đăng ký hội thảo. Tôi chọn phiên tư vấn rồi bấm xếp lượt tư vấn | Đạt | Đạt |
| Đơn hàng, Báo giá & Hợp đồng | Nhóm đã kiểm tra hai điều kiện, hợp đồng còn hiệu lực và phụ lục đã ký. Trên lịch giao hợp đồng, tôi chọn đợt giao cuối và thử dời ngày bàn giao | Đạt | Đạt |
| Sản phẩm & Chính sách giá/quà/điểm | Tôi cần rà thao tác giữ quà hội viên trong danh sách quà mùa hè. Bối cảnh là quà còn tồn và thiếu phiếu đổi. Tôi vừa chọn suất quà | Đạt | Đạt |
| Tiếp thị qua tin nhắn | Mẫu tin đã duyệt, thuê bao còn hoạt động. Tôi mở sổ hẹn nhắn tin rồi chọn vùng nhận tin. Muốn kiểm tra điều gì xảy ra khi chia đợt phát tin | Đạt | Đạt |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | Hội thoại còn mở nhưng ca sau đã nhận việc. Tôi vào hộp thư đa kênh để chọn hội thoại ưu tiên. Nếu vẫn thử chuyển phiên trực thì sao | Đạt | Đạt |
| Zalo ZNS | Sau khi kiểm tra tài khoản ZNS còn hạn và mẫu nhắc đã duyệt, tôi mở lịch nhắc ZNS. Tôi nhập mã cuộc hẹn rồi bấm gắn mẫu hẹn | Đạt | Đạt |
| Khảo sát / Bình chọn nội bộ | Nhóm đã kiểm tra hai điều kiện, cuộc bỏ phiếu đang mở và thiếu mã đại diện. Trên phiếu lấy ý kiến, tôi chọn phương án phụ và thử gửi ý kiến đại diện | Đạt | Đạt |
| Cài đặt chung & Tích hợp | Tôi cần rà thao tác ghép kênh dự phòng trong sổ kênh nội bộ. Bối cảnh là kết nối còn hạn và đầu nhận đã xác nhận. Tôi vừa chọn điểm nhận | Đạt | Đạt |
| Google Sheets | Bảng nguồn còn quyền đọc, cột khóa đã chọn. Tôi mở bản đồ Google Sheets rồi chọn trang dữ liệu. Muốn kiểm tra điều gì xảy ra khi ghim cột đối chiếu | Đạt | Đạt |
| KiotViet | Gian hàng đang hoạt động nhưng ca bán đã đóng. Tôi vào sổ ca KiotViet để chọn quầy đối soát. Nếu vẫn thử chốt lượt đối soát thì sao | Đạt | Đạt |
| KiotViet Salon | Sau khi kiểm tra ghế còn trống và thiếu mã thợ, tôi mở lịch hẹn KiotViet Salon. Tôi chọn ghế dịch vụ rồi bấm xác nhận suất làm tóc | Đạt | Đạt |
| Phòng ban & Sơ đồ tổ chức | Nhóm đã kiểm tra hai điều kiện, đơn vị còn hoạt động và quyết định đã ký. Trên sơ đồ khối miền Bắc, tôi chọn tổ dự án và thử đổi đơn vị chủ quản | Đạt | Đạt |
| Thảo luận & Bình luận | Tôi cần rà thao tác đánh dấu câu trả lời trong luồng thảo luận ca đêm. Bối cảnh là chủ đề còn mở và tác giả đã xác nhận. Tôi vừa chọn lời giải đáp | Đạt | Đạt |
| Phân quyền & Xác thực tài khoản | Tài khoản còn hiệu lực, quản lý đã ký. Tôi mở phiếu cấp quyền tạm rồi chọn nhóm trực. Muốn kiểm tra điều gì xảy ra khi cấp quyền theo ca | Đạt | Đạt |
| Người dùng / Nhân viên | Hồ sơ đã duyệt nhưng thiếu mã thiết bị. Tôi vào sổ nhận dụng cụ để chọn nhân viên mới. Nếu vẫn thử bàn giao máy tính thì sao | Đạt | Đạt |
| Hạch toán & Báo cáo tài chính | Sau khi kiểm tra kỳ sổ còn mở và chứng từ đã cân, tôi mở bảng phân bổ dịch vụ. Tôi nhập mã bộ phận rồi bấm phân bổ chi phí chung | Đạt | Đạt |
| Ngân sách | Nhóm đã kiểm tra hai điều kiện, hạn mức còn dư và đợt bổ sung đã duyệt. Trên sổ dự toán quý, tôi chọn hạng mục phụ và thử chuyển phần dự phòng | Đạt | Đạt |
| Yêu cầu chi phí | Tôi cần rà thao tác gộp khoản lưu trú trong hồ sơ công tác phí. Bối cảnh là dự toán đã duyệt và chuyến công tác đã kết thúc. Tôi vừa nhập mã chuyến | Thiếu ca | Thiếu ca |
| Quản lý Quỹ tiền | Quỹ còn mở, thiếu chữ ký thủ quỹ. Tôi mở biên bản kiểm quỹ rồi nhập số tiền đếm lại. Muốn kiểm tra điều gì xảy ra khi chốt số kiểm quỹ | Đạt | Đạt |
| Trao đổi trên Quỹ | Biên bản còn mở nhưng thủ quỹ đã trả lời. Tôi vào chuỗi hỏi đáp quỹ để chọn giải trình. Nếu vẫn thử gắn lời giải trình thì sao | Đạt | Đạt |
| Phiếu thu, Phiếu chi & Chuyển quỹ | Sau khi kiểm tra hai quỹ còn hoạt động và lệnh đã ký, tôi mở sổ điều chuyển tiền. Tôi chọn quỹ đích rồi bấm xác nhận tiền đến | Đạt | Đạt |
| Công nợ phải thu / phải trả | Nhóm đã kiểm tra hai điều kiện, khoản nợ còn dư và kế toán đã đối chiếu. Trên bảng chia kỳ nợ, tôi nhập kỳ trả tiếp và thử chia khoản phải thu | Đạt | Đạt |
| Hồ sơ nhân sự | Tôi cần rà thao tác xác minh văn bằng trong tập văn bằng. Bối cảnh là hồ sơ còn hiệu lực và thiếu bản dịch. Tôi vừa chọn chứng chỉ ngoại ngữ | Đạt | Đạt |
| Hợp đồng lao động | Hợp đồng còn hạn, đại diện đã ký. Tôi mở phụ lục nơi làm việc rồi chọn cơ sở mới. Muốn kiểm tra điều gì xảy ra khi ghi nhận chuyển địa điểm | Đạt | Đạt |
| Sự cố nhân sự | Vụ việc còn mở nhưng tổ trưởng đã duyệt. Tôi vào biên bản hiện trường để nhập mã hình ảnh. Nếu vẫn thử niêm phong chứng cứ thì sao | Đạt | Đạt |
| Bảo hiểm nhân sự | Sau khi kiểm tra thẻ còn hiệu lực và nơi khám đã xác nhận, tôi mở phiếu đổi nơi khám. Tôi chọn bệnh viện mới rồi bấm gửi đăng ký nơi khám | Đạt | Đạt |
| Đơn từ & Phê duyệt nhân sự | Nhóm đã kiểm tra hai điều kiện, ca làm còn mở và thiếu xác nhận đổi ca. Trên đơn đổi ngày trực, tôi chọn người trực thay và thử trình đơn đổi trực | Đạt | Đạt |
| Bảng lương & Tính lương | Tôi cần rà thao tác tính khoản tăng ca trong bảng tính ca đêm. Bối cảnh là kỳ lương còn mở và bảng công đã ký. Tôi vừa chọn tổ trực | Đạt | Đạt |
| Tạm ứng lương | Đợt ứng còn hạn, bảng nợ đã rà soát. Tôi mở phiếu thu hồi tạm ứng rồi nhập kỳ trừ. Muốn kiểm tra điều gì xảy ra khi xếp lịch thu hồi | Đạt | Đạt |
| Nhật ký truy cập dữ liệu nhạy cảm HRM | Kỳ rà soát còn mở nhưng kiểm soát viên đã ký. Tôi vào sổ truy cập lương để chọn lượt xem đêm. Nếu vẫn thử đánh dấu lượt bất thường thì sao | Đạt | Đạt |
| Cài đặt nhân sự | Sau khi kiểm tra lịch năm đã tạo và thiếu xác nhận công đoàn, tôi mở mẫu ngày nghỉ bù. Tôi chọn cụm văn phòng rồi bấm áp dụng lịch bù | Đạt | Đạt |
| Thuế thu nhập cá nhân | Nhóm đã kiểm tra hai điều kiện, kỳ thuế còn mở và chứng nhận đã duyệt. Trên danh sách giảm trừ, tôi nhập tháng hiệu lực và thử đăng ký mức giảm | Đạt | Đạt |
| Phúc lợi & Khen thưởng | Tôi cần rà thao tác cấp huy hiệu trong phiếu tuyên dương. Bối cảnh là quỹ thưởng còn dư và hội đồng đã ký. Tôi vừa chọn hạng thành tích | Đạt | Đạt |
| Chấm công | Ca trực đã kết thúc, thiết bị còn kết nối. Tôi mở bảng quẹt thẻ rồi chọn cặp giờ thiếu. Muốn kiểm tra điều gì xảy ra khi ghép lượt chấm | Đạt | Đạt |
| Cài đặt tiêu chí KPI | Kỳ đánh giá còn mở nhưng thiếu thang điểm. Tôi vào phiếu tiêu chí thử để chọn loại đo. Nếu vẫn thử công bố tiêu chí thì sao | Đạt | Đạt |
| Nhóm chỉ tiêu KPI | Sau khi kiểm tra nhóm còn hoạt động và chỉ tiêu đã duyệt, tôi mở bảng trọng số tổ. Tôi nhập tỷ trọng dự án rồi bấm chia trọng số tổ | Đạt | Đạt |
| nhóm chỉ tiêu danh mục | Nhóm đã kiểm tra hai điều kiện, danh mục còn mở và mã nhóm đã cấp. Trên sổ nhóm doanh số, tôi chọn nhánh miền Trung và thử gắn nhóm doanh số | Đạt | Đạt |
| Phiếu giao KPI | Tôi cần rà thao tác chia mục tiêu quý trong phiếu mục tiêu quý. Bối cảnh là đợt giao còn mở và nhân viên đã xác nhận. Tôi vừa chọn mốc tháng | Đạt | Đạt |
| Tính toán chỉ số KPI | Nguồn số liệu đã khóa, thiếu kỳ gốc. Tôi mở bảng chỉ số tăng trưởng rồi chọn thước đo. Muốn kiểm tra điều gì xảy ra khi tính mức tăng trưởng | Đạt | Đạt |
| Cấu hình KPI | Mẫu đánh giá còn hạn nhưng quản lý đã duyệt. Tôi vào bản cấu hình xếp hạng để chọn nhóm bán hàng. Nếu vẫn thử gắn thang xếp hạng thì sao | Đạt | Đạt |
| Cài đặt KPI | Sau khi kiểm tra năm đánh giá đang mở và lịch họp đã chốt, tôi mở sổ nhắc đánh giá. Tôi nhập ngày nhắc rồi bấm đặt lịch đánh giá | Đạt | Đạt |
| Lịch đi tuyến & Check-in điểm bán | Nhóm đã kiểm tra hai điều kiện, tuyến còn hiệu lực và điểm bán đã xác nhận. Trên lịch ghé buổi chiều, tôi chọn cửa hàng đầu tuyến và thử xếp lại lượt ghé | Đạt | Đạt |
| Quyền truy cập & thao tác theo phân hệ | Tôi cần rà thao tác chia sẻ quyền đọc trong danh sách quyền báo cáo. Bối cảnh là phiên làm việc còn hạn và thiếu phê chuẩn. Tôi vừa chọn nhóm phân tích | Đạt | Đạt |
| Quản lý Dự án | Dự án còn mở, mốc trước đã nghiệm thu. Tôi mở lịch bàn giao dự án rồi chọn giai đoạn sau. Muốn kiểm tra điều gì xảy ra khi khởi động giai đoạn | Đạt | Đạt |
| Quản lý Công việc | Công việc còn hạn nhưng đội nhận đã xác nhận. Tôi vào danh sách việc tuần để chọn việc phụ. Nếu vẫn thử ghép việc vào đợt thì sao | Đạt | Đạt |

[Dữ liệu cả ba lần đo](qa-uat-round-five.json.gz) · [Vòng 4](QA_UAT_ROUND_4.md)

Mã đối chiếu của bản trước `e51973d2bdffb757a392b606aada6f90ffadfea379fcaf9fc97e1c6d677c588c`, lần đầu `a40097d758a829519a6f230e43b40241db47314904c968356593e8059493963a` và bản cuối `27a78f2bdc81a4d8b1401fd642cd64c5b8f4e36e23b705a82efbf0c471fb86bf`.
