# QA và UAT với điều kiện phủ định lồng nhau · Vòng 6

Ngày 27/12/2026. Đã xử lý **38/38 yêu cầu chưa đạt** từ vòng 5. Trên 52 quy trình giả lập độc lập, 39/52 phân hệ đạt cả hai nhánh cho cả hai vai trò. Bản trước đạt 1/52 phân hệ theo cùng cách chấm.

| Bộ đo | Bản trước | Bản cuối | QA cuối | UAT cuối |
|---|---:|---:|---:|---:|
| Quy trình vòng 5, gồm 24 câu cần sửa | 80/104 | 104/104 | 52/52 | 52/52 |
| Cấu hình vòng 5, gồm 14 câu cần sửa | 12/26 | 26/26 | 13/13 | 13/13 |
| Toàn bộ hồi quy cũ, gồm hai dòng trên | 1158/1274 | 1196/1274 | 598/637 | 598/637 |
| Cấu hình dùng để kiểm tra và sửa thêm | 20/24 | 24/24 | 12/12 | 12/12 |
| Cấu hình khác sau lần sửa cuối | 18/24 | 22/24 | 11/12 | 11/12 |
| Quy trình độc lập trên 52 phân hệ | 38/208 | 158/208 | 79/104 | 79/104 |

Các tỷ lệ đo yêu cầu tạo kịch bản qua MCP. Chưa chạy kịch bản trên CRM thật hoặc nghiệm thu với người dùng cuối. Các câu kiểm tra cấu hình dùng tài liệu Getfly. Các quy trình giả lập chỉ nạp vào bản sao tạm và không xác nhận tính năng thật.

## Đổi một điều kiện có làm đổi đúng kết quả?

Mỗi phân hệ có một quy trình mới, một tài liệu, hai trạng thái trái ngược và hai vai trò. Bộ chấm kiểm tra cả tiền đề, thứ tự ba thao tác, nguồn, dữ liệu và toàn bộ kết quả mong đợi sau chuẩn hóa. Nếu hai nhánh đều đạt, chúng phải có điều kiện và kết quả khác nhau. QA và UAT cùng nhánh phải khớp về dữ liệu, kết quả và nguồn.

| Kiểu diễn đạt | Trước | Sau | Đủ bốn yêu cầu |
|---|---:|---:|---:|
| Phủ định trạng thái đối lập trong câu hỏi | 0/44 | 40/44 | 10/11 |
| Phủ định nhóm điều kiện nối bằng “và” | 22/44 | 44/44 | 11/11 |
| Phủ định nhóm điều kiện nối bằng “hoặc” | 0/40 | 30/40 | 7/10 |
| Phủ định điều kiện trong quy tắc | 12/40 | 40/40 | 10/10 |
| Hai lớp phủ định trong câu hỏi | 4/40 | 4/40 | 1/10 |

Trong 50 câu chưa đạt, 8 câu sai hoặc thiếu nguồn, 10 câu thiếu ca, 32 câu thiếu kết luận. Các câu thiếu kết luận đã khớp nguồn, thao tác và kết quả nhưng phản hồi vẫn ở trạng thái một phần. Không tính các câu này là đạt.

## Những gì đã sửa

- Xét chủ thể và trạng thái trong cùng mệnh đề. Tách phủ định của từng điều kiện khỏi phủ định của nhóm. Khi thiếu bằng chứng hoặc dữ kiện mâu thuẫn, không dùng nhánh còn lại làm mặc định.
- Dùng thứ tự thao tác trong quy trình và phân biệt tên màn hình với lần bấm nút. Phân biệt tình trạng đã qua đào tạo với yêu cầu hướng dẫn đào tạo.
- Đọc đúng tác động bật, tắt, giá trị số, danh sách để trống hoặc lựa chọn có tên. Kiểm tra phiên bản, kênh và nhà cung cấp trong tài liệu. Phân biệt việc đã làm trước khi đổi cấu hình với tác vụ cần kiểm tra.
- Bộ cấu hình bổ sung ban đầu đạt 20/24. Lỗi dùng nhánh bật khi người dùng nhập 0 phút và trường hợp chọn “Không chặn” đã được chuyển thành hồi quy. Chỉ áp dụng tác động của giá trị 0 khi tài liệu quy định rõ cách nhập hoặc lưu 0.

## Ví dụ từ một cặp nghiệm thu giả lập

