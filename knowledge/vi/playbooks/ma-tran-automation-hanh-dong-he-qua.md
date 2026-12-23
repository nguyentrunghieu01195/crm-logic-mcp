# Ma trận Automation: hành động, hệ quả và điều kiện

## Cách dùng

Trong trình vẽ, hành động khởi động trả lời **khi nào**, điều kiện trả lời **với đối tượng nào**, còn hệ quả trả lời **làm gì**. Nút Chờ là bước riêng. Nút điều kiện có nhánh đúng và sai; nối hệ quả vào đúng nhánh, không đặt hệ quả ở cả hai nhánh nếu muốn chọn một. Các ví dụ bên dưới là các kết hợp hoặc nhóm được kiểm chứng, không phải lời hứa đã gửi hoặc đã cập nhật dữ liệu thật.

## Điểm bắt đầu theo sự kiện

| Nhóm | Các điểm bắt đầu riêng | Hệ quả hay dùng và điều kiện phân biệt |
| --- | --- | --- |
| Đơn hàng | Tạo mới, cập nhật, duyệt, hủy, thanh toán | Tạo mới có thể gửi thư điện tử, thông báo, tạo việc, gửi tin nhắn hoặc thông báo Zalo; cũng có thể thêm cơ hội và cập nhật khách hoặc cơ hội khi có dữ liệu phù hợp. Có thể lọc loại đơn bán hay mua. Duyệt cho thêm vai trò người duyệt trong thông báo. Thanh toán phát sinh khi ghi nhận một khoản thanh toán, không tự đợi tất toán. Cập nhật dùng bộ lọc theo loại đơn, số lần mua, mối quan hệ, kho và trường bổ sung. |
| Khách hàng | Lần đầu vào CRM, chỉnh sửa, đổi mối quan hệ, giới thiệu khách, thay đổi điểm thưởng | Gửi thư, thông báo, tin nhắn, tạo việc hoặc cơ hội và chọn nhóm cập nhật khách thích hợp. Chỉnh sửa mặc định yêu cầu các trường điều kiện có thay đổi; có lựa chọn ít nhất một trường thay đổi, nhưng giá trị hồ sơ vẫn phải khớp. Giới thiệu có bộ lọc tên, điện thoại, thư điện tử; đã kiểm chứng luồng tạo khách từ C3S. Thay đổi điểm lọc theo tổng điểm hoặc tổng tiền thưởng trên hồ sơ. |
| Công việc | Tạo, hoàn thành, hủy | Có thể gửi thông báo, thư và tạo việc theo sau khi có người nhận phù hợp. Lọc loại việc, dự án, người thực hiện, khách liên quan hoặc thời gian. Sửa tiến độ không đồng nghĩa hoàn thành. |
| Cơ hội | Đưa khách vào chiến dịch, cập nhật, thành công, thất bại | Có thể gửi thông báo, thư, tạo việc hoặc cập nhật khách và cơ hội. Lọc chiến dịch, trạng thái khi nút hỗ trợ, xác suất, giá trị và các thuộc tính khách. Chuyển bước cuối có thể được xem là thắng theo trạng thái và cấu hình chiến dịch; chỉ chạy tự động khi lần thay đổi cho phép. |
| Thư điện tử | Gửi thư, khách đọc thư, khách bấm liên kết | Có thể gửi thông báo, tạo việc và cấu hình tiếp tục gửi thư; tra người nhận để không nhầm gửi tiếp với đã phản hồi. Bấm liên kết có điều kiện kiểm tra liên kết riêng, ngoài tiêu đề, nội dung, người gửi và khách. |
| Bảo hành | Tạo phiếu tiếp nhận, chuyển sang đã trả hàng | Có thể gửi thông báo, thư hoặc tạo việc. Bộ lọc có người lập, sản phẩm, ngày nhận và ngày trả; có lựa chọn kiểm tra số lượng trên điều kiện sản phẩm. Đã xử lý xong khác đã trả hàng. |
| Quỹ | Tạo phiếu thu hoặc chi | Có thể gửi thông báo, thư hoặc tạo việc. Lọc loại phiếu, quỹ, ngày, số tiền, nội dung hoặc khách liên quan. Dùng riêng nếu muốn xử lý ngay lúc tạo, không coi là đã thực thu hoặc thực chi. |
| Báo giá | Tạo, duyệt, hủy, khách mở xem, khách bấm nhận quà | Có thể gửi thông báo, thư hoặc tạo việc. Nút hủy đã được đối chiếu với luồng xóa báo giá; không coi bỏ duyệt là cùng sự kiện. Nút khách mở là ghi nhận lượt xem, nút nhận quà là sự kiện khác trên cổng khách. Khi duyệt có vai trò người duyệt trong thông báo. |
| Hợp đồng | Tạo, duyệt, hủy, hoàn thành | Có thể gửi thông báo, thư, tạo việc; chọn khách liên quan nếu cần cập nhật hồ sơ. Bộ lọc gồm hợp đồng bán hoặc mua, người tạo, khách, sản phẩm và giá trị. Duyệt có dữ liệu người duyệt; hoàn thành không đồng nghĩa sắp hết hạn. |
| Yêu cầu hỗ trợ | Tạo mới, đổi trạng thái | **Chỉ nối thẳng** thư điện tử, thông báo và tạo công việc; cũng có thể nối Chờ và Điều kiện nhóm yêu cầu hỗ trợ. Không nối trực tiếp tin nhắn, thông báo Zalo, Autofly hoặc webhook. Bộ lọc gồm mã, tiêu đề, danh mục, trạng thái, người xử lý, điểm đánh giá và trường bổ sung. |

