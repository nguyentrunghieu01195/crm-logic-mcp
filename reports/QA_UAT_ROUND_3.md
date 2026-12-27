# QA và UAT trên 52 phân hệ · Vòng 3

> Kết quả lịch sử. Xem [vòng 4 và kiểm thử quy trình mới](QA_UAT_ROUND_4.md).

Ngày 27/12/2026. Đo kịch bản do MCP sinh ra, chưa thao tác trên CRM thật. Mỗi tình huống được hỏi riêng cho QA và UAT. Hai yêu cầu cùng tình huống dùng chung căn cứ nghiệp vụ.

**Kết luận.** Đã sửa 16 yêu cầu chưa đạt của bộ 18 câu ban đầu. Trong lượt cuối, khả năng kiểm tra trường dữ liệu cải thiện trên nhiều phân hệ. Hệ thống vẫn chưa tạo được ca cho các quy trình viết tay hoàn toàn mới.

| Bộ câu hỏi | Trước vòng 3 | Sau vòng 3 | QA đạt | UAT đạt | Một phần | Trượt |
|---|---:|---:|---:|---:|---:|---:|
| Độc lập · 12 nghiệp vụ mới | 0/24 | 0/24 | 0/12 | 0/12 | 0 | 24 |
| Cách hỏi mới · 52 phân hệ | 52/104 | 96/104 | 48/52 | 48/52 | 0 | 8 |
| Hồi quy · 18 câu ban đầu | 18/18 | 18/18 | 9/9 | 9/9 | 0 | 0 |
| Hồi quy · quy trình vòng 2 | 2/24 | 8/24 | 4/12 | 4/12 | 6 | 10 |
| Hồi quy · 52 phân hệ vòng 2 | 78/104 | 100/104 | 50/52 | 50/52 | 0 | 4 |
| Hồi quy · quy tắc | 496/520 | 496/520 | 248/260 | 248/260 | 8 | 16 |
| Hồi quy · diễn đạt vòng 1 | 98/104 | 98/104 | 49/52 | 49/52 | 2 | 4 |
| Hồi quy · quy trình vòng 1 | 6/20 | 6/20 | 3/10 | 3/10 | 2 | 12 |

## Phép đo độc lập

Đã cố định mã trước khi viết 12 tình huống và xác định kết quả mong đợi từ tài liệu nghiệp vụ tiếng Việt. Đã loại các tài liệu trùng mã hoặc trùng nội dung trả lời với các bộ trước. Không dùng phản hồi MCP làm đáp án. Mức trùng từ Jaccard cao nhất với câu cũ là 0,308 với ngưỡng loại 0,60. Bộ câu hỏi do cùng người phát triển biên soạn, được chấm tự động và chưa có ký duyệt của người nghiệm thu.

Đúng tài liệu đầu tiên ở 20/24 yêu cầu. Có 24 yêu cầu không sinh được ca. Phản hồi một phần nhưng thiếu dữ liệu thử hoặc tiêu chí nghiệm thu vẫn bị chấm trượt. Ví dụ, khi đối chiếu dòng tiền, cần nêu được 10 triệu đầu kỳ cộng 3 triệu thu trừ 2 triệu chi cho kết quả 11 triệu đồng.