| Thành phần | Nhánh cho phép | Nhánh bị chặn |
|---|---|---|
| Điều kiện | đợt vận động đã mở. địa chỉ nhận còn hiệu lực. | đợt vận động đã mở. địa chỉ nhận không còn hiệu lực. |
| Dữ liệu | A01 — đợt vận động đã mở → địa chỉ nhận còn hiệu lực → Mở danh sách nhà tài trợ → Chọn nhà tài trợ → Nhấn gửi thư cảm ơn. | A01 — đợt vận động đã mở → địa chỉ nhận không còn hiệu lực → Mở danh sách nhà tài trợ → Chọn nhà tài trợ → Nhấn gửi thư cảm ơn. |
| Thao tác | Mở danh sách nhà tài trợ. Chọn nhà tài trợ. Nhấn gửi thư cảm ơn. Đối chiếu kết quả trên A01 sau bước cuối với trạng thái ban đầu. | Mở danh sách nhà tài trợ. Chọn nhà tài trợ. Nhấn gửi thư cảm ơn. Đối chiếu kết quả trên A01 sau bước cuối với trạng thái ban đầu. |
| Kết quả | thư được đưa vào hàng đợi. | hệ thống từ chối thao tác gửi thư cảm ơn. |
| Không đạt khi | Đã thực hiện đủ các bước nhưng thiếu hoặc sai kết quả “thư được đưa vào hàng đợi”. | Đã thực hiện đủ các bước nhưng thiếu hoặc sai kết quả “hệ thống từ chối thao tác gửi thư cảm ơn”. |

## Kết quả theo phân hệ

| Phân hệ | Cho phép QA | Cho phép UAT | Bị chặn QA | Bị chặn UAT |
|---|---|---|---|---|
| Khách hàng & Liên hệ | Đạt | Đạt | Đạt | Đạt |
| Bảo mật thông tin khách hàng và dữ liệu nhạy cảm | Đạt | Đạt | Đạt | Đạt |
| Chăm sóc khách hàng, hỗ trợ và bảo hành | Đạt | Đạt | Đạt | Đạt |
| Tổng đài điện thoại | Đạt | Đạt | Đạt | Đạt |
| Cài đặt CRM | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận |
| Tiếp thị qua thư điện tử | Đạt | Đạt | Đạt | Đạt |
| Kho hàng & Xuất nhập tồn | Đạt | Đạt | Đạt | Đạt |
| Chiến dịch, cơ hội, tự động hóa và trang đích | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |
| Đơn hàng, Báo giá & Hợp đồng | Đạt | Đạt | Đạt | Đạt |
| Sản phẩm & Chính sách giá/quà/điểm | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận |
| Tiếp thị qua tin nhắn | Đạt | Đạt | Đạt | Đạt |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | Đạt | Đạt | Đạt | Đạt |
| Zalo ZNS | Đạt | Đạt | Đạt | Đạt |
| Khảo sát / Bình chọn nội bộ | Đạt | Đạt | Đạt | Đạt |
| Cài đặt chung & Tích hợp | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận |
| Google Sheets | Đạt | Đạt | Đạt | Đạt |
| KiotViet | Đạt | Đạt | Đạt | Đạt |
| KiotViet Salon | Thiếu ca | Thiếu ca | Thiếu ca | Thiếu ca |
| Phòng ban & Sơ đồ tổ chức | Đạt | Đạt | Đạt | Đạt |
| Thảo luận & Bình luận | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận |
| Phân quyền & Xác thực tài khoản | Đạt | Đạt | Đạt | Đạt |
| Người dùng / Nhân viên | Đạt | Đạt | Đạt | Đạt |
| Hạch toán & Báo cáo tài chính | Đạt | Đạt | Đạt | Đạt |
| Ngân sách | Đạt | Đạt | Đạt | Đạt |
| Yêu cầu chi phí | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |
| Quản lý Quỹ tiền | Đạt | Đạt | Đạt | Đạt |
| Trao đổi trên Quỹ | Đạt | Đạt | Đạt | Đạt |
| Phiếu thu, Phiếu chi & Chuyển quỹ | Đạt | Đạt | Đạt | Đạt |
| Công nợ phải thu / phải trả | Đạt | Đạt | Đạt | Đạt |
| Hồ sơ nhân sự | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận |
| Hợp đồng lao động | Thiếu ca | Thiếu ca | Thiếu ca | Thiếu ca |
| Sự cố nhân sự | Đạt | Đạt | Đạt | Đạt |
| Bảo hiểm nhân sự | Đạt | Đạt | Đạt | Đạt |
| Đơn từ & Phê duyệt nhân sự | Đạt | Đạt | Đạt | Đạt |
| Bảng lương & Tính lương | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận |
| Tạm ứng lương | Đạt | Đạt | Đạt | Đạt |
| Nhật ký truy cập dữ liệu nhạy cảm HRM | Đạt | Đạt | Đạt | Đạt |
| Cài đặt nhân sự | Đạt | Đạt | Đạt | Đạt |
| Thuế thu nhập cá nhân | Đạt | Đạt | Đạt | Đạt |
| Phúc lợi & Khen thưởng | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận |
| Chấm công | Đạt | Đạt | Đạt | Đạt |
| Cài đặt tiêu chí KPI | Đạt | Đạt | Đạt | Đạt |
| Nhóm chỉ tiêu KPI | Đạt | Đạt | Đạt | Đạt |
| nhóm chỉ tiêu danh mục | Đạt | Đạt | Đạt | Đạt |
| Phiếu giao KPI | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận | Thiếu kết luận |
| Tính toán chỉ số KPI | Đạt | Đạt | Đạt | Đạt |
| Cấu hình KPI | Đạt | Đạt | Đạt | Đạt |
| Cài đặt KPI | Thiếu ca | Thiếu ca | Đạt | Đạt |
| Lịch đi tuyến & Check-in điểm bán | Đạt | Đạt | Đạt | Đạt |
| Quyền truy cập & thao tác theo phân hệ | Đạt | Đạt | Đạt | Đạt |
| Quản lý Dự án | Đạt | Đạt | Đạt | Đạt |
| Quản lý Công việc | Đạt | Đạt | Đạt | Đạt |

