# Tổ chức, phòng ban, phân quyền và chuyển giao

## Phòng ban, chức vụ và nhóm quyền

- **Phòng ban** đặt bộ phận vào một nhánh của công ty. Chọn phòng cấp trên để di chuyển cả nhánh; không thể chọn chính phòng đó hoặc phòng con của nó. Tên phòng đang sử dụng không được trùng, kể cả ở các nhánh khác nhau.
- **Chức vụ** đặt nhân sự vào một vị trí trong phòng. Tạo phòng mới có sẵn Trưởng phòng, Phó phòng, Trưởng nhóm và Nhân viên. Khi điều chuyển một người sang phòng mới, chọn lại chức vụ của phòng đích. Nếu có chức danh dùng cho KPI, rà riêng chức danh và cấp bậc áp dụng.
- **Nhóm quyền** quy định quyền thao tác của tài khoản. Mỗi tài khoản dùng một nhóm; chuyển sang nhóm đích không cộng thêm quyền của nhóm cũ. Chọn nhiều người trong màn hình Nhóm quyền là chuyển từng người sang cùng nhóm đích.
- **Nhóm quyền cha** là nguồn quyền ban đầu khi tạo nhóm con. Đổi nhóm cha làm cấu hình quyền của nhóm đang sửa được dựng lại theo nhóm cha mới. Xóa một nhóm cha tùy chỉnh có thể xóa cả nhánh nhóm con và chuyển người dùng về nhóm mặc định. Hãy rà quyền và thành viên trước khi đổi hoặc xóa nhóm.

## Xem và sửa dữ liệu của cấp dưới

| Màn hình | Cần kiểm tra |
| --- | --- |
| Khách hàng | Muốn sửa phải có quyền sửa. Với khách đã có người phụ trách, hệ thống còn xét quyền xem tất cả hoặc phạm vi liên quan đến người phụ trách: theo nhánh chức vụ, hoặc theo nhánh phòng ban nếu được cấp quyền sửa theo nhánh. |
| Công việc | Quyền sửa và vai trò trên việc được xét cùng nhau. Vai trò cấp trên của người giao hoặc người nhận có thể đáp ứng điều kiện sửa; việc và dự án vẫn phải ở trạng thái cho phép. Gắn khách trực tiếp vào việc cần quyền sửa và vai trò người giao hoặc cấp trên của người giao hay người nhận; quyền xem tất cả không thay thế điều kiện này. |
| Đơn bán | Quyền truy cập theo nhánh phòng ban xét phòng của người thực hiện, không phải phòng của người lập. Quyền xem không tự cấp quyền sửa hoặc duyệt. |
| Cơ hội | Phải có quyền xem chiến dịch trước. Cấp trên hoặc người cùng cấp với người tiếp nhận có thể qua một điều kiện xem cơ hội, nhưng không vì thế có quyền đổi giai đoạn. Thao tác đổi giai đoạn xét người phụ trách chiến dịch hoặc người tiếp nhận. |

## Phân biệt ba việc trước khi xử lý nhân sự nghỉ việc

1. **Khóa đăng nhập tạm thời:** dùng thao tác Mở khóa khi phù hợp. Đây không phải Xóa hoặc Khôi phục người dùng.
2. **Đã nghỉ việc bên Nhân sự:** ghi nhận trạng thái và ngày nghỉ của hồ sơ. Khi chuyển hồ sơ liên kết sang trạng thái này, hệ thống thu hồi phiên đăng nhập và chặn đăng nhập; không tự xóa người dùng hay chuyển khách. Quyền truy cập CRM qua MCP của nhân sự đã nghỉ việc cũng không còn được chấp nhận. Đơn nghỉ việc duyệt trước ngày nghỉ không làm hồ sơ đổi trạng thái ngay; hệ thống xử lý khi tới ngày nghỉ. Nếu duyệt cuối khi ngày nghỉ đã tới, hệ thống kích hoạt cập nhật ngay.
3. **Xóa người dùng:** đưa tài khoản vào danh sách Đã xóa trong Quản lý người dùng. Hồ sơ nhân sự liên kết được giữ lại và chuyển sang Đã nghỉ việc. Ngày nghỉ đã lưu được giữ; nếu chưa có, dùng ngày xóa người dùng. Xóa hồ sơ nhân sự là thao tác khác, không dùng được cho hồ sơ còn liên kết với tài khoản.

## Bàn giao trước khi xóa hoặc chuyển phòng

1. **Khách hàng:** rà người phụ trách chính và khách riêng tư. Trong hộp xóa người dùng, chọn để khách thường không có người phụ trách hoặc chọn người nhận bàn giao. Nếu có khách riêng tư còn hiệu lực, không thể để danh sách này không người phụ trách. Chọn nhiều người để chia khách luân phiên; mỗi khách được giao cho một người phụ trách.
2. **Cơ hội, công việc, đơn bán:** rà riêng người tiếp nhận cơ hội, người nhận công việc và người thực hiện đơn. Thao tác chuyển khách khi xóa không tự thay các vai trò này. Chỉ đổi trên từng nghiệp vụ khi người thao tác có quyền và bản ghi còn ở trạng thái cho phép.
3. **Phiếu đang chờ duyệt:** vào chi tiết từng phiếu, kiểm tra bước còn chờ và danh sách người có thể duyệt. Không mặc định việc đổi phòng, đổi nhóm quyền hay xóa tài khoản sẽ đưa toàn bộ phiếu cũ sang người thay thế.
4. **Sau khi đổi phòng:** kiểm tra chức vụ và nhóm quyền, lịch sử công tác ở hồ sơ liên kết, tư cách thành viên các chủ đề trao đổi của phòng cũ và phòng mới, và phòng trên bảng lương tháng hiện tại. Điều chuyển không tự đổi phòng của các dòng lương cũ.
5. **Sau khi khôi phục:** chọn phòng, chức vụ và nhóm quyền hợp lệ, đồng thời kiểm tra gói còn chỗ người dùng. Khi khôi phục hoàn tất, hồ sơ nhân sự liên kết về Đang làm việc, nhưng khách đã bàn giao không tự quay về người cũ.
