# QA và UAT trên 52 phân hệ · Vòng 8

Ngày 27/12/2026. **24/24 yêu cầu cần sửa đã đạt**. Bộ quy trình độc lập cuối vòng đạt **198/208**. Có 47/52 phân hệ đạt đủ bốn yêu cầu. Bộ câu hỏi mới về các cấu hình Getfly đã biết đạt **16/16**.

## So sánh hai phiên bản trên cùng câu hỏi

| Nhóm yêu cầu | Đầu vòng | Cuối vòng | QA cuối vòng | UAT cuối vòng |
|---|---:|---:|---:|---:|
| 16 yêu cầu quy trình cần sửa | 0/16 | 16/16 | 8/8 | 8/8 |
| 8 yêu cầu cấu hình cần sửa | 0/8 | 8/8 | 4/4 | 4/4 |
| Toàn bộ quy trình vòng 7 | 192/208 | 208/208 | 104/104 | 104/104 |
| Toàn bộ cấu hình mới của vòng 7 | 12/20 | 20/20 | 10/10 | 10/10 |
| Tất cả bộ cũ, gồm các nhóm trên | 1656/1758 | 1682/1758 | 841/879 | 841/879 |
| Quy trình cuối vòng, nhánh cho phép | 22/104 | 94/104 | 47/52 | 47/52 |
| Quy trình cuối vòng, nhánh từ chối | 20/104 | 104/104 | 52/52 | 52/52 |
| Quy trình cuối vòng, cả hai nhánh | 42/208 | 198/208 | 99/104 | 99/104 |
| Câu hỏi mới trên cấu hình đã biết | 12/16 | 16/16 | 8/8 | 8/8 |

Các dòng có phạm vi chồng lấp. Không cộng các dòng để tính điểm. Mỗi tình huống được gửi hai lần, một lần cho QA và một lần cho UAT. Hệ thống không mất tiêu chí đã đạt trên các bộ hồi quy.

## Cách sửa và kết quả giữa vòng

- Gắn trạng thái với đúng đối tượng khi có phủ định. Tách quyền được thực hiện, việc gỡ một rào cản và kết quả đã thực hiện. Ví dụ, quyền xem trước chỉ xác nhận phạm vi xem trước. Một lệnh mang tên “cho phép” vẫn có thể bị từ chối.
- Bốn cấu hình cần sửa gồm độ rộng cột, danh sách thuộc tính để trống, thời điểm bắt buộc xác thực hai lớp và ngày nhắc chốt công. Giữ đơn vị, mốc thời gian, tiền đề và phép tính có căn cứ. Ví dụ, độ rộng 3 với hệ số 100 tương ứng 300 điểm ảnh.
- Sau lần sửa đầu, bộ quy trình bổ sung đạt 126/208 và bộ cấu hình bổ sung đạt 8/14. Đã chuyển cả hai thành hồi quy và giữ kết quả lần đầu trong dữ liệu đối chiếu. Sau lần sửa thứ hai, hai bộ này đạt 208/208 và 14/14.
- Lần sửa thứ hai phân biệt người thao tác với trường dữ liệu, giữ ranh giới câu khi kiểm tra ngoại lệ, nhận diện quyền có giới hạn và giữ giá trị tiền dài. Tách trạng thái thiếu bản hiệu lực khỏi thao tác tắt tính năng. Các bước này dùng chung cho các phân hệ.

## Điều còn thiếu trong bộ độc lập cuối vòng

Cả 10 yêu cầu chưa đạt đều có đúng nguồn, dữ liệu, thứ tự, kết quả và tiêu chí theo vai trò. Hệ thống vẫn kết luận một phần nên các yêu cầu này chưa được tính là đạt.

Cả năm tình huống đều nêu trực tiếp “đã duyệt” và “đợt xử lý chưa đóng”, trong khi tài liệu diễn đạt bằng phủ định của nhóm “chưa duyệt hoặc đợt xử lý đã đóng”. Cần kiểm tra bước đối chiếu phạm vi khi chuyển từ điều kiện nhóm sang từng trạng thái. Chưa sử dụng các câu này để chỉnh bản cuối.

## Ví dụ UAT về quyền có giới hạn

