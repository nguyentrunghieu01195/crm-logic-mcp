# Các loại bảo mật thông tin trong Getfly CRM v6 và vị trí cấu hình

Phạm vi: cơ chế bảo mật dữ liệu người dùng thường sử dụng trên CRM, đối chiếu giao diện và quy tắc cấu hình phía hệ thống. Đây là bản rà tĩnh theo phiên bản nghiệp vụ đã xét, không khẳng định mọi gói dịch vụ và mọi tài khoản đang có đủ module. Không có bằng chứng về một màn hình tổng hợp tên “Bảo mật thông tin” liệt kê một số loại cố định.

## Ma trận loại bảo mật và phạm vi đã kiểm chứng

| Cơ chế | Ý nghĩa, đối tượng | Vị trí | Điều kiện hiển thị/cấu hình | Mặc định đã xác minh | Phạm vi và giới hạn |
|---|---|---|---|---|---|
| Bảo mật khách hàng (riêng tư) | Giới hạn xem/sửa hồ sơ theo lựa chọn riêng tư hoặc quy tắc quyền thông thường. | Tạo/sửa Khách hàng → Thông tin bổ sung, câu hỏi “Bạn có muốn bảo mật thông tin khách hàng?” | Tùy chọn khách hàng riêng tư đã kích hoạt, người dùng có quyền thao tác hồ sơ thích hợp. | Màn tạo mới: mặc định không chọn riêng tư; người đang thao tác là người phụ trách ban đầu. | Phạm vi hồ sơ, không phải một nút che mọi trường. Không tự cấp quyền sửa hoặc xóa trái với quy tắc nghiệp vụ. |
| Bảo mật khách riêng tư khi nhập hàng loạt | Chọn chế độ riêng tư hoặc không riêng tư cho lượt upload. | Upload khách hàng → Cài đặt nâng cao. | Tính năng khách hàng riêng tư đã kích hoạt, quyền nhập thích hợp. | Màn upload khởi tạo không riêng tư. | Nếu chọn riêng tư mà chưa có người phụ trách sau bước phân bổ thì lấy người upload; không tự thay người đã phân bổ. |
| Dữ liệu nhạy cảm | Phân loại trường nhạy cảm; kiểm soát quyền đọc/sửa giá trị. | Cài đặt → Định nghĩa dữ liệu → chọn nhóm và trường → “Đánh dấu là dữ liệu nhạy cảm”. | Quyền truy cập quản trị, module phù hợp, trường được phép chỉnh thuộc tính nhạy cảm. | Màn tạo định nghĩa khởi tạo không đánh dấu; không áp mặc định này cho trường đã tồn tại. | Đã xác nhận cấu hình ở Khách hàng, Đơn hàng, chi tiết đơn hàng với điều kiện module; có ngoại lệ từng trường. Không suy rộng cho mọi module/kênh. |
| Dữ liệu nhạy cảm — cho người phụ trách xem | Bổ sung quyền đọc trường nhạy cảm của hồ sơ mà họ phụ trách. | Cài đặt → Cấu hình hệ thống → Cấu hình CRM → Khách hàng → Dữ liệu nhạy cảm. | Module Dữ liệu nhạy cảm; quyền truy cập/cấu hình CRM ở giao diện và quyền cấu hình CRM để lưu. | Giao diện hiển thị tắt nếu chưa có giá trị trả về. | Không tự chuyển hồ sơ riêng tư, không tự đánh dấu mọi trường, quyền sửa vẫn khác quyền xem. |
| Bảo mật mối quan hệ | Ẩn trạng thái/mối quan hệ khách hàng khi người dùng chưa được phân quyền xem mối quan hệ đó. | Cấu hình CRM → Khách hàng → Mối quan hệ → Bảo mật mối quan hệ. | Module và quyền Thêm của phân hệ Bảo mật mối quan hệ cho nút; quyền cấu hình CRM để lưu. | Giao diện tắt nếu không có giá trị trả về. | Chọn “Ẩn / hiện mối quan hệ” và nhấn Cập nhật. Danh sách “Người được xem mối quan hệ” quản lý riêng, chọn nhiều người theo nhóm phòng ban hoặc chọn từng người. |
| Ẩn thông tin cơ hội | Cài đặt riêng của chiến dịch, có nhóm đối tượng ngoại lệ theo vai trò. | Cài đặt chiến dịch → Ẩn thông tin cơ hội. | Quyền cập nhật chiến dịch theo quy trình. | Chưa xác minh mặc định toàn hệ thống. | Không coi là công tắc bảo mật khách hàng cho tất cả module; xem hướng dẫn chiến dịch. |
| Bảo mật 2 lớp | Bảo vệ đăng nhập. | Cài đặt → Cấu hình hệ thống → Bảo mật. | Quyền truy cập quản trị để cấu hình hệ thống. | Cần kiểm tra thiết lập thực tế. | Không che trường số điện thoại/email trên CRM. |
| Dữ liệu mã hóa HRM | Cơ chế riêng của HRM, khác dữ liệu nhạy cảm CRM. | Cấu hình HRM và nghiệp vụ nhân sự phù hợp. | Tùy module/quyền HRM. | Chưa xác minh toàn bộ thiết lập tại đây. | Không suy diễn mã hóa lưu trữ từ tính năng che trường CRM; cần rà nghiệp vụ HRM riêng. |

