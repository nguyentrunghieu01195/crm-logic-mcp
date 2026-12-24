# Bảo mật thông tin khách hàng và liên hệ: phạm vi hồ sơ, dữ liệu nhạy cảm và quyền thao tác

Bảo mật thông tin khách hàng có nhiều lớp. Không đồng nhất việc không thấy hồ sơ, thấy hồ sơ nhưng trường có dấu sao, không thể sửa một trường, và mã hóa dữ liệu lưu trữ. Mỗi doanh nghiệp cần kiểm tra đúng tính năng đang được sử dụng. Nội dung này dựa trên mã nguồn đã rà, chưa kiểm thử đồng bộ mọi kênh trên môi trường vận hành.

## 1. Ba lớp cần phân biệt

| Lớp | Điều kiện | Ý nghĩa |
|---|---|---|
| Phân quyền hồ sơ khách hàng thông thường | Quyền truy cập và phạm vi người phụ trách, người liên quan, cấp trên/phòng ban, xem tất cả theo thiết lập | Xác định người dùng có thể mở hồ sơ và những thao tác được phép |
| Khách hàng riêng tư | Tính năng riêng tư được bật và hồ sơ được đặt riêng tư | Thu hẹp người được truy cập; quyền xem tất cả không tự mở hồ sơ riêng tư; người phụ trách và người liên quan hợp lệ vẫn phải đạt điều kiện truy cập |
| Bảo mật mối quan hệ | Nếu doanh nghiệp dùng chức năng bảo mật mối quan hệ | Có thể giới hạn phạm vi khách hàng theo mối quan hệ; không đồng nghĩa với dấu sao trên điện thoại |
| Dữ liệu nhạy cảm | Trường được đánh dấu nhạy cảm, tính năng bảo vệ tương ứng đang dùng, quyền đọc và quyền sửa được đánh giá | Có thể mở hồ sơ mà vẫn không thấy giá trị đầy đủ hoặc không được sửa trường |

## 2. Cài đặt và trường dữ liệu

- Trên màn tạo/sửa hồ sơ khách, nếu tính năng khách riêng tư bật, phần “Bạn có muốn bảo mật thông tin khách hàng?” hiện hai lựa chọn: **Chỉ người phụ trách được xem, sửa khách hàng này** và **Cho phép cấp trên và những người có quyền xem, sửa khách hàng này**. Đây là cách chọn phạm vi hồ sơ, không phải cấu hình từng trường.
- Cài đặt → Định nghĩa dữ liệu → Khách hàng → trường đủ điều kiện: **Đánh dấu là dữ liệu nhạy cảm**. Chỉ trường được phép và khi tính năng bảo vệ dữ liệu tương ứng đang dùng mới có mục này.
- Trong Cấu hình hệ thống → Khách hàng → Dữ liệu nhạy cảm, cấu hình **Cho phép người phụ trách khách hàng xem dữ liệu nhạy cảm**. Mục này phải được quản trị phù hợp; không cấp quyền cho mọi nhân viên liên quan.

| Trường/phạm vi | Khi được bảo vệ và người dùng thiếu quyền đọc | Lưu ý |
|---|---|---|
| Điện thoại khách, email khách | Che một phần bằng dấu sao | Trường khách khác trường liên hệ |
| Điện thoại, email người liên hệ | Che một phần nếu chính trường liên hệ được bảo vệ | Mở hồ sơ không tự cấp quyền đọc các trường này |
| Xưng hô, chức danh, ngày sinh, giới tính liên hệ | Có cơ chế che giá trị theo cấu hình trường | Dữ liệu có thể không hiển thị theo dạng thường; đối chiếu cấu hình đúng trường |
| Trường tùy chỉnh khách | Có thể che nếu đủ điều kiện đánh dấu | Tùy loại dữ liệu; không nói mọi loại trường đều hỗ trợ |
| Mã khách, mã số thuế, tên liên hệ, nhóm/nguồn/mối quan hệ khách và một số trường cố định | Không thuộc lựa chọn đánh dấu nhạy cảm tương ứng đã rà | Phạm vi hồ sơ vẫn bảo vệ truy cập; không suy ra đây là dữ liệu công khai |
| Người phụ trách | Có kiểm tra quyền trên thao tác thay đổi nếu đánh dấu trường phù hợp | Không đánh đồng với quyền xem điện thoại của người phụ trách |

