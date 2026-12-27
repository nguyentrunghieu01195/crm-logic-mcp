# QA và UAT trên 52 phân hệ

> Kết quả lịch sử. Xem [lượt xác nhận mới nhất](QA_UAT_ROUND_3.md).

Ngày 27/12/2026 · Vòng 2. Hai bản dùng cùng kho tri thức. Đơn vị tính là một yêu cầu qua MCP. Mỗi nghiệp vụ được hỏi một lần cho QA và một lần cho UAT. Kết quả đo chất lượng kịch bản được tạo ra. Chưa chạy thao tác trên CRM thật.

## Kết quả

| Bộ kiểm tra | Trước | Sau | QA đạt | UAT đạt | Một phần | Trượt |
|---|---:|---:|---:|---:|---:|---:|
| 18 câu từng dùng để đánh giá độc lập | 2/18 | 18/18 | 9/9 | 9/9 | 0 | 0 |
| Quy trình mới từ 12 tài liệu khác | 0/24 | 2/24 | 1/12 | 1/12 | 4 | 18 |
| Cách hỏi mới ở 52 phân hệ | 78/104 | 78/104 | 39/52 | 39/52 | 0 | 26 |
| Kiểm tra theo quy tắc | 496/520 | 496/520 | 248/260 | 248/260 | 8 | 16 |
| Đổi cách hỏi vòng trước | 98/104 | 98/104 | 49/52 | 49/52 | 2 | 4 |
| Quy trình hồi quy cũ | 4/20 | 6/20 | 3/10 | 3/10 | 2 | 12 |

Đã khắc phục 16 trong 16 yêu cầu trượt ở bộ 18 câu. Bộ này đã chuyển sang hồi quy. Mốc ban đầu và tiêu chí chấm được giữ nguyên.

Bộ độc lập gồm 12 tình huống viết tay, mỗi tình huống có hai yêu cầu. Hệ thống chọn đúng nguồn đầu tiên cho 20/24 yêu cầu. Trong số đó có 14 yêu cầu chưa sinh được ca. Bộ chấm yêu cầu đúng nguồn tham chiếu đã chọn. Nguồn khác có nội dung tương đương vẫn bị tính trượt.

Bộ phủ 52 phân hệ dùng cách hỏi mới quanh các thao tác và trường đã có trong danh mục. Có 39/52 phân hệ đạt cả hai vai trò. 54/104 yêu cầu dùng nguồn khác bộ 662 câu trước. Nhóm đó đạt 40/54. Hai phép đo trả lời hai câu hỏi khác nhau nên được báo riêng.

## Đối chiếu 9 tình huống ban đầu