| Tình huống | Đạt | Nguồn chuẩn | Nguồn đầu của QA | Số ca QA / UAT |
|---|---:|---|---|---:|
| Ở thư viện mẫu Automation tôi đã gõ từ khóa và đang xem riêng một danh mục. Tôi chuyển sang Tất cả nhưng không xóa nội dung đã gõ | 0/2 | vi-7321 | vi-7321 | 0 / 0 |
| Chị An phụ trách khách, anh Quân là người liên quan. Tôi dùng cập nhật hàng loạt gỡ Quân và muốn kiểm tra danh sách nhận thông báo nội bộ của lần gỡ này | 0/2 | vi-6649 | vi-6649 | 0 / 0 |
| Thủ quỹ nhận một yêu cầu chi phí mới ở bước chờ duyệt và bấm Xuất quỹ ngay. Cần kiểm tra điều kiện trạng thái ở bước này | 0/2 | vi-2087 | vi-2087 | 0 / 0 |
| Từ màn cấu hình ngành nghề tôi tải file mẫu nhập danh mục về máy. Tôi muốn kiểm tra hàng tiêu đề trước khi giao file cho nhân viên điền | 0/2 | vi-7658 | huong-dan-nhap-excel-danh-muc-nganh-nghe-1 | 0 / 0 |
| Đơn đã liên kết đúng hóa đơn cũ trên WinInvoice. Kế toán chạy thay thế và cần kiểm tra thông tin tham chiếu đi cùng chứng từ mới | 0/2 | vi-7628 | vi-7628 | 0 / 0 |
| Trên đường Dòng tiền thu chi, đầu kỳ còn chênh lệch mười triệu. Tháng này chỉ thu ba triệu và chi hai triệu. Kế toán cần đối chiếu điểm cuối tháng | 0/2 | vi-1708 | vi-1708 | 0 / 0 |
| Hồ sơ hợp đồng VNPT có đầy đủ tên, số điện thoại và email của người ký nhưng bản in chỉ đặt một vị trí ký. Tôi bấm tạo | 0/2 | vi-230 | vi-230 | 0 / 0 |
| Quản trị viên chưa đặt yêu cầu quản lý phê duyệt Autofly, bước mới cũng chưa từng có cấu hình duyệt. Cần xác định chế độ được chọn khi chạy | 0/2 | vi-4730 | vi-4730 | 0 / 0 |
| Một ticket đang xử lý còn hiệu lực vừa tạo trong tháng. Khi xem KPI Tổng số ticket của tháng tôi để trống phần lọc trạng thái | 0/2 | vi-1475 | vi-1475 | 0 / 0 |
| Tôi nhận một công việc được lập tuần trước, trạng thái Mới và ngày bắt đầu là hôm nay. Muốn kiểm tra xem nó có thuộc diện xét nhắc theo ngày hay không | 0/2 | vi-6736 | vi-6736 | 0 / 0 |
| Tôi đã nhập ba thông tin bắt buộc cho KiotViet Salon và bấm Kết nối. Cần xác định dấu hiệu trên màn hình để nghiệm thu kết nối lần đầu | 0/2 | vi-5703 | vi-5703 | 0 / 0 |
| Trong Trung tâm thông báo tôi kéo một tab xuống cuối rồi ẩn đi. Muốn đối chiếu thiết lập nhận tin trước và sau thao tác bố trí tab | 0/2 | vi-1910 | huong-dan-nhan-su-cong-viec-kpi-2 | 0 / 0 |

## Cách hỏi mới trên toàn bộ phân hệ

Bộ này chọn một quy tắc cho mỗi phân hệ và dùng cách diễn đạt mới. Trong đó 20/104 yêu cầu dùng tài liệu hoặc quy tắc chưa gặp ở các bộ đối chiếu. Nhóm này đạt 20/20. Những yêu cầu còn lại dùng lại nguồn, vì vậy bảng này chỉ đo khả năng hiểu cách hỏi khác.

| Nhóm | Trước | Sau |
|---|---:|---:|
| Trường dữ liệu | 18/64 | 62/64 |
| Phân quyền | 30/36 | 30/36 |
| Khảo sát | 2/2 | 2/2 |
| Công thức | 2/2 | 2/2 |

Ở Lịch đi tuyến, hai nguồn cùng mô tả quyền “Xem tất cả (Lịch đi tuyến)” cho cùng thao tác nhưng khác đối tượng. Hai câu bị trừ vì khác mã quy tắc. Giữ nguyên cách chấm để đối chiếu qua các vòng.