| Nội dung | Được phép | Từ chối |
|---|---|---|
| Yêu cầu | Vì đội hỗ trợ đã nhận bàn giao, tôi vào tủ lưu số định danh ẩn. Kiểm tra thực tế cho thấy giấy giới thiệu còn hiệu lực. Sau bước chọn dòng che một phần, tôi nhấn so khớp số cuối. Soạn một tình huống UAT. | Vì đội hỗ trợ đã nhận bàn giao, tôi vào tủ lưu số định danh ẩn. Kiểm tra thực tế cho thấy giấy giới thiệu không còn hiệu lực. Sau bước chọn dòng che một phần, tôi nhấn so khớp số cuối. Soạn một tình huống UAT. |
| Tiền đề | đội hỗ trợ đã nhận bàn giao. không đúng là giấy giới thiệu không còn hiệu lực. | đội hỗ trợ đã nhận bàn giao. giấy giới thiệu không còn hiệu lực. |
| Thao tác | Mở tủ lưu số định danh ẩn. Chọn dòng che một phần. Nhấn so khớp số cuối. Đối chiếu kết quả trên A01 sau bước cuối với trạng thái ban đầu. | Mở tủ lưu số định danh ẩn. Chọn dòng che một phần. Nhấn so khớp số cuối. Đối chiếu kết quả trên A01 sau bước cuối với trạng thái ban đầu. |
| Kết quả | chuyên viên chỉ được phép đối chiếu ba số cuối. | phần mềm từ chối yêu cầu so khớp số cuối. |
| Không đạt khi | Đã thực hiện đủ các bước nhưng thiếu hoặc sai kết quả “chuyên viên chỉ được phép đối chiếu ba số cuối”. | Đã thực hiện đủ các bước nhưng thiếu hoặc sai kết quả “phần mềm từ chối yêu cầu so khớp số cuối”. |

## Bộ độc lập theo phân hệ

