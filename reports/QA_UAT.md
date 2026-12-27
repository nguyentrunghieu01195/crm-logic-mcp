# Kiểm tra QA và UAT trên 52 phân hệ

> Kết quả lịch sử. 18 câu độc lập đã chuyển sang hồi quy. Xem [kết quả vòng 2](QA_UAT_ROUND_2.md).

Ngày 27/12/2026. Mỗi yêu cầu được gửi qua MCP trên cùng kho tiếng Việt ở hai bản. Mốc trước là bản làm việc ngay trước vòng cải thiện QA và UAT. Bảng đếm câu trả lời đạt đủ tiêu chí tự động. Các kịch bản sinh ra vẫn chưa chạy trên CRM.

| Bộ câu hỏi | Trước | Sau | QA đạt | UAT đạt | Một phần | Không đạt | Lỗi chạy |
|---|---:|---:|---:|---:|---:|---:|---:|
| Kiểm tra theo quy tắc | 4/520 | 496/520 | 248/260 | 248/260 | 8 | 16 | 0 |
| Cách diễn đạt mới trên 52 phân hệ | 0/104 | 98/104 | 49/52 | 49/52 | 2 | 4 | 0 |
| Câu viết tay đã chuyển sang hồi quy | 0/20 | 4/20 | 2/10 | 2/10 | 0 | 16 | 0 |
| Câu viết tay độc lập cuối vòng | 0/18 | 2/18 | 1/9 | 1/9 | 0 | 16 | 0 |

**Giới hạn của phép đo.** Bộ 520 yêu cầu dùng 5 cách hỏi cho mỗi vai trò ở mỗi phân hệ, dựa trên 184 nguồn. Có 43/52 phân hệ đạt đủ 10 yêu cầu. Các mẫu có dùng lại thuật ngữ trong danh mục. Trong 52 cặp đổi cách hỏi, 33 cặp dùng nguồn ngoài bộ 520. Mỗi cặp gồm một câu QA và một câu UAT cho cùng nghiệp vụ. Không cộng điểm các bộ thành một tỷ lệ chính xác chung.

Bộ 20 câu viết tay đã được xem để cải thiện xử lý câu hỏi nên chỉ còn giá trị hồi quy. Sau khi cố định mã, bộ độc lập cuối vòng dùng 9 tình huống khác, mỗi tình huống có hai yêu cầu. Đã loại câu trùng sau chuẩn hóa, nguồn từng dùng trong các tập đối chiếu và câu gần trùng theo ngưỡng Jaccard 0,60 trên từ. Kho tri thức vẫn chứa các tài liệu tham chiếu. Bộ nhỏ này chưa đủ để suy rộng ra toàn bộ sản phẩm.

Trong bộ độc lập, câu về phân quyền đạt 2/6, câu về quy trình đạt 0/12. Một nguồn khác có nội dung tương đương vẫn bị tính trượt nếu chưa được xác nhận. Thiếu căn cứ và hỏi lại cũng không được tính đạt.

## Vì sao các câu hỏi tự do còn trượt

Trong 18 yêu cầu độc lập, hệ thống chọn đúng nguồn đầu tiên cho 12/18. Có 10 yêu cầu đã tìm thấy nguồn nhưng chưa tạo được ca nào. Ví dụ, tài liệu về gửi lại phiếu lương nêu rõ việc gửi lại không xác nhận thay nhân viên. Hệ thống chưa chuyển được mô tả này thành bước thử và trạng thái cần quan sát.

Sáu yêu cầu đổi cách hỏi chưa đạt thuộc ba phân hệ. Với thông tin nhạy cảm của khách hàng, hệ thống chọn tài liệu chung. Với kho hàng, hệ thống sinh đủ hai ca nhưng vẫn báo thiếu thông tin. Với mẫu trò chuyện, cùng tên thao tác dẫn tới hai chính sách quyền khác nhau nên cần xác định kênh trước khi nghiệm thu.

## Ví dụ đầu ra đã đối chiếu