Trong trình vẽ đã kiểm tra không có nút riêng cho cuộc gọi đến, đi, lỡ hay lượt gửi biểu mẫu. Nếu biểu mẫu tạo khách hoặc cơ hội và luồng tạo đó có phát sự kiện thì xét nút tạo khách hoặc cơ hội tương ứng; không gán mọi lượt gửi biểu mẫu vào cùng một quy trình.

## Điểm bắt đầu theo thời gian

| Mốc | Hệ quả và giới hạn |
| --- | --- |
| Sinh nhật khách | Các lựa chọn được liệt kê gồm thư, thông báo, việc, cơ hội, cập nhật khách hoặc cơ hội và tin nhắn. Tính ngày và tháng sinh trên hồ sơ khách. |
| Sinh nhật người liên hệ | Các lựa chọn được liệt kê gồm thư, thông báo và tin nhắn. Dùng ngày sinh của người liên hệ, không lấy ngày sinh hồ sơ khách thay thế. |
| Sinh nhật nhân viên | Các lựa chọn được liệt kê gồm thư, thông báo, việc và tin nhắn. Dùng hồ sơ nhân viên còn hiệu lực. |
| Không có sự kiện liên quan | Chạy theo lịch. Dây nối trực tiếp chấp nhận thư, thông báo, việc, tin nhắn, tin thông báo Zalo, ba lựa chọn Autofly, Chờ và Webhook. Nếu chọn chạy theo khách thì áp dụng bộ lọc hồ sơ khách còn hiệu lực. |
| Lần tương tác cuối | Có thể nhắc liên hệ bằng thư, tin hoặc việc, thêm cơ hội và cập nhật hồ sơ. Có thể xét bằng, lớn hơn hoặc trong khoảng số ngày. Không nối trực tiếp Chờ. |
| Lần mua cuối | Dùng ngày đơn bán và điều kiện không có đơn hợp lệ mới hơn mốc xét. Có thể gửi thư, thông báo, tin hoặc giao việc, thêm cơ hội và cập nhật khách/cơ hội. Không nối trực tiếp Chờ. |
| Lần thanh toán cuối | Xét ngày trả gần nhất và yêu cầu vẫn có đơn bán chưa thanh toán. Dùng cùng nhóm hệ quả chăm sóc như mốc lần mua. Không nối trực tiếp Chờ. |
| Hợp đồng sắp hết hạn | Xét ngày hết hạn của hợp đồng hợp lệ, bán hoặc mua tùy cấu hình. Có thể gửi thư, thông báo, tin nhắn, tạo việc, cơ hội hoặc cập nhật khách/cơ hội. Không nối trực tiếp Chờ. |
| Yêu cầu hỗ trợ sắp hết hạn | Xét ngày dự kiến và các bộ lọc của yêu cầu. Cùng quy tắc nối thẳng như tạo hoặc đổi trạng thái yêu cầu hỗ trợ: thư, thông báo, công việc, Chờ và nhóm điều kiện yêu cầu. |