Mã nguồn thực hiện biểu diễn che dữ liệu ở bước đọc; không phải trình mã hóa hoặc lệnh xóa giá trị lưu trữ. Không lấy dấu sao làm dữ liệu thực tế.

## 3. Ma trận quyền theo vai trò

| Đối tượng/điều kiện | Truy cập hồ sơ | Đọc trường nhạy cảm | Sửa trường nhạy cảm |
|---|---|---|---|
| Không có quyền truy cập/phạm vi hồ sơ | Không mở trong luồng khách hàng thông thường | Không lấy dữ liệu bằng luồng đó | Không |
| Có quyền truy cập và vào được hồ sơ, không có quyền đọc/sửa nhạy cảm | Có | Bị che nếu trường được bảo vệ | Không được phép thay đổi trường |
| Có quyền xem tất cả | Phạm vi thông thường; không tự vượt chế độ riêng tư | Không mặc nhiên | Không mặc nhiên |
| Người phụ trách đúng hồ sơ | Còn kiểm tra quyền truy cập | Có thể đọc nhạy cảm theo cài đặt cho người phụ trách hoặc quyền đọc trực tiếp | Quyền sửa tách riêng; ngoại lệ cho người phụ trách còn phụ thuộc tính năng riêng tư đang bật |
| Người liên quan/người được chia sẻ | Theo phạm vi và quyền truy cập | Không tự có chỉ vì được chia sẻ | Quyền sửa hồ sơ và trường vẫn kiểm tra |
| Cấp trên/trưởng phòng | Phạm vi hồ sơ có thể được mở theo quyền/cấu hình | Không tự có quyền đọc nhạy cảm | Không tự có |
| Người tạo hồ sơ | Có thể được bổ sung vào danh sách liên quan nếu bật cấu hình tương ứng | Không tự có quyền đọc nhạy cảm dựa trên vai trò tạo | Không tự có |
| Quản trị hoặc nhiều nhóm quyền | Kiểm tra quyền thực tế; không mặc định vượt mọi bảo mật | Kiểm tra quyền đọc hiệu lực | Kiểm tra quyền sửa hiệu lực |
| API bên ngoài, tác vụ hệ thống, tích hợp | Cần đọc phạm vi được phép và kiểm chứng riêng | Chưa bảo đảm giống luồng tương tác | Không được suy ra một cách chung |

Thứ tự đánh giá nghiệp vụ: quyền vào chức năng → phạm vi hồ sơ (riêng tư/mối quan hệ nếu áp dụng) → quyền thao tác cụ thể → điều kiện đọc/sửa nhạy cảm của trường. Quyền sửa hồ sơ không thay cho quyền sửa trường. Quyền đọc không đồng nghĩa quyền sửa.

## 4. Thay đổi người phụ trách và chia sẻ

- Khi chuyển hồ sơ thường thành riêng tư, danh sách liên quan được điều chỉnh theo người phụ trách, có thể giữ người tạo nếu cấu hình cho người tạo xem bật; không mặc định giữ toàn bộ người xem cũ.
- Thay đổi người phụ trách có thể thay đổi quyền đọc dựa vào vai trò phụ trách. Vai trò cũ không mặc định tiếp tục hưởng ngoại lệ; các quyền được cấp trực tiếp phải đối chiếu riêng.
- Khách riêng tư cần có người phụ trách. Việc gỡ người phụ trách khỏi danh sách liên quan không phải là cách chuyển phụ trách.
- Chia sẻ hồ sơ không tự cấp quyền đọc trường bị bảo mật. Chỉ người có thẩm quyền chỉnh phạm vi người xem theo nghiệp vụ và mục đích phù hợp.

## 5. Tìm kiếm, cập nhật, import và export