| Tình huống | QA và UAT trước | QA và UAT sau | Nguồn | Kết quả mong đợi của ca đầu |
|---|---:|---:|---|---|
| Tôi chuyển một việc con đang làm dở từ nhánh A qua nhánh B. Cần kiểm tra lại tiến độ ở cả hai việc cha | 0/2 | 2/2 | vi-009 | Hệ thống tính lại tiến độ các cấp cha ở nhánh cũ và nhánh mới. |
| Bộ phận tiếp thị dời lịch gửi đợt tin nhắn điện thoại từ sáng sang chiều. Muốn chắc tùy chọn giữ dấu tiếng Việt vẫn như cũ | 0/2 | 2/2 | vi-652 | Đổi giờ gửi không đồng nghĩa đổi cách dùng dấu. |
| Ticket có người tiếp nhận khác người đang xử lý và vừa quá giờ phản hồi. Hãy kiểm tra ai nhận cảnh báo đầu tiên | 0/2 | 2/2 | vi-907 | hệ thống ưu tiên báo người đang xử lý. |
| Khách lỡ đóng cửa sổ chuyển khoản khi đơn vẫn chờ trả tiền và thông tin thanh toán còn hiệu lực, giờ vào tra cứu đơn cũ | 0/2 | 2/2 | vi-2193 | trang tra cứu hiển thị lại phần thanh toán để tiếp tục. |
| Nhân sự bấm gửi lại phiếu lương mang trạng thái Đã gửi. Tôi muốn kiểm tra có phát sinh xác nhận thay nhân viên hay không | 0/2 | 2/2 | vi-6348 | Gửi lại gửi một phiếu đính kèm mới vào trao đổi của dòng và ghi nhận thao tác gửi. Nó không xác nhận thay người nhận; trạng thái ở bước Đã gửi không tự chuyển sang Nhân viên đã chốt. |
| Thử lập hóa đơn thay thế qua BKAV với chứng từ thiếu cả mẫu, ký hiệu lẫn số hóa đơn gốc | 0/2 | 2/2 | vi-8494 | hệ thống báo không tìm thấy hóa đơn ban đầu để thay thế. |
| Đội chăm sóc đang rà quyền cho người mới. Cần thử hai tài khoản khi sửa mối quan hệ khách hàng | 0/2 | 2/2 | vi-4452 | Không đạt điều kiện quyền Truy cập cài đặt CRM. |
| Trước buổi hướng dẫn cho nhân viên cửa hàng, tôi muốn đối chiếu quyền khi sửa sản phẩm bằng hai tài khoản khác nhau | 0/2 | 2/2 | vi-4467 | Không đạt điều kiện quyền Chỉnh sửa (CRM sản phẩm). |
| Thu ngân mới được giao thu tiền. Hãy thử riêng bước kiểm tra quyền lúc tạo phiếu thu với hai tài khoản cùng phạm vi | 2/2 | 2/2 | vi-4516 | Không đạt điều kiện quyền Thêm mới (Phiếu thu). |

## Kiểm tra độc lập sau khi cố định mã

Các tình huống lấy từ những tài liệu còn trong kho, loại nguồn và nội dung trả lời đã dùng ở các bộ kiểm tra đối chiếu. Kiểm tra trùng câu sau chuẩn hóa và loại tình huống có độ trùng từ Jaccard từ 0,60 trở lên với câu cũ. Đây là phép đo tự động trên mẫu nhỏ. Tài liệu là căn cứ nghiệp vụ, chưa có xác nhận từ người nghiệm thu.