Các lượt quét theo lịch cho lần mua, lần thanh toán, tương tác cuối, hạn hợp đồng và hạn yêu cầu tránh quét lại cùng loại trong ngày. Đây không phải giới hạn một lần cho mọi đối tượng hay mọi sự kiện: một lượt quét có thể xét nhiều bản ghi.

## Tra ngược theo hệ quả

- **Gửi thư:** chọn người gửi, người nhận, tiêu đề và nội dung. Người nhận và vai trò phải có dữ liệu từ sự kiện. **Gửi thông báo** xét vai trò theo chứng từ: chẳng hạn người duyệt xuất hiện sau duyệt; không mặc định có ở nút tạo.
- **Tin nhắn và thông báo Zalo:** kiểm tra người nhận và số thực tế. Thông báo Zalo còn cần mẫu và giá trị các biến bắt buộc. Nút yêu cầu hỗ trợ bị chặn khi nối thẳng với hai bước này.
- **Tạo công việc:** cần giải được người tạo và người nhận hợp lệ. Giờ kết thúc tính từ giờ bắt đầu đã đặt, không từ lúc bắt đầu chạy hệ quả. Ví dụ bước chạy lúc 9 giờ, bắt đầu sau 2 giờ và kết thúc sau thêm 1 giờ thành 11 giờ đến 12 giờ.
- **Thêm cơ hội:** dùng đúng khách, chiến dịch hợp lệ và đối tượng nhận. Chọn đích danh nhân viên thuộc chiến dịch hoặc chọn vai trò người phụ trách khách.
- **Cập nhật khách:** nhóm, nguồn và ngành có lựa chọn thay hoặc bổ sung. Người phụ trách chính khác người liên quan; danh sách liên quan có lựa chọn thêm hoặc gỡ. Đổi mối quan hệ không tự đổi nhóm khách. Cập nhật lần liên hệ cuối lấy ngày hẹn của hệ quả rồi trừ số ngày đã đặt, ghi đầu ngày.
- **Cập nhật cơ hội:** đổi người nhận và đổi trạng thái là hai mục khác nhau. Chọn đúng chiến dịch và khách để tìm cơ hội cần cập nhật; không tự coi mọi khách có đúng một cơ hội.
- **Webhook:** chỉ dùng với hệ thống nhận dữ liệu được doanh nghiệp phê duyệt. Nối bước này không chứng minh bên nhận đã xử lý. **Đồng bộ khách tiềm năng** có lựa chọn thêm hoặc gỡ thành viên nhóm quảng cáo, cần nhà cung cấp, kết nối, tài khoản quảng cáo và nhóm đích; không phải luồng nhập khách từ biểu mẫu quảng cáo.
- **Chờ và Dừng:** giờ/phút cộng từ mốc trước; theo ngày có thể đặt giờ đúng trên ngày kết quả. Ví dụ thứ Ba 15 giờ chờ 90 phút cho 16 giờ 30, còn một ngày đúng 8 giờ cho thứ Tư 8 giờ. Trước khi tiếp tục, hệ thống kiểm tra quy trình còn bật, đối tượng và điều kiện vẫn hợp lệ. Dừng hủy hệ quả còn chờ của đúng quy trình, đối tượng và loại sự kiện, không thu hồi thư đã gửi.

Khi cần thứ tự rõ ràng, biểu diễn điều kiện và Chờ trên cùng nhánh; không dùng hai nhánh song song để ngầm yêu cầu một nhánh luôn hoàn tất trước nhánh kia. Một điểm bắt đầu chỉ được phát khi thao tác gốc thành công và cho phép chạy tự động hóa. Người nhận thiếu, bản ghi không còn hợp lệ hoặc bước sau không đạt điều kiện là các nguyên nhân phổ biến gây khác biệt giữa sơ đồ và kết quả.