## Các trường hợp đã sửa từ vòng 5

| Tình huống | Nguồn | QA | UAT |
|---|---|---|---|
| Ở sổ máy cho mượn, máy đã sát khuẩn nhưng thẻ không còn hạn. Tôi quét thẻ mượn. Muốn biết kết quả khi nhấn xuất máy dự phòng | independent-flow-0bee | Đạt | Đạt |
| Khách đã ký. Tôi thấy bảo lãnh không còn hạn nên vào hồ sơ gia hạn, nhập ngày đáo hạn rồi thử kéo dài thời hạn | independent-flow-d5bd | Đạt | Đạt |
| Ở hồ sơ đối tác, đối tác đã đăng ký nhưng chứng thư không còn hạn. Tôi chọn miền tin cậy. Muốn biết kết quả khi nhấn đăng ký miền nhận | independent-flow-be7d | Đạt | Đạt |
| Chủ máy đã xác nhận. Tôi thấy mã đăng ký không còn hạn nên vào trang thiết bị tin cậy, quét mã đăng ký rồi thử ghi danh thiết bị | independent-flow-ae2d | Đạt | Đạt |
| Tôi được giao rà lại danh sách cố vấn. Nhân viên đã qua đào tạo và chương trình còn chỗ. Tôi đã thực hiện bước chọn người hướng dẫn rồi mới ghép cặp cố vấn | independent-flow-ddfd | Đạt | Đạt |
| Bên tôi ghi nhận kế hoạch đã duyệt. Nguồn cấp còn dư. Lúc thao tác trên dự toán mua thiết bị tôi nhập mã yêu cầu rồi giữ ngân sách mua sắm | independent-flow-275b | Đạt | Đạt |
| Ở hòm thư chứng từ, biên lai đã quét nhưng hạn giải đáp không còn hiệu lực. Tôi chọn người nhận. Muốn biết kết quả khi nhấn chuyển thắc mắc | independent-flow-9093 | Đạt | Đạt |
| Kỳ thu đã mở. Tôi thấy thẻ không còn hiệu lực nên vào bảng thu bảo hiểm, chọn địa bàn rồi thử kết xuất danh sách thu | independent-flow-bb02 | Đạt | Đạt |
| Tôi được giao rà lại sổ xin làm từ xa. Máy tính đã đăng ký và tuần làm việc còn mở. Tôi đã thực hiện bước nhập địa điểm rồi mới xin làm từ xa | independent-flow-9a1a | Đạt | Đạt |
| Ở sổ quyết toán năm, tờ khai đã duyệt nhưng chữ ký không còn hạn. Tôi nhập mã cá nhân. Muốn biết kết quả khi nhấn cấp chứng từ khấu trừ | independent-flow-8c0c | Đạt | Đạt |
| Phiếu đã phát hành. Tôi thấy hạn góp ý không còn mở nên vào sổ phản hồi mục tiêu, nhập lý do rồi thử đề nghị thương lượng | independent-flow-bf2e | Đạt | Đạt |
| Ở bảng nguồn lực dự án, kế hoạch đã ký nhưng nhóm kỹ thuật không còn người. Tôi chọn vai trò. Muốn biết kết quả khi nhấn điều động kỹ sư | independent-flow-00a1 | Đạt | Đạt |
| Bảng tính đã gửi thành công một lượt hồ sơ và tạo cơ hội. Tôi tắt “Kích hoạt Google Sheets (bản cũ)”. Gửi thêm dòng mới rồi rà cả khách và cơ hội đã có | google-sheets-v1-enabled | Đạt | Đạt |
| Một tác vụ định kỳ đang xếp hàng với trang tính đã ghép cột. Tôi tắt Kích hoạt Google Sheets v2 trước khi đến lượt chạy và rà tác vụ đang chờ | google-sheets-v2-enabled | Đạt | Đạt |
| Tôi đặt Độ dài số điện thoại là 10 trên hồ sơ khách. Tạo khách mới rồi gõ số gồm 11 chữ số, giữ nguyên những trường còn lại để rà giới hạn này | truong-khach-gioi-han-do-dai-dien-thoai | Đạt | Đạt |
| Nhân sự đổi Số tiền phụ cấp ăn trưa tối đa được miễn thuế giữa tháng. Kỳ lương còn mở và mức thứ hai còn hiệu lực đến hết tháng. Tính lại bảng lương chưa chốt rồi rà phần chịu thuế | muc-mien-thue-phu-cap-an-trua | Đạt | Đạt |
| Ở mục Cài đặt phần trăm lương P3 tôi chọn đúng phòng kinh doanh và đặt hiệu lực trọn tháng. Nhập tỷ lệ KPI tháng, chạy lương và rà phần P3 lấy từ hợp đồng | ty-le-luong-p3-theo-phong-ban | Đạt | Đạt |
| Trong Tìm kiếm khách hàng CRM KiotViet tôi chọn thêm email. Nhận một khách có mã chưa khớp nhưng trùng email rồi kiểm tra thứ tự dò trước khi lập hồ sơ | kiotviet-doi-chieu-khach | Đạt | Đạt |
| Tôi mở Trạng thái vận đơn cho phép tạo đơn KiotViet tại gian hàng thử và để trống danh sách. Nhận một hóa đơn thường rồi kiểm tra phạm vi lọc trước khi chuyển thành đơn | kiotviet-trang-thai-van-don | Đạt | Đạt |