Khi cập nhật sản phẩm, thử riêng trường Chiết khấu (%). Quy tắc chỉ xác định kiểu số và cận dưới. Khoản chiết khấu bằng 0 có thể qua bước kiểm tra này mà chưa đủ để kết luận sản phẩm sẽ lưu thành công.

| Dữ liệu thử | Kết quả mong đợi |
|---|---|
| Trường "Chiết khấu (%)" = -1 | Không thỏa ràng buộc được kiểm tra. Trường "Chiết khấu (%)": phải là số, tối thiểu 0 |
| Trường "Chiết khấu (%)" = 0 | Thỏa ràng buộc được kiểm tra. Trường "Chiết khấu (%)": phải là số, tối thiểu 0 |

Nguồn tham chiếu của hai ca là `quytac-0c8ae242b8ac9a27d5dc`.

## Cách chấm

- Kiểm tra nội dung JSON khớp dữ liệu có cấu trúc, đúng vai trò, số ca, nguồn của từng ca và trạng thái trả lời đầy đủ.
- Đối chiếu dữ liệu thử với kết quả từng ca, gồm kiểu dữ liệu, giới hạn, quyền bắt buộc, nhánh lựa chọn và phép tính. Kiểm tra các cụm điều kiện và kết quả từ tài liệu đối với quy trình.
- QA cần dữ liệu giả lập và trạng thái chưa thực thi. UAT cần bước thực hiện, kết quả đạt, tiêu chí không đạt riêng và bàn giao. Không tính tiêu đề hoặc dòng hướng dẫn vào số ca.
- Người dùng cuối chưa nghiệm thu trên môi trường thật. Chưa đánh giá cách một ứng dụng AI khác diễn đạt lại kết quả. Bộ kiểm tra nguồn vẫn báo phiên bản mã máy chủ và giao diện khác mốc kho tri thức.

## Theo phân hệ

| Phân hệ | QA theo quy tắc | UAT theo quy tắc | Cặp đổi cách hỏi |
|---|---:|---:|---:|
| Khách hàng & Liên hệ | 5/5 | 5/5 | 2/2 |
| Bảo mật thông tin khách hàng và dữ liệu nhạy cảm | 4/5 | 4/5 | 0/2 |
| Chăm sóc khách hàng, hỗ trợ và bảo hành | 5/5 | 5/5 | 2/2 |
| Tổng đài điện thoại | 4/5 | 4/5 | 2/2 |
| Cài đặt CRM | 5/5 | 5/5 | 2/2 |
| Tiếp thị qua thư điện tử | 4/5 | 4/5 | 2/2 |
| Kho hàng & Xuất nhập tồn | 4/5 | 4/5 | 0/2 |
| Chiến dịch, cơ hội, tự động hóa và trang đích | 5/5 | 5/5 | 2/2 |
| Đơn hàng, Báo giá & Hợp đồng | 5/5 | 5/5 | 2/2 |
| Sản phẩm & Chính sách giá/quà/điểm | 5/5 | 5/5 | 2/2 |
| Tiếp thị qua tin nhắn | 5/5 | 5/5 | 2/2 |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | 2/5 | 2/5 | 0/2 |
| Zalo ZNS | 5/5 | 5/5 | 2/2 |
| Khảo sát / Bình chọn nội bộ | 3/5 | 3/5 | 2/2 |
| Cài đặt chung & Tích hợp | 5/5 | 5/5 | 2/2 |
| Google Sheets | 5/5 | 5/5 | 2/2 |
| KiotViet | 5/5 | 5/5 | 2/2 |
| KiotViet Salon | 5/5 | 5/5 | 2/2 |
| Phòng ban & Sơ đồ tổ chức | 5/5 | 5/5 | 2/2 |
| Thảo luận & Bình luận | 5/5 | 5/5 | 2/2 |
| Phân quyền & Xác thực tài khoản | 5/5 | 5/5 | 2/2 |
| Người dùng / Nhân viên | 5/5 | 5/5 | 2/2 |
| Hạch toán & Báo cáo tài chính | 5/5 | 5/5 | 2/2 |
| Ngân sách | 5/5 | 5/5 | 2/2 |
| Yêu cầu chi phí | 5/5 | 5/5 | 2/2 |
| Quản lý Quỹ tiền | 5/5 | 5/5 | 2/2 |
| Trao đổi trên Quỹ | 5/5 | 5/5 | 2/2 |
| Phiếu thu, Phiếu chi & Chuyển quỹ | 5/5 | 5/5 | 2/2 |
| Công nợ phải thu / phải trả | 5/5 | 5/5 | 2/2 |
| Hồ sơ nhân sự | 4/5 | 4/5 | 2/2 |
| Hợp đồng lao động | 5/5 | 5/5 | 2/2 |
| Sự cố nhân sự | 5/5 | 5/5 | 2/2 |
| Bảo hiểm nhân sự | 5/5 | 5/5 | 2/2 |
| Đơn từ & Phê duyệt nhân sự | 5/5 | 5/5 | 2/2 |
| Bảng lương & Tính lương | 5/5 | 5/5 | 2/2 |
| Tạm ứng lương | 5/5 | 5/5 | 2/2 |
| Nhật ký truy cập dữ liệu nhạy cảm HRM | 5/5 | 5/5 | 2/2 |
| Cài đặt nhân sự | 5/5 | 5/5 | 2/2 |
| Thuế thu nhập cá nhân | 5/5 | 5/5 | 2/2 |
| Phúc lợi & Khen thưởng | 5/5 | 5/5 | 2/2 |
| Chấm công | 5/5 | 5/5 | 2/2 |
| Cài đặt tiêu chí KPI | 5/5 | 5/5 | 2/2 |
| Nhóm chỉ tiêu KPI | 5/5 | 5/5 | 2/2 |
| nhóm chỉ tiêu danh mục | 5/5 | 5/5 | 2/2 |
| Phiếu giao KPI | 5/5 | 5/5 | 2/2 |
| Tính toán chỉ số KPI | 4/5 | 4/5 | 2/2 |
| Cấu hình KPI | 5/5 | 5/5 | 2/2 |
| Cài đặt KPI | 5/5 | 5/5 | 2/2 |
| Lịch đi tuyến & Check-in điểm bán | 4/5 | 4/5 | 2/2 |
| Quyền truy cập & thao tác theo phân hệ | 5/5 | 5/5 | 2/2 |
| Quản lý Dự án | 5/5 | 5/5 | 2/2 |
| Quản lý Công việc | 5/5 | 5/5 | 2/2 |