| Phân hệ | QA cho phép | UAT cho phép | QA từ chối | UAT từ chối |
|---|---|---|---|---|
| Khách hàng & Liên hệ | Đạt | Đạt | Đạt | Đạt |
| Bảo mật thông tin khách hàng và dữ liệu nhạy cảm | Đạt | Đạt | Đạt | Đạt |
| Chăm sóc khách hàng, hỗ trợ và bảo hành | Một phần | Một phần | Đạt | Đạt |
| Tổng đài điện thoại | Đạt | Đạt | Đạt | Đạt |
| Cài đặt CRM | Đạt | Đạt | Đạt | Đạt |
| Tiếp thị qua thư điện tử | Đạt | Đạt | Đạt | Đạt |
| Kho hàng & Xuất nhập tồn | Đạt | Đạt | Đạt | Đạt |
| Chiến dịch, cơ hội, tự động hóa và trang đích | Đạt | Đạt | Đạt | Đạt |
| Đơn hàng, Báo giá & Hợp đồng | Đạt | Đạt | Đạt | Đạt |
| Sản phẩm & Chính sách giá/quà/điểm | Đạt | Đạt | Đạt | Đạt |
| Tiếp thị qua tin nhắn | Đạt | Đạt | Đạt | Đạt |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | Đạt | Đạt | Đạt | Đạt |
| Zalo ZNS | Đạt | Đạt | Đạt | Đạt |
| Khảo sát / Bình chọn nội bộ | Đạt | Đạt | Đạt | Đạt |
| Cài đặt chung & Tích hợp | Một phần | Một phần | Đạt | Đạt |
| Google Sheets | Đạt | Đạt | Đạt | Đạt |
| KiotViet | Đạt | Đạt | Đạt | Đạt |
| KiotViet Salon | Đạt | Đạt | Đạt | Đạt |
| Phòng ban & Sơ đồ tổ chức | Đạt | Đạt | Đạt | Đạt |
| Thảo luận & Bình luận | Đạt | Đạt | Đạt | Đạt |
| Phân quyền & Xác thực tài khoản | Đạt | Đạt | Đạt | Đạt |
| Người dùng / Nhân viên | Đạt | Đạt | Đạt | Đạt |
| Hạch toán & Báo cáo tài chính | Đạt | Đạt | Đạt | Đạt |
| Ngân sách | Đạt | Đạt | Đạt | Đạt |
| Yêu cầu chi phí | Đạt | Đạt | Đạt | Đạt |
| Quản lý Quỹ tiền | Đạt | Đạt | Đạt | Đạt |
| Trao đổi trên Quỹ | Một phần | Một phần | Đạt | Đạt |
| Phiếu thu, Phiếu chi & Chuyển quỹ | Đạt | Đạt | Đạt | Đạt |
| Công nợ phải thu / phải trả | Đạt | Đạt | Đạt | Đạt |
| Hồ sơ nhân sự | Đạt | Đạt | Đạt | Đạt |
| Hợp đồng lao động | Đạt | Đạt | Đạt | Đạt |
| Sự cố nhân sự | Đạt | Đạt | Đạt | Đạt |
| Bảo hiểm nhân sự | Đạt | Đạt | Đạt | Đạt |
| Đơn từ & Phê duyệt nhân sự | Đạt | Đạt | Đạt | Đạt |
| Bảng lương & Tính lương | Đạt | Đạt | Đạt | Đạt |
| Tạm ứng lương | Đạt | Đạt | Đạt | Đạt |
| Nhật ký truy cập dữ liệu nhạy cảm HRM | Đạt | Đạt | Đạt | Đạt |
| Cài đặt nhân sự | Đạt | Đạt | Đạt | Đạt |
| Thuế thu nhập cá nhân | Một phần | Một phần | Đạt | Đạt |
| Phúc lợi & Khen thưởng | Đạt | Đạt | Đạt | Đạt |
| Chấm công | Đạt | Đạt | Đạt | Đạt |
| Cài đặt tiêu chí KPI | Đạt | Đạt | Đạt | Đạt |
| Nhóm chỉ tiêu KPI | Đạt | Đạt | Đạt | Đạt |
| nhóm chỉ tiêu danh mục | Đạt | Đạt | Đạt | Đạt |
| Phiếu giao KPI | Đạt | Đạt | Đạt | Đạt |
| Tính toán chỉ số KPI | Đạt | Đạt | Đạt | Đạt |
| Cấu hình KPI | Đạt | Đạt | Đạt | Đạt |
| Cài đặt KPI | Đạt | Đạt | Đạt | Đạt |
| Lịch đi tuyến & Check-in điểm bán | Đạt | Đạt | Đạt | Đạt |
| Quyền truy cập & thao tác theo phân hệ | Đạt | Đạt | Đạt | Đạt |
| Quản lý Dự án | Một phần | Một phần | Đạt | Đạt |
| Quản lý Công việc | Đạt | Đạt | Đạt | Đạt |

## Câu hỏi mới trên cấu hình Getfly đã biết

| Tình huống | Mã tùy chọn | QA | UAT |
|---|---|---|---|
| Tôi bật Sử dụng quy trình duyệt Báo giá cho nhóm kinh doanh dự án. Tổ trưởng lập báo giá đầu tiên trong buổi bàn giao và kiểm tra trạng thái ngay sau lúc tạo | duyet-bao-gia | Đạt | Đạt |
| Tôi tắt Giới hạn xem giá in phiếu kho theo quyền xem đơn hàng. Thủ kho có quyền in, không xem được đơn liên kết và chọn mẫu có đơn giá. Cần tách điều kiện xem đơn với điều kiện in | kho-gia-in-theo-quyen-xem-don | Đạt | Đạt |
| Tôi bật Cho phép thay đổi nguồn khách hàng. Nhân viên sửa nguồn của khách từ tờ rơi sang giới thiệu. Tôi muốn kiểm tra riêng điều kiện của công tắc, giữ nguyên quyền hiện tại | khoa-doi-nguon-khach | Đạt | Đạt |
| Tôi tắt Cho phép chọn nhiều giá trị cho danh sách phương tiện liên hệ. Nhân viên chọn lần lượt thư giấy và gọi điện rồi rà số lựa chọn có thể giữ | truong-danh-sach-chon-nhieu | Đạt | Đạt |
| Đã chọn chế độ bắt buộc. Tôi đặt Thời điểm bắt buộc xác thực hai lớp lúc 16:45. Thử hai phiên đăng nhập cách nhau một phút ở hai bên mốc này | xac-thuc-hai-lop-thoi-diem | Đạt | Đạt |
| Tôi tắt Yêu cầu quản lý phê duyệt Autofly. Bước vừa dựng chưa từng có thiết lập duyệt riêng. Tôi muốn kiểm tra cơ chế chọn chế độ và các lượt dùng còn lại | autofly-yeu-cau-quan-ly-duyet | Đạt | Đạt |
| Không có cấu hình Bảo hiểm doanh nghiệp trả phủ trọn tháng. Nhóm lương chạy thử riêng phần công ty nhằm đối chiếu tỷ lệ trên phần mềm | ty-le-bao-hiem-doanh-nghiep | Đạt | Đạt |
| Tôi bật Tính phép năm cho thời gian thử việc. Một nhân viên mới chỉ ký hợp đồng thử việc và chưa có bản chính thức. Đối chiếu lúc bộ cộng phép xét lại mốc | phep-nam-trong-thu-viec | Đạt | Đạt |