## Cấu hình dùng để sửa thêm

| Tình huống | Nguồn | QA | UAT |
|---|---|---|---|
| Trước khi nhân viên lập báo giá cho khách sỉ, tôi bật “Sử dụng quy trình duyệt Báo giá”. Nhân viên lưu bản chào giá đầu tiên và kiểm tra có qua bước tự duyệt hay không | duyet-bao-gia | Đạt | Đạt |
| Đơn đã hủy nằm trong danh sách của trưởng vùng. Tôi tắt “Không cho phép sửa đơn hàng khi đã duyệt”. Trưởng vùng muốn đổi mô tả nên cần rà điều kiện chặn còn lại | chan-sua-don-da-duyet | Đạt | Đạt |
| Kế toán bật Khóa hạch toán, chọn kỳ quý rồi đặt thời gian cho phép. Nhập chứng từ thuộc kỳ cũ vào đúng ngày mốc để kiểm tra hiệu lực khóa | khoa-hach-toan | Đạt | Đạt |
| Tôi bật “Không cho phép thay đổi số lượng sản phẩm”. Hợp đồng đã có một đơn được duyệt. Khi lập thêm đơn cho cùng biến thể, người bán cần rà số lượng còn được đặt | don-hang-tu-hop-dong-gioi-han-so-luong | Đạt | Đạt |
| Tôi tắt tùy chọn Có sử dụng đơn hàng bán lẻ trên kết nối Nhanh VN. Chi nhánh tiếp tục lập đơn tại quầy, tôi rà phạm vi dừng nhận đơn | nhanh-vn-dong-bo-don-ban-le | Đạt | Đạt |
| Tôi tắt “Bắt buộc nhập trường” trên ô mã phụ. Sau đó nhân viên nhập giá trị sai định dạng vào ô này và gửi biểu mẫu, cần rà các kiểm tra vẫn còn hiệu lực | truong-bat-buoc | Đạt | Đạt |
| Một mã nội bộ đã có giá trị. Tôi bật “Ẩn khi thêm mới / Sửa”. Mở lại màn hình sửa rồi đối chiếu dữ liệu cũ và quyền truy cập | truong-an-khi-them-sua | Đạt | Đạt |
| Hai hồ sơ cũ có cùng mã tham chiếu. Tôi tắt Cho phép trùng dữ liệu trên trường có hỗ trợ, rồi thử ghi hồ sơ thứ ba và đối chiếu hai bản cũ | truong-duy-nhat-khach-hang | Đạt | Đạt |
| Một tài khoản đã tự cấu hình xác thực hai lớp. Quản trị tắt “Bắt buộc với tất cả người dùng trong hệ thống” rồi kiểm tra ảnh hưởng lên cài đặt cá nhân đó | xac-thuc-hai-lop-bat-buoc | Đạt | Đạt |
| Tôi tắt Yêu cầu quản lý phê duyệt Autofly trong một bước chưa từng có cấu hình duyệt. Chạy thử bước rồi rà điều kiện, lượt dùng và quyền dữ liệu | autofly-yeu-cau-quan-ly-duyet | Đạt | Đạt |
| Tôi đặt Cho phép về sớm bằng 0. Nhân viên quẹt thẻ ra trong giờ nghỉ trưa. Khi tổng hợp công, tôi rà số phút được trừ và quy tắc riêng giờ nghỉ | so-phut-ve-som-cho-phep | Đạt | Đạt |
| Trong Giới hạn sàn và trần tỷ lệ hoàn thành KPI, tôi chọn Không chặn. Chạy lại chỉ tiêu tăng đã vượt mục tiêu rồi kiểm tra khả năng vượt trần | chan-ty-le-hoan-thanh-chi-tieu-kpi | Đạt | Đạt |

