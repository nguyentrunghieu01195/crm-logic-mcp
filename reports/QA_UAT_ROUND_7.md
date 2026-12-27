# Kết quả QA và UAT trên 52 phân hệ · Vòng 7

Ngày 27/12/2026. **38/38 câu cần sửa đã đạt**. Trên bộ độc lập cuối cùng, hệ thống đạt **192/208 yêu cầu**. Có 44/52 phân hệ đạt đủ cả hai nhánh cho QA và UAT. Bộ kiểm tra mới từ cấu hình Getfly đạt 12/20.

## So sánh trên cùng câu hỏi

| Bộ đo | Trước khi sửa | Vòng 6 | Vòng 7 | QA vòng 7 | UAT vòng 7 |
|---|---:|---:|---:|---:|---:|
| Quy trình cũ có 24 câu trượt | 80/104 | 104/104 | 104/104 | 52/52 | 52/52 |
| Cấu hình cũ có 14 câu trượt | 12/26 | 26/26 | 26/26 | 13/13 | 13/13 |
| Quy trình vòng 6 đã chuyển sang hồi quy | 38/208 | 158/208 | 208/208 | 104/104 | 104/104 |
| Cấu hình bổ sung vòng 6 | 20/24 | 24/24 | 24/24 | 12/12 | 12/12 |
| Cấu hình kiểm tra cuối vòng 6 | 18/24 | 22/24 | 24/24 | 12/12 | 12/12 |
| Quy trình giả lập độc lập cuối cùng | 0/208 | 96/208 | 192/208 | 96/104 | 96/104 |
| Cấu hình Getfly mới kiểm tra | 6/20 | 12/20 | 12/20 | 6/10 | 6/10 |

Toàn bộ 1.274 câu gốc tăng từ 1158/1274 lên 1196/1274. Không mất tiêu chí từng đạt. Các tỷ lệ tính theo yêu cầu sinh kịch bản, chưa phải kết quả chạy nghiệp vụ trên CRM hay nghiệm thu của người dùng cuối.

## Bộ độc lập về phủ định

Có 52 quy trình mới, mỗi phân hệ một quy trình. Mỗi quy trình có hai câu hỏi chỉ khác trạng thái cần kiểm tra, mỗi câu được gửi cho cả QA và UAT. Một phân hệ được tính đạt đủ khi cả bốn câu đạt và kết quả đổi đúng giữa hai nhánh.

| Dạng câu hỏi và quy tắc | Đạt | Phân hệ đạt đủ |
|---|---:|---:|
| Hai lớp phủ định liên tiếp trong câu hỏi | 52/52 | 13/13 |
| Phủ định bằng “không phải rằng” và nhánh phủ định trong tài liệu | 50/52 | 12/13 |
| Phủ định kết hợp điều kiện “và” | 42/52 | 8/13 |
| Phủ định nhóm điều kiện “hoặc” | 48/52 | 11/13 |

| Nhánh | Trước khi sửa | Vòng 6 | Vòng 7 |
|---|---:|---:|---:|
| Được thực hiện | 0/104 | 42/104 | 88/104 |
| Bị chặn | 0/104 | 54/104 | 104/104 |

## Lỗi còn lại

| Bộ mới | Khác hoặc thiếu nguồn | Có nguồn nhưng thiếu ca | Có ca nhưng chưa kết luận | Kết luận đủ khi chưa đạt |
|---|---:|---:|---:|---:|
| Giả lập | 6 | 6 | 4 | 0 |
| Cấu hình Getfly | 6 | 2 | 0 | 0 |

Bộ cấu hình mới còn thiếu ca cho độ rộng cột, danh sách thuộc tính trống, thời điểm bắt buộc xác thực hai lớp và ngày nhắc chốt công. Cần rà cách nhận dạng trường có giá trị số hoặc thời điểm và cách chọn nguồn khi đầu vào để trống. Chưa tính các phản hồi một phần là đạt.

## Cơ chế đã thay đổi