| Tình huống | QA và UAT đạt | Nguồn chuẩn | Nguồn đầu tiên của QA | Trạng thái QA |
|---|---:|---|---|---|
| Hùng chỉ được thêm vào danh sách người liên quan. Anh ấy thử sửa trực tiếp tiến độ từ 30 lên 60 phần trăm trên công việc của đồng nghiệp | 0/2 | vi-333 | vi-333 | INSUFFICIENT_EVIDENCE |
| Tôi lập ngân sách nhưng người khác quản lý khoản này. Hãy thử cho tôi tự duyệt ngân sách còn nguyên ở trạng thái chờ | 0/2 | vi-428 | vi-428 | INSUFFICIENT_EVIDENCE |
| Một bạn chỉ có quyền xem đơn bán. File thu tiền vừa qua kiểm tra dữ liệu, giờ bạn đó bấm chạy nhập thanh toán | 0/2 | vi-1277 | vi-1277 | PARTIAL_ANSWER |
| Trong tệp nhập khách hàng, ô Loại khách ghi hai giá trị, một loại đã tạo và một loại đánh sai tên. Tôi muốn thử bước kiểm tra file | 0/2 | vi-2525 | vi-2525 | PARTIAL_ANSWER |
| Hợp đồng bán mới chọn phương thức chuyển khoản và chưa thu tiền. Mở chi tiết hợp đồng, người phụ trách muốn kiểm tra tên hình thức thanh toán | 0/2 | vi-4252 | vi-4252 | PARTIAL_ANSWER |
| Bên kế toán thiết lập hai dòng trùng cặp ghi nợ và ghi có trong cấu hình tự động hạch toán. Khi tra tài khoản đối ứng, cần kiểm tra danh sách trả về | 0/2 | vi-4645 | vi-9281 | PARTIAL_ANSWER |
| Mở biểu mẫu hóa đơn điện tử từ đơn bán có sẵn email, điện thoại, địa chỉ và mã số thuế. Tôi muốn so dữ liệu được điền lúc mở với đơn gốc | 0/2 | vi-5141 | vi-5141 | PARTIAL_ANSWER |
| Tôi đang lọc báo cáo Thời gian mua hàng từ tháng ba tới tháng tư theo một người phụ trách. Bấm Khôi phục mặc định rồi kiểm tra lại hai ô ngày | 0/2 | vi-6068 | vi-6068 | PARTIAL_ANSWER |
| Trưởng nhóm mở Thống kê ticket theo nhân viên với phòng ban và ngày tạo đã lọc. Chị bấm vào số tổng của một người để rà phạm vi danh sách con | 2/2 | vi-6154 | vi-6154 | ANSWER_FOUND |
| Thủ kho chuyển từ kho A sang kho B trên màn lọc phiếu nhập. Tôi cần đối chiếu các bước duyệt được nạp cho kho vừa chọn | 0/2 | vi-6921 | vi-6921 | INSUFFICIENT_EVIDENCE |
| Quản lý muốn xem tên người tạo, thời gian và tiêu đề nhật ký chung của quy trình. Tôi vào Logs và mở tab Automation để kiểm tra các cột | 0/2 | vi-7331 | huong-dan-mau-va-nhat-ky-automation-3 | PARTIAL_ANSWER |
| Bật quy trình duyệt kho và lập một phiếu nhập còn chờ cấp cuối phê duyệt. Tôi cần đối chiếu tồn thực tế trước khi người này ký | 0/2 | vi-9398 | vi-9398 | PARTIAL_ANSWER |

## Kiểm tra từng phân hệ