## Các cấu hình kiểm tra sau cùng

| Tình huống | Nguồn | QA | UAT |
|---|---|---|---|
| Quỹ công đoàn đã thiết kế hai bước xử lý. Sau khi bật Sử dụng quy trình duyệt Quỹ, kế toán lập một phiếu thu mới. Kiểm tra liệu phiếu có đi theo đường chuyển trạng thái của quỹ không dùng quy trình nữa không | su-dung-quy-trinh-duyet-quy | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |
| Tôi tắt Giới hạn xem giá in phiếu kho theo quyền xem đơn hàng. Người trực kho chưa xem được đơn nguồn nhưng có quyền in. Họ thử in bản kèm giá để rà các ràng buộc còn lại | kho-gia-in-theo-quyen-xem-don | Đạt | Đạt |
| Tôi tắt Chỉ tích điểm cho số tiền thanh toán thực tế. Một khách vừa trả một phần bằng điểm. Tính thử tỷ lệ thưởng cho đơn và rà điều kiện để khách được thưởng | tich-diem-bo-phan-tra-bang-diem | Đạt | Đạt |
| Tôi bật Cho phép thay đổi nguồn khách hàng. Người lập chưa được phân quyền sửa đầy đủ, họ thử đổi nguồn trong hồ sơ. Rà riêng vai trò của công tắc này | khoa-doi-nguon-khach | Đạt | Đạt |
| Tôi bật Cho phép chọn nhiều giá trị cho ô sở trường. Người nhập chọn đồng thời hai mục rồi bỏ hết lựa chọn. Mở lại hồ sơ ở cả hai lần lưu để kiểm tra | truong-danh-sach-chon-nhieu | Đạt | Đạt |
| Điểm ghé ở bên ngoài bán kính. Tôi tắt Kiểm tra vị trí đi tuyến nghiêm ngặt và thử ghi nhận từ điểm đó. Rà riêng điều kiện khoảng cách và những yêu cầu khác | di-tuyen-kiem-tra-vi-tri | Đạt | Đạt |
| Tôi bật Buộc đăng nhập lại khi áp dụng xác thực hai lớp trong lúc nhóm tư vấn còn phiên làm việc. Lưu thay đổi rồi rà mốc yêu cầu đăng nhập lại | xac-thuc-hai-lop-dang-xuat-ngay | Đạt | Đạt |
| Sau khi tắt Sử dụng quy trình duyệt hợp đồng, tôi tạo hợp đồng mua vật tư. Cần phân biệt việc không gắn bước mới với việc chứng từ đã được duyệt | hop-dong-dung-quy-trinh | Đạt | Đạt |
| Tôi đặt Số ngày phép hàng tháng bằng 0 rồi lưu cho kỳ tới. Một nhân viên đủ điều kiện cả tháng. Khi chạy cộng phép cần phân biệt mức đã lưu với trường chưa khai báo | so-ngay-phep-hang-thang | Đạt | Đạt |
| Tôi đặt Cho phép đi muộn là 0. Bản ghi quẹt thẻ nằm ngay sau giờ vào ca. Chạy thống kê và rà cách giải quyết phần giây cuối phút | so-phut-di-muon-cho-phep | Đạt | Đạt |
| Trưởng nhóm bật Dùng một mức chỉ tiêu KPI cho mọi tháng. Cùng chức danh có một phiếu khác chỉ giao tháng chín. Kích hoạt phiếu năm để rà những tháng được kiểm tra trùng | chi-tieu-kpi-theo-thang-chon | Đạt | Đạt |
| Bộ phận trực không còn giới hạn ca đêm. Tôi tắt Giới hạn khung giờ tự động tiếp nhận, giữ tính năng tự nhận. Tạo yêu cầu ngoài giờ cũ rồi kiểm tra trường hợp quy tắc còn chạy | khung-gio-tu-tiep-nhan-ho-tro | Đạt | Đạt |