| Phân hệ | 10 câu quy tắc | Vòng 2 sau sửa | QA mới | UAT mới |
|---|---:|---:|---:|---:|
| Khách hàng & Liên hệ | 10/10 | 2/2 | 1/1 | 1/1 |
| Bảo mật thông tin khách hàng và dữ liệu nhạy cảm | 8/10 | 0/2 | 0/1 | 0/1 |
| Chăm sóc khách hàng, hỗ trợ và bảo hành | 10/10 | 2/2 | 1/1 | 1/1 |
| Tổng đài điện thoại | 8/10 | 2/2 | 1/1 | 1/1 |
| Cài đặt CRM | 10/10 | 2/2 | 1/1 | 1/1 |
| Tiếp thị qua thư điện tử | 8/10 | 2/2 | 1/1 | 1/1 |
| Kho hàng & Xuất nhập tồn | 8/10 | 2/2 | 1/1 | 1/1 |
| Chiến dịch, cơ hội, tự động hóa và trang đích | 10/10 | 2/2 | 1/1 | 1/1 |
| Đơn hàng, Báo giá & Hợp đồng | 10/10 | 2/2 | 1/1 | 1/1 |
| Sản phẩm & Chính sách giá/quà/điểm | 10/10 | 2/2 | 1/1 | 1/1 |
| Tiếp thị qua tin nhắn | 10/10 | 2/2 | 0/1 | 0/1 |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | 4/10 | 0/2 | 0/1 | 0/1 |
| Zalo ZNS | 10/10 | 2/2 | 1/1 | 1/1 |
| Khảo sát / Bình chọn nội bộ | 6/10 | 2/2 | 1/1 | 1/1 |
| Cài đặt chung & Tích hợp | 10/10 | 2/2 | 1/1 | 1/1 |
| Google Sheets | 10/10 | 2/2 | 1/1 | 1/1 |
| KiotViet | 10/10 | 2/2 | 1/1 | 1/1 |
| KiotViet Salon | 10/10 | 2/2 | 1/1 | 1/1 |
| Phòng ban & Sơ đồ tổ chức | 10/10 | 2/2 | 1/1 | 1/1 |
| Thảo luận & Bình luận | 10/10 | 2/2 | 1/1 | 1/1 |
| Phân quyền & Xác thực tài khoản | 10/10 | 2/2 | 1/1 | 1/1 |
| Người dùng / Nhân viên | 10/10 | 2/2 | 1/1 | 1/1 |
| Hạch toán & Báo cáo tài chính | 10/10 | 2/2 | 1/1 | 1/1 |
| Ngân sách | 10/10 | 2/2 | 1/1 | 1/1 |
| Yêu cầu chi phí | 10/10 | 2/2 | 1/1 | 1/1 |
| Quản lý Quỹ tiền | 10/10 | 2/2 | 1/1 | 1/1 |
| Trao đổi trên Quỹ | 10/10 | 2/2 | 1/1 | 1/1 |
| Phiếu thu, Phiếu chi & Chuyển quỹ | 10/10 | 2/2 | 1/1 | 1/1 |
| Công nợ phải thu / phải trả | 10/10 | 2/2 | 1/1 | 1/1 |
| Hồ sơ nhân sự | 8/10 | 2/2 | 1/1 | 1/1 |
| Hợp đồng lao động | 10/10 | 2/2 | 1/1 | 1/1 |
| Sự cố nhân sự | 10/10 | 2/2 | 1/1 | 1/1 |
| Bảo hiểm nhân sự | 10/10 | 2/2 | 1/1 | 1/1 |
| Đơn từ & Phê duyệt nhân sự | 10/10 | 2/2 | 1/1 | 1/1 |
| Bảng lương & Tính lương | 10/10 | 2/2 | 1/1 | 1/1 |
| Tạm ứng lương | 10/10 | 2/2 | 1/1 | 1/1 |
| Nhật ký truy cập dữ liệu nhạy cảm HRM | 10/10 | 2/2 | 1/1 | 1/1 |
| Cài đặt nhân sự | 10/10 | 2/2 | 1/1 | 1/1 |
| Thuế thu nhập cá nhân | 10/10 | 2/2 | 1/1 | 1/1 |
| Phúc lợi & Khen thưởng | 10/10 | 2/2 | 1/1 | 1/1 |
| Chấm công | 10/10 | 2/2 | 1/1 | 1/1 |
| Cài đặt tiêu chí KPI | 10/10 | 2/2 | 1/1 | 1/1 |
| Nhóm chỉ tiêu KPI | 10/10 | 2/2 | 1/1 | 1/1 |
| nhóm chỉ tiêu danh mục | 10/10 | 2/2 | 1/1 | 1/1 |
| Phiếu giao KPI | 10/10 | 2/2 | 1/1 | 1/1 |
| Tính toán chỉ số KPI | 8/10 | 2/2 | 1/1 | 1/1 |
| Cấu hình KPI | 10/10 | 2/2 | 1/1 | 1/1 |
| Cài đặt KPI | 10/10 | 2/2 | 1/1 | 1/1 |
| Lịch đi tuyến & Check-in điểm bán | 8/10 | 2/2 | 0/1 | 0/1 |
| Quyền truy cập & thao tác theo phân hệ | 10/10 | 2/2 | 1/1 | 1/1 |
| Quản lý Dự án | 10/10 | 2/2 | 1/1 | 1/1 |
| Quản lý Công việc | 10/10 | 2/2 | 1/1 | 1/1 |

## Thay đổi và cách kiểm tra

- Vòng 2 tách điều kiện, thao tác, kết quả quan sát được và quyền theo thao tác. Bộ 18 câu tăng từ 2 lên 18 câu đạt. [Đối chiếu từng tình huống](QA_UAT_ROUND_2.md).
- Vòng 3 phân biệt hoạt động của người kiểm thử với trạng thái bản ghi. Thêm ca cho dữ liệu điền sẵn, phần tử không tồn tại, kiểm tra quyền và thời điểm cập nhật sau phê duyệt. Không suy ra thao tác thành công từ một quyền riêng lẻ.
- Các bộ đã công bố được chuyển thành hồi quy. Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat` để phát lại 918 yêu cầu. Kiểm tra từng tiêu chí, giữ nguyên nguồn chuẩn và so sánh đầu vào, kết quả, nguồn của các cặp QA và UAT đạt. [Dữ liệu đối chiếu](qa-uat-round-three.json.gz).
- Kiểm tra kho tri thức báo phiên bản mã phía máy chủ và giao diện khác với bản đã ghi nhận. Chưa xác nhận được kết quả theo hai phiên bản đó.

Bản trước `58678e5264404947e3dae58adeeb993c58b20022f62b55a68f557bcf4c109f0e`. Bản sau `143ad07b12cb318c51e96e0f75b7a81623a2077c75df4406ca0c9b28fbafd9e9`.