Ba cơ chế CRM cốt lõi đã xác minh là **khách hàng riêng tư**, **dữ liệu nhạy cảm** và **bảo mật mối quan hệ**; cơ chế ẩn thông tin cơ hội thuộc chiến dịch có phạm vi riêng. Không gọi đây là số lượng chính thức của toàn bộ hệ thống.

## Chọn đúng cấu hình

**Khách hàng riêng tư**: khi tính năng xuất hiện, màn khách có hai lựa chọn: “Chỉ người phụ trách được xem, sửa khách hàng này” và “Cho phép cấp trên và những người có quyền xem, sửa khách hàng này”. Lựa chọn thứ hai không phải chia sẻ cho mọi người; quyền hồ sơ vẫn áp dụng.

**Cấu hình trường nhạy cảm**: mở Định nghĩa dữ liệu, chọn nhóm phù hợp, mở trường và kiểm tra lựa chọn “Đánh dấu là dữ liệu nhạy cảm”. Có thể cấu hình riêng theo trường hợp được hỗ trợ. Một số trường hệ thống của Khách hàng không cho sửa thuộc tính này, ví dụ mã khách hàng, mối quan hệ, mã số thuế, tên liên hệ cuối cùng, nguồn khách, nhóm khách và ngành nghề. Ngoại lệ cấu hình không đồng nghĩa ai cũng có quyền xem dữ liệu đó.

**Công tắc người phụ trách**: tab Dữ liệu nhạy cảm chỉ có công tắc cho phép người phụ trách xem dữ liệu nhạy cảm. Bật/tắt gửi cập nhật ngay và đọc lại, không có nút lưu riêng. Với hồ sơ khách trong module dữ liệu nhạy cảm, ít nhất cần phân biệt quyền xem và quyền sửa trường:

| Điều kiện người thao tác, vẫn phải có quyền hồ sơ | Đọc trường nhạy cảm khách | Sửa trường nhạy cảm khách |
|---|---|---|
| Có quyền đọc dữ liệu nhạy cảm khách hàng | Điều kiện đọc thỏa | Chưa đủ, cần điều kiện sửa riêng |
| Có quyền sửa dữ liệu nhạy cảm khách hàng | Không dùng riêng quyền sửa để kết luận đọc (cần xét quyền đọc) | Điều kiện sửa trường thỏa |
| Là người phụ trách, bật cho phép người phụ trách xem | Điều kiện đọc bổ sung thỏa | Chỉ dựa vào công tắc chưa đủ, nhánh người phụ trách còn yêu cầu tính năng khách riêng tư được bật |
| Là người phụ trách, công tắc tắt | Không tự có quyền đọc từ vai trò này | Không tự có quyền sửa từ vai trò này |
| Quyền xem toàn bộ khách, người liên quan, cấp trên | Không mặc định bỏ qua kiểm tra quyền trường | Không mặc định bỏ qua kiểm tra quyền trường |

Bảng trên mô tả phép xác định quyền trường của Khách hàng, không bảo đảm mọi kênh đều dùng đồng nhất. Không sử dụng bảng để thay thế quyền hồ sơ, quyền thao tác chứng từ hoặc quyền theo module. Dữ liệu nhạy cảm Khách hàng và Đơn hàng có quyền đọc/sửa riêng; không tự áp quyền trường khách sang đơn hàng và chi tiết đơn.

**Mối quan hệ**: mở danh mục Mối quan hệ, dùng nút Bảo mật mối quan hệ để chọn “Ẩn / hiện mối quan hệ”, nhấn Cập nhật. Người được xem mối quan hệ nằm ở phần sửa danh mục từng mối quan hệ. Việc đánh dấu phòng ban trong danh sách sẽ chọn những nhân viên tương ứng đang hiện; cấu hình lưu người dùng, không đồng nghĩa tự cấp quyền cho mọi nhân viên được chuyển phòng ban sau này. Quản trị nên rà định kỳ khi có thay đổi tổ chức.