## Phương pháp và giới hạn

- Chạy hai bản trên cùng câu hỏi, cùng nguồn và cùng tiêu chí. Kiểm tra câu hỏi và mã nguồn chưa dùng trong các bộ đối chiếu. Bộ giả lập loại các câu trùng nội dung theo phép chuẩn hóa và áp dụng ngưỡng Jaccard nhỏ hơn 0,60 so với lịch sử. Hai câu đối chứng trong một cặp cố ý gần nhau. Nhiều thuật ngữ trùng nguyên văn với tài liệu thử.
- Người phát triển cũng soạn câu hỏi. Bộ 208 yêu cầu được soạn sau khi cố định phần xử lý quy trình. Kết quả này được giữ nguyên cho vòng 6 rồi chuyển thành hồi quy ở [vòng 7](QA_UAT_ROUND_7.md). Sau lần sửa cấu hình cuối, bộ được chạy lại nguyên vẹn. Bộ 24 yêu cầu cấu hình sau cùng có câu hỏi và mã tùy chọn mới, nhưng nghiệp vụ có thể từng xuất hiện trong tài liệu hỏi đáp.
- Hệ thống còn hạn chế với hai lớp phủ định liên tiếp trong câu hỏi và một số cách diễn đạt điều kiện thay thế. Bộ đo tập trung vào một ca cho mỗi yêu cầu. Các câu đạt vẫn cần người phụ trách kiểm tra trước khi dùng.
- Kho tri thức báo mã giao diện và máy chủ khác phiên bản lưu trong danh mục. Chưa xác nhận kết quả trên phiên bản CRM đang triển khai.
- Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat` để phát lại 1.530 yêu cầu. Kiểm tra hồi quy chỉ xác nhận không mất tiêu chí đã đạt. Sau công bố, các câu mới được giữ làm hồi quy.

[Dữ liệu đối chiếu từng yêu cầu](qa-uat-round-six.json.gz) · [Vòng 5](QA_UAT_ROUND_5.md)

Mã bản trước `27a78f2bdc81a4d8b1401fd642cd64c5b8f4e36e23b705a82efbf0c471fb86bf`, lần kiểm tra cấu hình đầu `e2f21979a7e5b1cbc54b1a1d7219a49285c4b2f4c6e895152a451df3a74f509a` và bản cuối `9a9e89585a744dbaaddfb820bba31c67ebffc09f6219529f055c650d35cafa78`.
