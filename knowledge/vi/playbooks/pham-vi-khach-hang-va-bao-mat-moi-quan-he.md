# Đối soát bảo mật phạm vi khách hàng khi phân quyền, bàn giao và đổi cơ cấu

Bổ sung cho cẩm nang bảo mật thông tin khách hàng đã có. Bảo mật trường dữ liệu là lớp riêng, không thay thế quyền truy cập hồ sơ hoặc thiết lập phạm vi.

## Ma trận thay đổi phạm vi

| Tình huống | Hành vi trong luồng đã rà | Kiểm tra trước/sau |
|---|---|---|
| Tạo khách riêng tư | Nếu chưa có người phụ trách, lấy người tạo; danh sách liên quan bắt đầu với người phụ trách; có thể thêm người tạo nếu cấu hình cho người tạo xem bật | Người phụ trách khác người tạo vẫn phải được chọn hợp lệ, không tự cấp quyền trường nhạy cảm |
| Tạo khách thường | Giữ danh sách người liên quan đã chọn, thêm người tạo nếu cấu hình cho phép | Không tự áp dụng mặc định người phụ trách của khách riêng tư |
| Chuyển khách thường sang riêng tư | Thiết lập lại người liên quan gồm phụ trách, có thể thêm người tạo nếu được cấu hình | Không mặc định giữ mọi người xem trước đó |
| Đổi phụ trách khách riêng tư, từng hồ sơ hoặc theo lô | Gỡ liên kết phụ trách cũ, thêm phụ trách mới nếu thực sự đổi; phải có người phụ trách | Không coi bỏ chọn gỡ người cũ như với khách thường là giữ quyền trên khách riêng |
| Đổi phụ trách khách thường theo lô | Nếu gán người phụ trách mới khác người cũ, giữ/thêm người cũ nếu không chọn gỡ; có chọn gỡ thì loại | Kiểm tra lựa chọn và danh sách cuối cùng; không áp dụng cho riêng tư |
| Đặt lại người xem | Khách riêng tư giữ người phụ trách; khách thường đặt danh sách liên quan về rỗng | Người tạo và người xem khác không mặc định được giữ |
| Gỡ người xem của một khách riêng tư | Người phụ trách được bảo toàn | Thay đổi phụ trách và thay đổi người xem là hai nghiệp vụ |
| Xóa và bàn giao nhân viên | Nếu có khách riêng tư còn hiệu lực đang do nhân viên phụ trách, không cho chọn nhận bàn giao là Không có người phụ trách, kể cả danh sách có người nhận hợp lệ khác. Bàn giao những khách còn hiệu lực do nhân viên phụ trách cho người nhận đã chọn, luân phiên nếu nhiều người; gỡ liên kết phụ trách cũ | Không suy ra công việc, đơn hàng, cơ hội và mọi quyền được chuyển hết. Đối chiếu từng phân hệ trước khi xóa |
| Đổi người phụ trách khi trường đó được bảo vệ | Kiểm tra cả quyền đổi phụ trách và quyền sửa trường nhạy cảm; phần đổi trường có thể bị bỏ qua nếu thiếu quyền | Đối chiếu người phụ trách thực tế và báo cáo lượt xử lý |

## Cấu hình người tạo được xem khách

Cài đặt → Cấu hình hệ thống → Cấu hình CRM → Khách hàng → Phân quyền, công tắc **Cho phép người tạo được xem khách hàng**. Nhánh nguồn tạo khách và đổi từ thường sang riêng tư dùng thiết lập này để thêm người tạo vào người liên quan. Không khẳng định bật/tắt cấu hình sẽ tự thêm/gỡ người tạo trong mọi khách cũ. Quyền đọc/sửa nhạy cảm còn kiểm tra riêng.

## Phòng ban và mối quan hệ