## Kiểm tra hồi quy và các vai trò khác

Tổng cộng 2118/2204 yêu cầu đã đạt trên 19 bộ QA và UAT. Con số này gồm cả câu đã dùng để sửa lỗi. Hai bộ cuối đã được phát lại và cho kết quả giống lần đo đầu tiên trên cùng bản cuối.

Đối chiếu 1.280 và 88 trường hợp của 11 nhóm người dùng không ghi nhận tiêu chí bị mất. Đã kiểm tra 4.400 lượt theo vai trò trên 400 nguồn, 417 lượt đánh giá nâng cao và 162 bài kiểm tra cơ chế sinh và chấm ca. Các phép đo này không chứng minh mọi câu hỏi của 11 nhóm đều đã đạt.

## Cách kiểm chứng và giới hạn

- Đo qua MCP trên hai phiên bản bằng cùng câu hỏi, cùng tiêu chí và cùng tài liệu. Lưu thêm bản giữa vòng cho các bộ đã dùng để sửa lỗi. Kiểm tra vai trò, nguồn, số ca, dữ liệu, kết quả, trạng thái đầy đủ, tiêu chí không đạt và tính nhất quán giữa QA với UAT. Quy trình mới còn kiểm tra thứ tự bước, tiền đề, loại ca QA và đổi kết quả khi đảo điều kiện.
- Bộ cuối dùng 52 tài liệu giả lập mới nạp vào bản sao tạm, mỗi tài liệu có hai nhánh và hai vai trò. Cố định mã trước khi soạn bộ cuối. Kiểm tra trùng mã, câu hỏi, nội dung và độ trùng tập từ dưới 0,60 với lịch sử. Người phát triển cũng soạn bộ kiểm tra. Một số mẫu câu lặp lại và thường giữ nguyên tên thao tác từ tài liệu.
- Kho tiếng Việt phiên bản 3.0.0 có 6.129 mục hỏi đáp và 54 tùy chọn. Cả 54 mã tùy chọn đã xuất hiện trong các bộ trước lần đo cuối. 16 yêu cầu cấu hình cuối dùng câu hỏi mới trên 8 tùy chọn đã biết. Kết quả phản ánh khả năng sinh kịch bản, chưa xác nhận thao tác trên CRM thật hay nghiệm thu của người dùng. Phiên bản nguồn giao diện và máy chủ khác bản ghi đồng bộ nên kiểm tra kho tri thức chưa đạt.
- Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat` để phát lại 2.204 yêu cầu và đối chiếu các tiêu chí đã đạt. Mã Git nền `70c9b89` có thay đổi trong thư mục làm việc. Mã nhận diện máy chủ đầu vòng, giữa vòng và cuối vòng lần lượt là `3205a0a8f468930b36a8653c592b2a1409f615df37358f3d067897ddda747c73`, `c2504d9582c75c1c7f17e5acce7eae20b9d7730f345cf0405c15841b2110a60a` và `abcc2ab74da138bfda93b01e4f94fee2d331f3c477a74d47e0a33437f990c10c`.

[Kết quả từng yêu cầu](qa-uat-round-eight.json.gz) · [Vòng 7](QA_UAT_ROUND_7.md)