| Phân hệ | 10 câu hồi quy | QA mới | UAT mới |
|---|---:|---:|---:|
| Khách hàng & Liên hệ | 10/10 | 0/1 | 0/1 |
| Bảo mật thông tin khách hàng và dữ liệu nhạy cảm | 8/10 | 0/1 | 0/1 |
| Chăm sóc khách hàng, hỗ trợ và bảo hành | 10/10 | 1/1 | 1/1 |
| Tổng đài điện thoại | 8/10 | 1/1 | 1/1 |
| Cài đặt CRM | 10/10 | 0/1 | 0/1 |
| Tiếp thị qua thư điện tử | 8/10 | 1/1 | 1/1 |
| Kho hàng & Xuất nhập tồn | 8/10 | 1/1 | 1/1 |
| Chiến dịch, cơ hội, tự động hóa và trang đích | 10/10 | 1/1 | 1/1 |
| Đơn hàng, Báo giá & Hợp đồng | 10/10 | 0/1 | 0/1 |
| Sản phẩm & Chính sách giá/quà/điểm | 10/10 | 1/1 | 1/1 |
| Tiếp thị qua tin nhắn | 10/10 | 1/1 | 1/1 |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | 4/10 | 0/1 | 0/1 |
| Zalo ZNS | 10/10 | 0/1 | 0/1 |
| Khảo sát / Bình chọn nội bộ | 6/10 | 1/1 | 1/1 |
| Cài đặt chung & Tích hợp | 10/10 | 1/1 | 1/1 |
| Google Sheets | 10/10 | 1/1 | 1/1 |
| KiotViet | 10/10 | 1/1 | 1/1 |
| KiotViet Salon | 10/10 | 1/1 | 1/1 |
| Phòng ban & Sơ đồ tổ chức | 10/10 | 1/1 | 1/1 |
| Thảo luận & Bình luận | 10/10 | 1/1 | 1/1 |
| Phân quyền & Xác thực tài khoản | 10/10 | 0/1 | 0/1 |
| Người dùng / Nhân viên | 10/10 | 1/1 | 1/1 |
| Hạch toán & Báo cáo tài chính | 10/10 | 1/1 | 1/1 |
| Ngân sách | 10/10 | 1/1 | 1/1 |
| Yêu cầu chi phí | 10/10 | 0/1 | 0/1 |
| Quản lý Quỹ tiền | 10/10 | 1/1 | 1/1 |
| Trao đổi trên Quỹ | 10/10 | 1/1 | 1/1 |
| Phiếu thu, Phiếu chi & Chuyển quỹ | 10/10 | 1/1 | 1/1 |
| Công nợ phải thu / phải trả | 10/10 | 0/1 | 0/1 |
| Hồ sơ nhân sự | 8/10 | 1/1 | 1/1 |
| Hợp đồng lao động | 10/10 | 1/1 | 1/1 |
| Sự cố nhân sự | 10/10 | 1/1 | 1/1 |
| Bảo hiểm nhân sự | 10/10 | 0/1 | 0/1 |
| Đơn từ & Phê duyệt nhân sự | 10/10 | 1/1 | 1/1 |
| Bảng lương & Tính lương | 10/10 | 1/1 | 1/1 |
| Tạm ứng lương | 10/10 | 1/1 | 1/1 |
| Nhật ký truy cập dữ liệu nhạy cảm HRM | 10/10 | 0/1 | 0/1 |
| Cài đặt nhân sự | 10/10 | 1/1 | 1/1 |
| Thuế thu nhập cá nhân | 10/10 | 1/1 | 1/1 |
| Phúc lợi & Khen thưởng | 10/10 | 1/1 | 1/1 |
| Chấm công | 10/10 | 0/1 | 0/1 |
| Cài đặt tiêu chí KPI | 10/10 | 1/1 | 1/1 |
| Nhóm chỉ tiêu KPI | 10/10 | 1/1 | 1/1 |
| nhóm chỉ tiêu danh mục | 10/10 | 1/1 | 1/1 |
| Phiếu giao KPI | 10/10 | 1/1 | 1/1 |
| Tính toán chỉ số KPI | 8/10 | 1/1 | 1/1 |
| Cấu hình KPI | 10/10 | 1/1 | 1/1 |
| Cài đặt KPI | 10/10 | 1/1 | 1/1 |
| Lịch đi tuyến & Check-in điểm bán | 8/10 | 0/1 | 0/1 |
| Quyền truy cập & thao tác theo phân hệ | 10/10 | 1/1 | 1/1 |
| Quản lý Dự án | 10/10 | 1/1 | 1/1 |
| Quản lý Công việc | 10/10 | 1/1 | 1/1 |

## Cách đọc và tái lập

Một câu được tính đạt khi đầu ra có cấu trúc khớp nội dung JSON, đúng vai trò, nguồn, số ca, đầu vào, điều kiện, thao tác và kết quả mong đợi. QA phải ghi rõ dữ liệu giả lập và chưa chạy. UAT cần tiêu chí không đạt và nội dung bàn giao. Trường hợp thiếu bằng chứng, hỏi lại, lỗi gọi hoặc thiếu ca đều không được tính đạt.

Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat`. Mỗi lần kiểm tra sẽ so sánh từng tiêu chí và đối chiếu dữ liệu, kết quả, nguồn giữa QA và UAT. Các câu đã công bố chỉ dùng làm hồi quy cho lần cải thiện kế tiếp.

[Kết quả từng câu trước và sau](qa-uat-round-two.json.gz) · [Vòng trước](QA_UAT.md)

Bản trước `c288bb7fa9a101e2d263f0cba6ad41f117e095c1a8e4ddefc4d9583077f386bc`. Bản sau `58678e5264404947e3dae58adeeb993c58b20022f62b55a68f557bcf4c109f0e`.
