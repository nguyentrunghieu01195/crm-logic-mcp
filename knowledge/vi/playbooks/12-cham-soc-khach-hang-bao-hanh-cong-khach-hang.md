# Chăm sóc khách hàng: yêu cầu hỗ trợ, bảo hành và cổng C3S

## Giao người xử lý và kiểm tra yêu cầu bị chặn
Khi nhân viên tiếp nhận yêu cầu, hệ thống ghi người nhận, thời điểm nhận và đặt người đó làm người xử lý ban đầu. Khi chỉ bàn giao người xử lý, hệ thống không thay lịch sử tiếp nhận. Nếu báo phiếu đã đóng, kiểm tra thông tin đóng và không đóng lần nữa. Nếu không chọn người liên hệ, hệ thống tìm liên hệ chính; nếu đã chọn liên hệ thì phải thuộc đúng khách hàng. Nếu để trống số khẩn cấp và có người liên hệ, hệ thống dùng số điện thoại nhà của người đó nếu có.

## Thời hạn theo mức ưu tiên
Mốc mặc định cho Nghiêm trọng, Cao, Trung bình và Thấp lần lượt là 1, 3, 5 và 7 ngày. Số ngày cấu hình là số nguyên từ 0 đến 365. Khi tạo phiếu, có mức ưu tiên nhưng chưa đặt thời gian dự kiến thì hệ thống mới tính hạn; đổi sang một mức ưu tiên khác trên phiếu đã tạo thì tính lại từ mốc tạo. Cách đếm bỏ Chủ Nhật, vẫn tính thứ Bảy và giữ giờ của mốc bắt đầu. Ví dụ tạo lúc 10:00 thứ Sáu với hạn hai ngày thì kết quả là 10:00 thứ Hai.

## Tự tiếp nhận và nhắc khách là hai luồng khác nhau
Tự tiếp nhận xét phiếu mới, công tắc bật và khung giờ. Giờ bắt đầu nằm trong khung; giờ cuối không nằm trong khung. Ví dụ 23:00–07:00 áp dụng qua nửa đêm, không áp dụng lúc 07:00. Để trống cả cặp giờ hoặc chọn cùng một giờ có nghĩa áp dụng cả ngày. Người tiếp nhận và người phản hồi có thể khác nhau; chỉ có mẫu phản hồi mới tạo bình luận, và chỉ có trạng thái đích mới chuyển theo cấu hình này.

Nhắc khách chưa phản hồi theo trạng thái có thể gồm tối đa 20 quy tắc. Mỗi quy tắc chọn từ 1 đến 20 trạng thái, có nội dung, và thời gian chờ là số nguyên từ 1 đến 10.000 phút, giờ, ngày hoặc tháng theo đơn vị đã chọn. Mốc riêng trong mục Thời gian trả lời tối thiểu 5 phút; không áp dụng giới hạn này thay cho quy tắc nhắc khách. Cài gửi thư phản hồi bằng thư tiếp thị cần quyền truy cập quản trị và mặc định tắt nếu chưa cấu hình.

## Đọc bản xuất và báo cáo hỗ trợ
Bản xuất đo thời gian chờ nhận bằng chênh lệch giữa thời điểm tạo và nhận, thời gian xử lý bằng chênh lệch giữa nhận và hoàn thành. Hai cột xuất số giây và để trống nếu thiếu mốc cần thiết. Nếu tạo lúc 09:00, nhận 09:10 và hoàn thành 09:25, hai cột lần lượt là 600 và 900 giây.

Tỷ lệ hoàn thành mỗi nhân viên lấy số phiếu ở trạng thái cuối chia số phiếu của người đó, làm tròn phần trăm 2 chữ số. Tổng toàn báo cáo có thể gồm phiếu chưa phân người, trong khi các dòng nhân viên không có các phiếu đó. Điểm sao chung lấy tổng điểm chia số phiếu đã kết thúc có người xử lý, không phải trung bình các điểm theo người. Phiếu kết thúc thiếu điểm có thể nhận giá trị mặc định 2 sao; đó không phải một lượt khách đánh giá.

## Tiếp nhận và cập nhật bảo hành
Khi tạo phải chọn khách hàng, phòng ban tiếp nhận và danh sách sản phẩm. Phiếu chưa có người nhận bắt đầu ở Mới nhập; chọn người nhận hợp lệ ngay thì bắt đầu ở Mới nhận. Đăng ký nhận phiếu chỉ áp dụng khi phiếu còn Mới nhập và người nhận thuộc phòng ban tiếp nhận. Phiếu Mới nhập hoặc Đã hủy không dùng luồng đổi trạng thái thông thường; phiếu Đã hủy không sửa nội dung được. Khi được phép sửa phiếu, bỏ người tiếp nhận sẽ đưa phiếu về Mới nhập; gán người nhận cho phiếu Mới nhập thì chuyển sang Mới nhận.

Linh kiện có thao tác riêng: người cập nhật phải là người tiếp nhận, có quyền truy cập bảo hành, và phiếu không thuộc hai trạng thái bị chặn nêu trên. Sản phẩm khóa đã nằm trên phiếu có thể giữ khi sửa, nhưng không thêm sản phẩm khóa mới. Tổng phí chỉ cộng số lượng nhân phí theo từng dòng sản phẩm bảo hành. Ví dụ 2 món phí 50.000 đồng và 3 món phí 20.000 đồng cho tổng 160.000 đồng; mục linh kiện không tự tạo thêm dòng phí. Khi tìm phiếu sắp tới ngày giao trả, dùng bộ lọc ngày giao trả, không thay bằng ngày tạo phiếu.

## Cổng khách hàng C3S
Cổng lấy danh mục hỗ trợ còn hiệu lực có danh mục cha. Khi khách gửi thành công, nhóm người liên quan tới danh mục nhận thông báo; người tự tiếp nhận đã cấu hình cũng được đưa vào danh sách nếu chức năng bật, không lặp người đã có. Đánh giá lưu thành công có thể phát thông báo riêng tới nhóm danh mục. Sau khi khách đóng yêu cầu thành công, luồng C3S chuyển sang trạng thái hỗ trợ còn hiệu lực có thứ tự cuối; việc này không xác nhận bảo hành đã trả hàng. Số lượng chưa đánh giá dựa vào khách đã gửi phản hồi hay chưa, không dựa vào việc phiếu đang hiện 2 sao mặc định.
