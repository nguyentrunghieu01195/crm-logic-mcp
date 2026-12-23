# Cẩm nang SMS Getfly: eSMS, CMC, VietGuys, FPT và MobiFone

## 1. Lưu đúng cấu hình và kiểm tra bằng số được phép nhận
1. Vào **Cài đặt → Tích hợp → Tích hợp SMS Marketing**. Bấm **Kết nối**, rồi đọc lại **Nhà cung cấp dịch vụ** bên trong khung. Logo và nhãn **Verified** không xác nhận tài khoản của doanh nghiệp đã sẵn sàng gửi.
2. Chọn đúng nhà cung cấp **và phiên bản** đã đăng ký. Dùng tên gửi còn hiệu lực. Nếu cấu hình nhận nhiều tên trong một ô, điền các tên cách nhau bằng dấu phẩy. Chỉ lưu khi thực sự muốn áp dụng cấu hình đang chọn; đổi hãng để xem biểu mẫu không tự thay bản đã lưu.
3. Bấm **Lưu cấu hình** trước khi chạy kiểm tra để không thử nhầm cấu hình cũ. Nếu phần Kiểm tra cho phép thử, chọn số nội bộ được phép nhận và Brandname đã lưu. Đây là một lần gửi thật. Với eSMS, nội dung thử là mẫu cố định của Getfly; một lần thử tốt không chứng minh nội dung chiến dịch khác sẽ được hãng chấp nhận.

## 2. Chọn đúng loại tin và đối chiếu theo hãng

| Nhà cung cấp | Điều cần chú ý |
| --- | --- |
| **eSMS** | Có lựa chọn gửi Unicode trong bản đã kiểm tra, không vì vậy mà có lựa chọn gửi quảng cáo trên cùng màn. Kết quả **100 - Thành công** phản ánh phản hồi gửi của hãng, không xác nhận người nhận đọc tin. |
| **CMC và CMC V3** | Đây là hai lựa chọn khác nhau; CMC V3 được bật lựa chọn Unicode trong màn soạn đã kiểm tra. Lỗi chưa đăng ký mẫu cần đối chiếu với mẫu đã được CMC duyệt, không chỉ mẫu lưu trong CRM. Lỗi hạn mức theo tháng cần quản trị viên xác nhận hạn mức; lỗi tên gửi cần kiểm tra Brandname, không sửa số nhận một cách ngẫu nhiên. Giữ nguyên thông báo CMC V3 khi chuyển hỗ trợ, vì mô tả có thể khác bản thường. |
| **VietGuys** | Hết credits trả trước và vượt giới hạn theo ngày là hai nguyên nhân khác nhau. Nếu báo chuyển mạng hoặc cấu hình nhà mạng cho Brandname, chuyển phản hồi cùng đúng tên gửi và trường hợp số nhận cho đầu mối được phép hỗ trợ. Nếu người nhận đã từ chối, loại họ khỏi đợt gửi lại và tôn trọng lựa chọn của họ. |
| **FPT và FPT V2** | Chọn FPT V2 nếu doanh nghiệp đã được cấp luồng quảng cáo tương ứng. Bật quảng cáo thì không tái dùng mã nhóm cũ từ màn soạn: hãng cấp mã chiến dịch riêng. Dự trù gửi bằng số đoạn mỗi tin nhân với số người đủ điều kiện, không phải xác nhận cước. Có mã chiến dịch không đồng nghĩa đã gửi, nhất là khi hẹn giờ. |
| **MobiFone** | Chọn đúng tên cấu hình đang có trong danh sách, không giả định có mục tự thiết lập V3. Lựa chọn gửi Unicode ở cấu hình đã rà không đồng nghĩa có chế độ quảng cáo. |

## 3. Kiểm tra kết quả và quyết định có gửi lại
- Vào **Marketing → SMS Marketing → Danh sách SMS**, lọc theo đúng tên gửi, chiến dịch và khoảng thời gian; mở **Thất bại** để đọc lý do trước khi làm gì tiếp theo. Với FPT V2, đối chiếu thêm mã chiến dịch hãng trả và giờ hẹn.
- Phân biệt **đã tạo đợt**, **đã ghi nhận gửi** và **đã phát tới thuê bao**. Báo gửi trong CRM không thay thế xác nhận phát tin thực của hãng. Không mặc định đã tới thiết bị, đã đọc hoặc đã tính cước chính thức.
- Không gửi lại cả đợt chỉ vì có một số tin lỗi; tách tin thất bại khỏi tin đã ghi thành công hoặc đang xử lý và giải quyết nguyên nhân trước. Không gửi cho người đã từ chối.

Phạm vi chưa xác minh: giá cước thực, số dư/hạn mức hiện hành theo hợp đồng, trạng thái phát tin do từng hãng cung cấp ở môi trường thực tế, chi tiết quyền theo vai trò và các phiên bản không hiện trong cấu hình.
