# Tích hợp Email marketing: SMTP, MailGun và kiểm tra gửi

Vào **Cài đặt → Tích hợp → Tích hợp Email marketing**, bấm **Kết nối** để mở bảng cấu hình. Kiểm tra **Phương thức gửi email**: chọn **SMTP** cho máy chủ thư riêng đã được quản trị viên phê duyệt, hoặc **API → MailGun** khi dùng luồng MailGun đã đối chiếu. Các thẻ Amazon, Sendgrid và Linex chỉ mở chung bảng, không tự chọn hoặc xác nhận đã kết nối với hãng. Sau khi kiểm tra một thư thử nội bộ và lưu theo quy trình của công ty, mở lại bảng để xác nhận phương thức. Tra từng thư tại **Email Marketing → Chiến dịch email**.

## Chọn đúng phương thức và quyền

| Mục | Cách hiểu |
|---|---|
| **SMTP** | Một phương thức gửi. Chọn khi đội quản trị thư cung cấp cấu hình SMTP được phép dùng. Việc bảng mặc định chọn SMTP không chứng minh đã cấu hình hoặc gửi được. |
| **API → MailGun** | Nhánh API có bằng chứng hỗ trợ trong luồng kiểm tra và gửi marketing đã rà. Kiểm tra đúng tên MailGun trong mục **Nhà cung cấp**, không chỉ nhìn logo ngoài bảng. |
| **Amazon, Sendgrid, Linex** | Có thẻ hiển thị, không có trong danh sách chọn API đã đối chiếu. Nhãn **Verified** trên thẻ không phải trạng thái kết nối của công ty. Nếu đơn vị dùng một dịch vụ của bên thứ ba theo phương thức SMTP, kiểm tra với quản trị viên thư; tài liệu này không xác nhận khả dụng theo hãng hoặc gói dịch vụ. |
| **InfoBip, Maraz.io** | Có lựa chọn trong danh sách API cùng MailGun. Chưa xác minh luồng kiểm tra/gửi marketing hoạt động cho hai lựa chọn này. Không dùng sự xuất hiện trong danh sách làm căn cứ bật thực tế. |

Để xem và lưu phương thức SMTP/API cần quyền **Truy cập quản trị**. Quyền thao tác ở màn **Email Marketing** không tự cho phép chỉnh cấu hình gửi chung. Nếu không thấy thông tin hoặc không lưu được, nhờ quản trị viên kiểm tra quyền.

## Thiết lập từ đầu

1. Mở bảng **Kết nối**, rồi chọn SMTP hoặc API. Nếu dùng API MailGun, chọn **MailGun** ở mục **Nhà cung cấp**.
2. Kiểm tra **Email hiển thị khi gửi**, **Tên hiển thị khi gửi** và **Chữ ký**. Phần thông số của dịch vụ để quản trị viên có thẩm quyền hoàn tất trong hệ thống. Không gửi ảnh chứa các ô kết nối hoặc chuyển tiếp thông tin riêng qua chat.
3. Ở ô **Kiểm tra cấu hình email**, nhập một địa chỉ nhận thử mà tổ chức cho phép. **Kiểm tra cấu hình** gửi một thư thật có tiêu đề **Test config email**; không dùng khách hàng thật làm người nhận thử. Đối chiếu cùng lúc tên và địa chỉ người gửi ở hộp thư thử.
4. Khi muốn thay phương thức chung, nhấn **Lưu cấu hình**. Kiểm tra không thay việc lưu. Mở lại bảng để đối chiếu phương thức và tên nhà cung cấp đã lưu. Chỉ chọn radio rồi đóng bảng không kích hoạt kênh mới.
5. Trước khi đổi, kiểm tra chiến dịch đã hẹn gửi và các thư đang chờ. Luồng đã rà dùng phương thức có hiệu lực lúc xử lý thư; lưu API chuyển sang API, lưu SMTP chuyển lại SMTP. Không giả định kênh khác sẽ tự thay thế khi kênh hiện tại lỗi.

## Người gửi, chữ ký và lịch gửi

- **Email hệ thống** trong màn soạn dùng địa chỉ và tên hiển thị thuộc phương thức đã cấu hình. **Email cá nhân** dùng địa chỉ và tên hiển thị của người dùng hiện tại nhưng vẫn gửi qua phương thức marketing chung. Ô **Email gửi** theo lựa chọn, không nhập tùy ý.
- **Tên hiển thị** không phải địa chỉ email, và danh tính hiển thị trên thư không phải lựa chọn một nhà cung cấp riêng cho chiến dịch. Nếu không đúng tên hoặc địa chỉ mong muốn, kiểm tra cấu hình hệ thống hoặc hồ sơ cá nhân trước khi gửi.
- SMTP và API có phần **Chữ ký** riêng. Chữ ký hệ thống lấy theo phương thức đang hoạt động khi được yêu cầu; không mặc định thư đã soạn sẽ tự cập nhật nội dung.
- Trong màn soạn, dùng **Gửi ngay** hoặc **Gửi vào lúc** cho tác vụ được ủy quyền. Chọn hẹn giờ không có nghĩa thư đã được giao. Nếu vừa đổi kênh, đối chiếu cả phương thức chung và email người gửi trên thư đang chờ.

## Đọc kết quả gửi và xử lý khi có lỗi

1. Vào **Email Marketing → Chiến dịch email**. Bấm tiêu đề chiến dịch để mở **Danh sách Email** của nhóm. Nếu có số ở cột **Gửi thành công**, **Gửi thất bại** hoặc **Chưa gửi**, dùng biểu tượng thông tin cạnh số để mở nhóm tương ứng.
2. **Gửi thành công** là kết quả CRM ghi nhận ở bước gửi, không chứng minh vào **Hộp thư đến** hoặc đã được đọc. **Chưa gửi** là nhóm chờ chưa có dấu vết thử theo bộ lọc đó. **Gửi thất bại** có thể bao gồm lỗi, thư bị chặn, hoặc thư vẫn ở trạng thái chờ sau lần xử lý.
3. Nếu thư mẫu thành công nhưng chiến dịch lỗi, so phương thức đã lưu, danh tính gửi trên thư, địa chỉ nhận, tình trạng đã hủy nhận và tệp đính kèm. Thư mẫu không xác nhận đúng danh sách người nhận, lịch hay tệp của chiến dịch.
4. **Gửi lại** trong bảng chiến dịch chỉ chọn thư thuộc nhóm lỗi của chiến dịch, không gửi lại những thư đã thành công. Số thư được chọn để gửi lại chưa phải số thành công. Không thử lại nếu người nhận đã từ chối, hoặc khi nguyên nhân vẫn chưa xử lý. **Tính lại thống kê** chỉ để đối chiếu chỉ số.
5. Khi cần hỗ trợ, ghi phương thức, hãng đang chọn, thời điểm, mã chiến dịch, nhóm trạng thái và thông báo đã che dữ liệu cá nhân. Không gửi các trường kết nối bí mật hoặc ảnh chứa toàn bộ danh sách người nhận.

Khả dụng của gói dịch vụ, hạn mức cụ thể của từng hãng, khả năng chuyển địa chỉ gửi và tình trạng chuyển phát tới một hộp thư thật phải được xác nhận trên tài khoản được phép dùng. Việc tài liệu hóa không phải một lần kiểm thử gửi thực.