- Phân biệt trạng thái dương và âm của cùng một đối tượng. Kiểm tra phủ định lồng nhau, nhóm điều kiện và dữ kiện mâu thuẫn. Giữ lại nguyên nhân chọn nhánh khi có nhiều điều kiện thay thế.
- Phân biệt thao tác trong tên màn hình với một bước đã thực hiện. Giữ dấu tiếng Việt khi cần phân biệt “có thẻ” với “có thể” và tách “không đúng là” khỏi yêu cầu không dùng tính năng.
- Đối chiếu tên, phiên bản, giá trị, lựa chọn và tác động của từng cài đặt. Chỉ coi 0 là một giá trị cấu hình đặc biệt khi có quy tắc tương ứng. Dùng cùng nguồn và kết quả cho hai vai trò.

## Ví dụ đối chứng từ một phân hệ giả lập

| Thành phần | Cho phép | Bị chặn |
|---|---|---|
| Câu hỏi | Tôi mở sổ khách giới thiệu sau khi biết đại diện đã xác nhận. Qua rà soát, không đúng là không phải mã giới thiệu hợp lệ. Tôi nhập tên người mời và bấm ghép người giới thiệu. Soạn một tình huống UAT. | Tôi mở sổ khách giới thiệu sau khi biết đại diện đã xác nhận. Qua rà soát, không đúng là không phải mã giới thiệu không hợp lệ. Tôi nhập tên người mời và bấm ghép người giới thiệu. Soạn một tình huống UAT. |
| Tiền đề | đại diện đã xác nhận. mã giới thiệu hợp lệ. | đại diện đã xác nhận. mã giới thiệu không hợp lệ. |
| Thao tác | Mở sổ khách giới thiệu. Nhập tên người mời. Nhấn ghép người giới thiệu. Đối chiếu kết quả trên A01 sau bước cuối với trạng thái ban đầu. | Mở sổ khách giới thiệu. Nhập tên người mời. Nhấn ghép người giới thiệu. Đối chiếu kết quả trên A01 sau bước cuối với trạng thái ban đầu. |
| Kết quả | tên người mời được lưu trên hồ sơ khách. | hệ thống chặn yêu cầu ghép người giới thiệu. |
| Không đạt khi | Đã thực hiện đủ các bước nhưng thiếu hoặc sai kết quả “tên người mời được lưu trên hồ sơ khách”. | Đã thực hiện đủ các bước nhưng thiếu hoặc sai kết quả “hệ thống chặn yêu cầu ghép người giới thiệu”. |

## Kết quả từng phân hệ trên bộ độc lập

