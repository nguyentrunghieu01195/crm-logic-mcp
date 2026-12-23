# Nhập Excel, lọc đối soát và hợp nhất khách hàng

## Chuẩn bị tệp

Vào **Khách hàng → Tải lên danh sách khách hàng**. Nút này hiển thị cho người có quyền thêm khách. Chọn **Tải danh sách khách hàng mẫu** ngay trên màn nhập để khớp các trường đang dùng. Một tệp dùng một trang tính, một dòng tiêu đề và tối đa 2.000 dòng dữ liệu; giới hạn dòng không phải số hồ sơ vì một hồ sơ có thể đi kèm các dòng liên hệ phụ.

Để nhập nhiều liên hệ của cùng khách, điền liên hệ chính ngay dòng hồ sơ; các dòng sau chỉ điền cột liên hệ. Không lặp mã hoặc thêm giá trị trường hồ sơ khách ở dòng phụ. Với hồ sơ đã có liên hệ chính, dòng chính trong tệp ghi đè ghép vào liên hệ chính hiện có, không mặc nhiên tạo người khác. Kiểm tra theo mã khách và dữ liệu liên hệ trước khi chạy một lượt lớn.

## Bốn bước và các lựa chọn

1. **Chọn tệp.** Công tắc tự động hóa mặc định tắt. Chỉ bật nếu muốn xét các quy trình phù hợp với lượt nhập; việc bật không thay lựa chọn chiến dịch.
2. **Xem trước dữ liệu.** Ghép từng cột vào trường tương ứng. Nếu trường không thuộc phạm vi nhập, bỏ ghép cột hoặc bỏ hẳn cột khỏi tệp, không dùng ô trống đã ghép để biểu đạt “không sửa”. Kiểm tra rõ có bật ghi đè theo mã hay không. Có quyền tải tệp không đồng nghĩa có quyền sửa mọi hồ sơ khớp mã.
3. **Kiểm tra dữ liệu.** Các số hợp lệ/không hợp lệ đếm hồ sơ, không đếm mỗi dòng liên hệ. Nếu có lỗi, xem **Tập tin đã xác định lỗi** khi có. Lỗi được gắn vào khách có thể loại cả cụm dòng của khách đó. **Tiếp tục tải lên** chỉ dùng được khi còn ít nhất một hồ sơ hợp lệ. Tại bước này kiểm tra lựa chọn người phụ trách, nhóm khách, khách riêng tư nếu hệ thống hỗ trợ, và **Thêm cơ hội vào chiến dịch** nếu có quyền thêm cơ hội.
4. **Kết quả.** Đọc riêng số **Thêm mới**, **Cập nhật** và **Bị bỏ qua**. Nếu có khách bị bỏ qua, bấm vào dòng đó để xem chi tiết hiện có. Kết quả ở đây không đồng nhất với lỗi ở bước Kiểm tra: một hồ sơ qua kiểm tra có thể không được cập nhật vì quyền hoặc điều kiện khi lưu.

## Đối soát sau nhập

- Dùng bộ lọc **Dữ liệu upload lúc …** để tìm theo lượt; không dùng Ngày tạo thay cho lượt cập nhật. Nếu có nhiều bộ lọc, tra đúng mốc rồi bỏ bộ lọc phụ khi cần đối chiếu số lượng. Quyền xem vẫn áp dụng.
- Bộ lọc lượt nhập dựa dấu cập nhật đang lưu, không phải ảnh chụp bất biến. Nếu một khách được nhập lại vào lượt sau, khách có thể không còn nằm ở lượt cũ. Giữ tệp và kết quả nhập theo quy trình doanh nghiệp khi cần đối soát về sau.
- Khi tìm theo số của người liên hệ, dùng điều kiện **Điện thoại liên hệ**, không nhầm với số của hồ sơ khách. Mở chi tiết và kiểm tra mục Liên hệ; so hồ sơ mẫu theo mã khách, người phụ trách, liên hệ chính/phụ và dữ liệu cần cập nhật.
- Nếu chọn chiến dịch, mở chiến dịch và kiểm tra cơ hội ở đó. Hồ sơ khách cập nhật thành công không tự chứng minh cơ hội đã tạo.
- Chỉ nhập lại phần cần sửa sau khi đối chiếu, tránh tải lại toàn bộ tệp chỉ vì còn vài dòng chưa khớp.

## Hợp nhất hoặc xử lý nhầm hồ sơ

Mở **hồ sơ muốn giữ** rồi chọn **Merge Khách hàng**. Cần quyền hợp nhất riêng. Chọn hồ sơ nguồn bằng tên hoặc mã; so tên, email, điện thoại và địa chỉ trước khi xác nhận hướng gộp. Chỉ chọn xóa hồ sơ được hợp nhất nếu phù hợp. Không xóa nguồn vẫn không có nghĩa dữ liệu liên kết còn một bản ở mỗi bên.

Sau khi thành công, mở hồ sơ giữ và kiểm tra Thảo luận để xem dấu vết nhận dữ liệu, rồi rà liên hệ và các liên kết nghiệp vụ quan trọng. Nếu giữ hồ sơ nguồn, có thể kiểm tra dấu vết chuyển đi ở Thảo luận của nguồn. Không dùng **Khôi phục** như nút hoàn tác việc chuyển liên kết. Chưa xác nhận có chức năng **Tách/Hoàn tác gộp** riêng trong phạm vi này; nếu gộp nhầm, xác định hai mã khách, giữ bằng chứng hiện trạng và lập danh sách đối tượng cần đối chiếu trước khi chỉnh.