- Quyền **Khách hàng của phòng ban trực thuộc** xét phòng ban theo người phụ trách của khách, cùng quyền thao tác phù hợp. Xem, sửa, xóa khách qua phạm vi phòng ban là các quyền khác nhau. Thay đổi phòng ban cha có thể làm thay đổi phạm vi; không chọn chính phòng đó hoặc phòng con làm phòng ban cha.
- Không đồng nhất cờ Phòng ban quản lý, tên phòng ban, chức vụ và nhóm quyền. Đổi tên phòng ban cập nhật tên trên thông tin người dùng nhưng không mặc nhiên đổi vị trí nhánh.
- Bảo mật mối quan hệ: Cài đặt → Cấu hình hệ thống → Cấu hình CRM → Khách hàng → Mối quan hệ → Bảo mật mối quan hệ → **Ẩn / hiện mối quan hệ**; bấm **Cập nhật**. Khi module áp dụng và cấu hình bật, nhánh truy cập khách thường được rà yêu cầu quyền mối quan hệ cùng điều kiện người phụ trách. Khi tắt, điều kiện mối quan hệ và người phụ trách được xét khác, không phải tắt quyền truy cập hồ sơ. Khách riêng tư chịu giới hạn riêng tư; không mặc nhiên có quyền chỉ vì được phân quyền mối quan hệ.
- Người được xem mối quan hệ chọn theo nhân viên, hoặc chọn theo nhóm nhân viên đang hiển thị ở từng phòng ban. Danh sách áp dụng là người được chọn khi lưu, không phải quy tắc tự thêm toàn bộ người chuyển vào phòng ban về sau. Quyền thêm/gỡ danh sách có điều kiện riêng trên giao diện. Khi chỉ thay đổi màu hoặc tên mối quan hệ, nên rà lại danh sách người được xem trước/sau lưu, tránh thay đổi quyền ngoài ý muốn.

## Bảo mật liên phân hệ và tệp xuất

Quyền xem chứng từ, quyền truy cập hồ sơ khách và đọc trường nhạy cảm là các lớp riêng. Trong bảo hành, dữ liệu tên, địa chỉ, điện thoại và email khách liên kết có đường áp dụng bảo vệ tương ứng của trường khách ở phần đọc. Danh sách tệp liên quan chứa tài liệu của phiếu, không chứng minh nội dung tệp được che tự động. Các tài liệu cần được xử lý theo phạm vi được phép.

Quyền xuất khách hàng, điều kiện lọc/phạm vi hồ sơ, lựa chọn cột và quyền đọc giá trị nhạy cảm là những khía cạnh riêng. Không coi chọn thêm cột hay xuất file là cách mở giá trị bị che. Chưa xác minh mọi dạng file, mẫu in, API, mobile, báo cáo, tác vụ nền và các kênh khác đồng nhất; nếu nghi ngờ dữ liệu hiển thị vượt quyền thì ngừng chia sẻ và báo quản trị theo kênh được phép, không thử truy cập vòng qua.

## Checklist cho người quản trị có thẩm quyền

1. Xác định người phụ trách thực tế, tính riêng tư và mối quan hệ của hồ sơ.
2. So phạm vi người liên quan, người được chọn xem mối quan hệ và cấu trúc phòng ban hiện hành.
3. Kiểm tra quyền xem, sửa, xóa, thay phụ trách, chia sẻ và xuất riêng từng loại; phân quyền đọc/sửa dữ liệu nhạy cảm là lớp bổ sung.
4. Đối chiếu dữ liệu gốc qua người được phép, không dùng dấu sao hay bản xuất không rõ quyền làm cơ sở thay dữ liệu.
5. Nếu vừa bàn giao, kiểm tra mẫu hồ sơ có quyền hợp lệ và thông tin người nhận; không suy thành công của một thao tác là mọi phân hệ đã cập nhật.


## Lưu danh sách người được xem và hiệu lực quyền

Thao tác thêm và gỡ người được xem mối quan hệ kiểm tra quyền tương ứng, không suy quyền thêm tự cấp quyền gỡ. Chọn thêm ở biểu mẫu nhưng chưa lưu không phải xác nhận quyền đã cập nhật. Khi đổi người phụ trách, nhóm quyền hoặc cơ cấu tổ chức, đối chiếu lại phạm vi hồ sơ và quyền trường; chưa xác minh hiệu lực tức thời trên mọi phiên hoặc tác vụ nền. Bản sao Excel đã xuất nằm ngoài CRM, cần quản lý theo quy trình bảo mật của doanh nghiệp; không mặc định thu hồi quyền CRM tự thu hồi tệp đã tải.