| Phân hệ | QA cho phép | UAT cho phép | QA bị chặn | UAT bị chặn |
|---|---|---|---|---|
| Khách hàng & Liên hệ | Đạt | Đạt | Đạt | Đạt |
| Bảo mật thông tin khách hàng và dữ liệu nhạy cảm | Đạt | Đạt | Đạt | Đạt |
| Chăm sóc khách hàng, hỗ trợ và bảo hành | Đạt | Đạt | Đạt | Đạt |
| Tổng đài điện thoại | Thiếu ca | Thiếu ca | Đạt | Đạt |
| Cài đặt CRM | Đạt | Đạt | Đạt | Đạt |
| Tiếp thị qua thư điện tử | Đạt | Đạt | Đạt | Đạt |
| Kho hàng & Xuất nhập tồn | Thiếu ca | Thiếu ca | Đạt | Đạt |
| Chiến dịch, cơ hội, tự động hóa và trang đích | Đạt | Đạt | Đạt | Đạt |
| Đơn hàng, Báo giá & Hợp đồng | Đạt | Đạt | Đạt | Đạt |
| Sản phẩm & Chính sách giá/quà/điểm | Thiếu ca | Thiếu ca | Đạt | Đạt |
| Tiếp thị qua tin nhắn | Chưa kết luận | Chưa kết luận | Đạt | Đạt |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | Đạt | Đạt | Đạt | Đạt |
| Zalo ZNS | Đạt | Đạt | Đạt | Đạt |
| Khảo sát / Bình chọn nội bộ | Đạt | Đạt | Đạt | Đạt |
| Cài đặt chung & Tích hợp | Đạt | Đạt | Đạt | Đạt |
| Google Sheets | Đạt | Đạt | Đạt | Đạt |
| KiotViet | Đạt | Đạt | Đạt | Đạt |
| KiotViet Salon | Đạt | Đạt | Đạt | Đạt |
| Phòng ban & Sơ đồ tổ chức | Đạt | Đạt | Đạt | Đạt |
| Thảo luận & Bình luận | Đạt | Đạt | Đạt | Đạt |
| Phân quyền & Xác thực tài khoản | Đạt | Đạt | Đạt | Đạt |
| Người dùng / Nhân viên | Đạt | Đạt | Đạt | Đạt |
| Hạch toán & Báo cáo tài chính | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn | Đạt | Đạt |
| Ngân sách | Đạt | Đạt | Đạt | Đạt |
| Yêu cầu chi phí | Đạt | Đạt | Đạt | Đạt |
| Quản lý Quỹ tiền | Đạt | Đạt | Đạt | Đạt |
| Trao đổi trên Quỹ | Đạt | Đạt | Đạt | Đạt |
| Phiếu thu, Phiếu chi & Chuyển quỹ | Đạt | Đạt | Đạt | Đạt |
| Công nợ phải thu / phải trả | Đạt | Đạt | Đạt | Đạt |
| Hồ sơ nhân sự | Đạt | Đạt | Đạt | Đạt |
| Hợp đồng lao động | Đạt | Đạt | Đạt | Đạt |
| Sự cố nhân sự | Đạt | Đạt | Đạt | Đạt |
| Bảo hiểm nhân sự | Đạt | Đạt | Đạt | Đạt |
| Đơn từ & Phê duyệt nhân sự | Đạt | Đạt | Đạt | Đạt |
| Bảng lương & Tính lương | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn | Đạt | Đạt |
| Tạm ứng lương | Đạt | Đạt | Đạt | Đạt |
| Nhật ký truy cập dữ liệu nhạy cảm HRM | Đạt | Đạt | Đạt | Đạt |
| Cài đặt nhân sự | Đạt | Đạt | Đạt | Đạt |
| Thuế thu nhập cá nhân | Đạt | Đạt | Đạt | Đạt |
| Phúc lợi & Khen thưởng | Đạt | Đạt | Đạt | Đạt |
| Chấm công | Đạt | Đạt | Đạt | Đạt |
| Cài đặt tiêu chí KPI | Đạt | Đạt | Đạt | Đạt |
| Nhóm chỉ tiêu KPI | Đạt | Đạt | Đạt | Đạt |
| nhóm chỉ tiêu danh mục | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn | Đạt | Đạt |
| Phiếu giao KPI | Đạt | Đạt | Đạt | Đạt |
| Tính toán chỉ số KPI | Đạt | Đạt | Đạt | Đạt |
| Cấu hình KPI | Chưa kết luận | Chưa kết luận | Đạt | Đạt |
| Cài đặt KPI | Đạt | Đạt | Đạt | Đạt |
| Lịch đi tuyến & Check-in điểm bán | Đạt | Đạt | Đạt | Đạt |
| Quyền truy cập & thao tác theo phân hệ | Đạt | Đạt | Đạt | Đạt |
| Quản lý Dự án | Đạt | Đạt | Đạt | Đạt |
| Quản lý Công việc | Đạt | Đạt | Đạt | Đạt |

## Cấu hình Getfly kiểm tra sau cùng