## Những tình huống viết tay cần xem lại

| Câu hỏi QA | Nguồn đối chiếu | Nguồn đầu tiên | Trạng thái |
|---|---|---|---|
| Tôi chuyển một việc con đang làm dở từ nhánh A qua nhánh B. Cần kiểm tra lại tiến độ ở cả hai việc cha. Thiết kế 1 kịch bản kiểm thử. | vi-009 | vi-1999 | PARTIAL_ANSWER |
| Bộ phận tiếp thị dời lịch gửi đợt tin nhắn điện thoại từ sáng sang chiều. Muốn chắc tùy chọn giữ dấu tiếng Việt vẫn như cũ. Thiết kế 1 kịch bản kiểm thử. | vi-652 | vi-652 | INSUFFICIENT_EVIDENCE |
| Ticket có người tiếp nhận khác người đang xử lý và vừa quá giờ phản hồi. Hãy kiểm tra ai nhận cảnh báo đầu tiên. Thiết kế 1 kịch bản kiểm thử. | vi-907 | vi-907 | PARTIAL_ANSWER |
| Khách lỡ đóng cửa sổ chuyển khoản khi đơn vẫn chờ trả tiền và thông tin thanh toán còn hiệu lực, giờ vào tra cứu đơn cũ. Thiết kế 1 kịch bản kiểm thử. | vi-2193 | vi-2193 | PARTIAL_ANSWER |
| Nhân sự bấm gửi lại phiếu lương mang trạng thái Đã gửi. Tôi muốn kiểm tra có phát sinh xác nhận thay nhân viên hay không. Thiết kế 1 kịch bản kiểm thử. | vi-6348 | vi-6348 | PARTIAL_ANSWER |
| Thử lập hóa đơn thay thế qua BKAV với chứng từ thiếu cả mẫu, ký hiệu lẫn số hóa đơn gốc. Thiết kế 1 kịch bản kiểm thử. | vi-8494 | vi-8494 | PARTIAL_ANSWER |
| Đội chăm sóc đang rà quyền cho người mới. Cần thử hai tài khoản khi sửa mối quan hệ khách hàng. Thiết kế 2 kịch bản kiểm thử. | vi-4452 | vi-025 | PARTIAL_ANSWER |
| Trước buổi hướng dẫn cho nhân viên cửa hàng, tôi muốn đối chiếu quyền khi sửa sản phẩm bằng hai tài khoản khác nhau. Thiết kế 2 kịch bản kiểm thử. | vi-4467 | quyen-f4430a2ac6751e08b58b | ANSWER_FOUND |
| Hợp đồng có một đợt đã thu đủ tiền. Nhân viên thử bỏ kỳ thanh toán này ngay trên danh sách. Viết 1 ca kiểm thử, kèm dữ liệu và kết quả mong đợi. | vi-023 | vi-8056 | PARTIAL_ANSWER |
| Kế toán đính kèm một đơn mua đã hủy vào yêu cầu chi phí, nhà cung cấp trên cả hai nơi trùng nhau. Viết 1 ca kiểm thử, kèm dữ liệu và kết quả mong đợi. | vi-833 | vi-834 | PARTIAL_ANSWER |
| Hợp đồng có ba cấp xét duyệt. Cấp hai vừa từ chối, cần kiểm tra việc chuyển lượt lên cấp ba. Viết 1 ca kiểm thử, kèm dữ liệu và kết quả mong đợi. | vi-6444 | huong-dan-bao-gia-hop-dong-va-duyet-3 | PARTIAL_ANSWER |
| Tôi để trống tỉnh trong hồ sơ khách rồi xem doanh thu của mã hàng trên biểu đồ theo địa bàn. Viết 1 ca kiểm thử, kèm dữ liệu và kết quả mong đợi. | vi-5813 | vi-6059 | PARTIAL_ANSWER |
| Trong Kanban hỗ trợ, tôi thả ticket về chính cột cũ nhưng cao hơn hai dòng. Viết 1 ca kiểm thử, kèm dữ liệu và kết quả mong đợi. | vi-7179 | vi-7179 | INSUFFICIENT_EVIDENCE |
| Quản trị viên vừa thêm đồng nghiệp vào nhóm xem mối quan hệ khách hàng, đóng cửa sổ mà quên bấm Cập nhật. Viết 1 ca kiểm thử, kèm dữ liệu và kết quả mong đợi. | vi-8913 | pham-vi-khach-hang-va-bao-mat-moi-quan-he-4 | PARTIAL_ANSWER |
| Bên quản trị danh mục muốn kiểm tra quyền xóa thuộc tính biến thể bằng một cặp tài khoản thử. Viết 2 ca kiểm thử, kèm dữ liệu và kết quả mong đợi. | vi-4585 | quyen-b30b994c55d66931de27 | ANSWER_FOUND |
| Trong kho Tài liệu có cả tệp lẫn thư mục, nhân viên đánh dấu đồng thời hai khoảng dung lượng. Viết 1 ca kiểm thử, kèm dữ liệu và kết quả mong đợi. | vi-6173 | vi-6173 | PARTIAL_ANSWER |

## Tái lập và kiểm tra

Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat`. Bộ kiểm tra phát lại từng câu, so sánh tiêu chí bị mất và đối chiếu cặp đầu vào, kết quả, nguồn giữa QA và UAT. [Dữ liệu trước và sau](qa-uat-results.json.gz) lưu câu hỏi, đầu ra từng ca, trạng thái và các tiêu chí trượt. Bộ độc lập đã công bố chỉ được dùng cho hồi quy ở vòng tiếp theo.

Mã nhận diện bản trước là `0423eeb8f206710566b0859f1a08d957452f89877452f300acd3ad09bba55619`. Bản sau là `c288bb7fa9a101e2d263f0cba6ad41f117e095c1a8e4ddefc4d9583077f386bc`.