## Phân biệt với cơ chế khác

- Ẩn một cột ở danh sách khách là tùy chỉnh hiển thị, không phải cấp hoặc thu hồi quyền dữ liệu.
- Cơ chế lưu số điện thoại (tự thêm số 0 khi thêm số mới) không phải che thông tin.
- Chống trùng và bắt buộc nhập là thuộc tính riêng của trường; không thay cho bảo mật thông tin.
- 2FA bảo mật đăng nhập nhưng không quyết định quyền xem trường CRM.
- Không suy ra dữ liệu đã được mã hóa trong kho lưu trữ từ việc trường hiển thị bị che.

## Đồ thị phụ thuộc cấu hình

Cài đặt hệ thống/Module → Quyền cấu hình → Lựa chọn người có thể xem/sửa hoặc định nghĩa trường → Quyền hồ sơ và quyền trường của đúng đối tượng → Danh sách, chi tiết và chứng từ theo quy tắc từng phân hệ.

Các cạnh đã xác minh: Cấu hình CRM → tùy chọn cho phép người phụ trách đọc trường nhạy cảm; Định nghĩa dữ liệu → thuộc tính nhạy cảm của các nhóm trường được hỗ trợ; Cấu hình khách riêng tư → radio hồ sơ, upload; Mối quan hệ → lựa chọn ẩn/hiện và danh sách người được xem. Không suy diễn quy tắc trên tự động áp dụng giống nhau lên Mobile, Open API, AutoFly, Excel, mẫu in, báo cáo hoặc tích hợp; các phạm vi đó cần rà độc lập.

## Đối soát nếu hai người thấy khác nhau

Kiểm tra đúng hồ sơ, người phụ trách và trạng thái riêng tư, module đã kích hoạt, quyền xem bản ghi, đánh dấu trường nhạy cảm và quyền xem/sửa của đúng phân hệ, công tắc cho người phụ trách, danh sách người được xem mối quan hệ, và nếu đang ở cơ hội thì cấu hình chiến dịch. Không coi quyền quản trị cấu hình là bằng chứng luôn được xem mọi giá trị. Nếu khác nhau giữa hai màn hình hoặc kênh đã được cấp quyền hợp lệ, báo quản trị/hỗ trợ kiểm tra, không tìm cách vượt qua hạn chế hay chia sẻ giá trị nhạy cảm trong yêu cầu trợ giúp.

Mức xác minh: các nhãn màn hình, điều kiện cấu hình và phép tính quyền nêu trên là xác minh qua đối chiếu nghiệp vụ, không phải test tương tác người dùng thực tế. Những kênh chưa rà và trạng thái cấu hình của từng khách hàng cụ thể chưa được xác minh.


## Đối chiếu quyền hiệu lực của nhân viên

- Trong Quản lý người dùng đã đối chiếu, một tài khoản chọn một nhóm quyền. Đổi sang nhóm mới là thay quyền theo nhóm mới, không mặc định cộng hai nhóm. Màn cập nhật hàng loạt cho nhiều nhóm là chỉnh các nhóm được chọn, không phải gán nhiều nhóm cho một người.
- Kiểm tra cả cấu hình nhóm và bảng quyền hiện tại của đúng nhân viên. Thay đổi nhóm có thể cấp lại quyền của các tài khoản thuộc nhóm; chuyển nhóm có thể làm thay đổi quyền đã điều chỉnh riêng. Đọc lại từng quyền cần thiết; không suy từ tên nhóm hoặc quyền cấp trên sang mọi quyền ngang cấp.
- Với một thao tác, xác minh theo thứ tự: quyền trong phân hệ → phạm vi hồ sơ → điều kiện trạng thái/nghiệp vụ → quyền đọc hoặc sửa trường nhạy cảm. Có quyền trường không thay thế quyền sửa hồ sơ; có quyền xem hồ sơ không tự cấp quyền đọc trường. Riêng tư, bảo mật mối quan hệ và dữ liệu nhạy cảm là các lớp cần kiểm tra riêng.
- Chưa xác nhận một quy tắc ưu tiên cho phép/từ chối chung cho mọi cơ chế hoặc tích hợp, cũng chưa bảo đảm tất cả phiên đang mở áp dụng thay đổi quyền cùng thời điểm. Kiểm tra bằng tài khoản và dữ liệu giả lập trong phạm vi được phép nếu cần xác minh hiệu lực.