| Tình huống | Nguồn tham chiếu | QA | UAT |
|---|---|---|---|
| Kế toán bật Cấu hình tự động hạch toán. Hai quy tắc cùng trả về một tài khoản ghi có cho cùng mã ghi nợ. Tôi mở danh sách đối ứng để rà trường hợp lặp | cau-hinh-tai-khoan-doi-ung | Đạt | Đạt |
| Tôi bật Sử dụng quy trình duyệt Đơn hàng và lưu. Hai nhân viên lần lượt tạo đơn mua và đơn bán thông thường. Rà bước đầu tiên, loại riêng bán lẻ khỏi lần thử | duyet-don-hang | Đạt | Đạt |
| Tôi tắt Sử dụng quy trình duyệt Kho, tạo phiếu nhập bằng tay rồi kiểm tra bước duyệt lúc tạo. Nhóm kho cũng cần phân biệt với quyền xuất âm | duyet-kho | Đạt | Đạt |
| Cơ chế hết hạn đang hoạt động. Tôi đặt Số ngày hết hạn điểm thưởng là 45. Tạo một lượt sát mốc đầu ngày và đọc cách xét các lượt chưa xử lý | diem-thuong-so-ngay-het-han | Đạt | Đạt |
| Tôi đặt Độ rộng hiển thị của cột bằng 3 cho một trường mô tả. Mở danh sách khách để kiểm tra đơn vị tính và giới hạn độ dài dữ liệu | truong-chinh-do-rong-cot | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |
| Tôi để trống Cài đặt thuộc tính chi tiết đơn hàng, lưu và lập đơn bán mới. Khi rà các cột mặc định cần phân biệt với thuộc tính bổ sung | thuoc-tinh-chi-tiet-don-hang | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |
| Chế độ nghiêm ngặt đang hoạt động. Tôi đặt Bán kính sai số (m) bằng 120 rồi thử ghi nhận ngay ranh giới 120 mét và xa hơn một mét | di-tuyen-ban-kinh-sai-so | Đạt | Đạt |
| Hệ thống đã chọn chế độ bắt buộc. Tôi đặt Thời điểm bắt buộc xác thực hai lớp là 14 giờ. Kiểm tra một lần trước mốc rồi thử lại đúng 14 giờ | xac-thuc-hai-lop-thoi-diem | Thiếu ca | Thiếu ca |
| Tôi để trống mục Thời gian cho phép nhắc chốt công. Tài khoản thử có đủ quyền, mở kỳ này rồi chuyển sang kỳ tương lai để so hai trường hợp | moc-ngay-nhac-chot-cong-theo-ca | Sai hoặc thiếu nguồn | Sai hoặc thiếu nguồn |
| Tôi đặt Quỹ công đoàn bằng 0 sau khi chọn cách tính phần trăm. Lương cơ bản vẫn dương. Chạy lại bảng lương để rà khoản này | cach-tinh-quy-cong-doan | Đạt | Đạt |

## Phương pháp và giới hạn

- Các câu vòng 6 được chuyển thành hồi quy khi dùng để sửa lỗi. Cố định mã vòng 7 trước khi biên soạn hai bộ mới. Cùng câu hỏi và đáp án tham chiếu được chạy qua MCP trên ba phiên bản. Không sử dụng phản hồi của MCP làm đáp án.
- Quy trình giả lập chỉ được nạp vào bản sao tạm của kho tri thức. Bộ đo đối chiếu vai trò, nguồn, số lượng, dữ liệu, thứ tự thao tác, điều kiện, kết quả và tiêu chí không đạt. Kiểm tra thêm sự nhất quán QA với UAT và sự khác biệt khi đảo điều kiện.
- Câu hỏi giả lập được kiểm tra trùng lặp theo nguồn, nội dung và độ trùng tập từ dưới 0,60 so với lịch sử. Người phát triển cũng soạn câu hỏi. Câu hỏi thường dùng lại tên thao tác trong tài liệu và tập trung vào một ca cho mỗi yêu cầu. Cấu hình Getfly có mã tùy chọn và câu hỏi mới trong bộ đối chiếu, nhưng cùng quy tắc có thể từng xuất hiện ở tài liệu khác.
- Các số đo không xác nhận hoạt động của tính năng thật trên 52 phân hệ. Phiên bản máy chủ và giao diện đang khác bản ghi trong kho tri thức. Chưa sửa danh mục để bỏ qua chênh lệch này.
- Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat` để phát lại 1.758 yêu cầu. Bộ hồi quy kiểm tra từng tiêu chí từng đạt, không đồng nghĩa mọi câu đều đạt.

[Kết quả từng yêu cầu](qa-uat-round-seven.json.gz) · [Báo cáo vòng 6](QA_UAT_ROUND_6.md) · [Báo cáo vòng 5](QA_UAT_ROUND_5.md)

Mã bản đầu `27a78f2bdc81a4d8b1401fd642cd64c5b8f4e36e23b705a82efbf0c471fb86bf`, vòng 6 `9a9e89585a744dbaaddfb820bba31c67ebffc09f6219529f055c650d35cafa78` và vòng 7 `3205a0a8f468930b36a8653c592b2a1409f615df37358f3d067897ddda747c73`.