| Tác vụ | Hành vi/điều kiện cần đối soát |
|---|---|
| Danh sách, chi tiết, tìm kiếm | Quyền truy cập và phạm vi được kiểm tra. Kết quả hiển thị tiếp tục qua quy tắc đọc trường. Tìm được hồ sơ không đồng nghĩa được xem dữ liệu đầy đủ. Chưa xác minh mọi bộ lọc/kênh; không dùng tìm kiếm để tái dựng dấu sao. |
| Chống trùng | Kiểm tra dữ liệu trùng khác quyền đọc/sửa trường; thông tin trùng không tự cấp quyền mở bản ghi hoặc đọc giá trị bảo mật. |
| Chỉnh sửa hồ sơ | Quyền thao tác ở cấp hồ sơ và trường riêng. Nhánh lưu thường đã rà loại phần cập nhật nhạy cảm không được cấp quyền; dữ liệu hợp lệ còn lại có thể lưu. Giá trị hiển thị đã che không nên dùng để điền lại. |
| Import ghi đè | Kiểm tra quyền cập nhật trước khi ghi đè; phần nhạy cảm không được phép sửa (bao gồm thông tin liên hệ hiện hữu tương ứng) bị bỏ qua. Các trường được phép vẫn cần đạt validation. |
| Xuất Excel | Cần quyền xuất và phạm vi hồ sơ; đọc trường nhạy cảm không mặc nhiên được phép. Cần kiểm thử từng loại file và dòng liên hệ để đảm bảo nhất quán. Không dùng xuất file để lấy thông tin bị che. |
| Tắt đánh dấu nhạy cảm | Thay đổi điều kiện kiểm tra riêng, không phải phục hồi/xóa dữ liệu gốc; vẫn còn quy tắc phạm vi và các bảo mật khác. |
| Thu hồi quyền | Không tuyên bố mọi tab đã mở đều cập nhật tức thời; cần kiểm thử phiên, cấu hình và bộ nhớ tạm. |

Nếu phát hiện thông tin đáng lẽ được bảo vệ xuất hiện đầy đủ trên một màn hình hoặc file, ngừng chia sẻ, không thử cách lấy dữ liệu khác, báo người quản trị và hỗ trợ Getfly. Cung cấp loại màn hình, loại trường, thời điểm, quyền người dùng và cấu hình bằng kênh được doanh nghiệp cho phép; không gửi giá trị nhạy cảm hoặc dữ liệu khách thật qua chat.

## 6. Giới hạn

Đã đối chiếu cơ chế khách hàng và liên hệ từ FE/BE, kiểm chứng phép che trên dữ liệu giả lập. Chưa kiểm thử đầu cuối môi trường phát triển có đủ bộ tài khoản quyền, chưa xác minh nhất quán xuất từng loại file, API/mobile/báo cáo/mẫu in, gửi tin/gọi điện, ảnh hưởng bộ nhớ tạm hay các tác vụ nền đang chạy. Không suy diễn quyền quản trị, mã hóa lưu trữ, cách tổng hợp nhiều nhóm quyền hoặc bảo mật liên phân hệ nếu chưa có căn cứ. Bằng chứng nhạy cảm được lưu riêng nội bộ.


## Đọc đúng biểu diễn dữ liệu bị che

- Khi trường được đánh dấu nhạy cảm, cơ chế bảo mật áp dụng và người xem thiếu quyền đọc, điện thoại/email của hồ sơ khách hoặc liên hệ chính có thể được che một phần. Dấu sao và phần cuối là biểu diễn hiển thị, không phản ánh độ dài hay toàn bộ định dạng giá trị gốc; không nhập lại chuỗi che để cập nhật.
- Các trường khác trong nhánh che toàn phần dùng biểu diễn dấu sao cố định. Không suy số tiền, ngày tháng, số lựa chọn, số 0 hay giá trị trống từ dấu sao. Chưa xác nhận mọi loại trường tùy chỉnh, màn hình và kênh dùng cùng biểu diễn; nếu cần đối chiếu nhờ người có quyền và dùng dữ liệu thử được phép.
- Quyền đọc và quyền sửa là hai điều kiện độc lập. Để kiểm thử bảo mật trường, dùng dữ liệu giả lập, so sánh cùng hồ sơ/cấu hình/phạm vi quyền và kiểm tra kết quả thực tế sau thao tác; không dùng dữ liệu khách thật làm thử nghiệm.
