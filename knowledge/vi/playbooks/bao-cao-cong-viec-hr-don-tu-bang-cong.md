# Đọc và đối soát báo cáo công việc, nhân sự, chấm công và đơn từ

## Công việc: chọn đúng thẻ trước khi so số
Trong Báo cáo → Công việc, Tổng quan, Thống kê theo trạng thái công việc và Thống kê theo khối lượng công việc không phải ba cách hiển thị cùng một phép tính. Tổng quan mở theo tháng này; khi chuyển sang Trạng thái, kỳ được đặt về tháng này, còn Khối lượng mặc định trở về năm nay. Hãy kiểm tra lại kỳ, dự án, người hoặc phòng và điều kiện tương ứng trước khi so. Nút tải trang chỉ xuất hiện ở Trạng thái và Khối lượng, không phải bản xuất nguyên màn Tổng quan.

Ở Tổng quan, biểu đồ ưu tiên bỏ điều kiện chọn riêng một mức để hiện đủ bốn mức từ Khẩn cấp đến Thấp, trong phạm vi các bộ lọc khác. Tỷ lệ lấy số việc của mức đó chia số việc đã được đặt một trong bốn mức; tổng ở giữa vẫn gồm việc chưa rõ ưu tiên. Ví dụ 12 việc, 8 việc có mức ưu tiên và 2 việc Cao thì Cao là 25%. Có tổng nhưng vòng tròn không có lát màu có thể đơn giản là không có việc nào được phân mức.

Thẻ Ưu tiên cao chỉ tính mức Cao. Các thẻ công việc chậm, chưa giao, đang xử lý và hoàn thành dùng điều kiện riêng, có thể chồng lắp. Không cộng các thẻ làm tổng. Khi mở một thẻ, kiểm tra điều kiện thực của thẻ; chẳng hạn thẻ Đã hoàn thành dùng trạng thái hoàn thành của nó, không đồng thời giữ một bộ lọc Đang thực hiện xung đột.

## Chi tiết phòng ban và điểm đánh giá
Chi tiết phòng ban lấy nhánh từ phòng của người đang xem, không mặc nhiên toàn công ty. Nếu khu này trống dù biểu đồ có dữ liệu, kiểm tra phòng gán cho tài khoản. Số nhân viên dựa trên danh sách người hợp lệ; bảng có thể giữ dòng nhân viên với 0 việc trong kỳ. Dữ liệu gộp việc theo người nhận, rồi ghép vào phòng đang gắn trên hồ sơ người dùng; kỳ cũ nhìn lại không phải ảnh chụp sơ đồ tổ chức cũ.

Cột Đang xử lý gồm cả nhóm Chờ xác nhận, không cộng hai cột để đếm việc độc lập. Chậm tiến độ xét mốc hết hạn đã qua đối với các trạng thái đang xét, không bao gồm việc đã hoàn thành chậm. Điểm sao trung bình ở đây chỉ lấy việc đã hoàn thành được từ 1 đến 5 sao. Mở ngăn nhân viên, bấm mức sao để lọc và bấm lại để bỏ lọc. Không suy từ các cột này sang chỉ tiêu KPI sao.

Thẻ Trạng thái với người không có quyền Xem tất cả dùng phạm vi người xem và cấp dưới thay cho lọc phòng. Thẻ Khối lượng dùng biểu đồ theo giá trị Hoàn thành, còn bảng dưới tách Dự kiến và Hoàn thành. Khi có phần lẻ, lưu ý dòng Tổng trung bình trên web lấy phần nguyên từng số trước khi chia; không suy ra phép tính Excel từ dòng này.

## Nhân sự: phân biệt số chốt kỳ và phát sinh trong kỳ
Thẻ Tổng nhân viên xét hồ sơ còn hiệu lực được tạo đến ngày cuối kỳ; Nhân sự mới xét ngày tạo nằm trong kỳ. Biểu đồ Tuyển dụng/Nghỉ việc tách ngày tạo hồ sơ với ngày nghỉ đã ghi. Biểu đồ đổi từ nhóm theo ngày sang nhóm theo tháng khi chênh lệch hai mốc vượt 31 ngày.

Biểu đồ tuổi dùng ngày cuối kỳ để giới hạn hồ sơ nhưng tính tuổi từ ngày sinh đến thời điểm chạy. Hồ sơ không có ngày sinh hoặc ngày sinh không đọc được không tham gia trung bình. Trong bản đối chiếu, điều kiện thật đưa tuổi 22 vào cột nhãn 23–30 và tuổi 36 vào cột nhãn >36; đọc nhãn cẩn thận ở hai biên, không kết luận bản ghi bị thiếu.

## Chấm công: chọn đúng trang tính
Tệp bảng công quản lý có trang tổng hợp theo người và trang Bảng chấm công nhân viên theo từng ngày. So cùng ca, tháng, năm và phạm vi phòng. Ô theo ngày của bảng quản lý ưu tiên nhãn Ngày lễ; chỉ thấy chữ lễ không có nghĩa mất giờ vào ra. Tệp cá nhân, ở cột loại ngày nghỉ, ưu tiên nhãn kết quả đơn rồi mới dùng nhãn ngày lễ nếu không có kết quả đơn. Mở chi tiết ngày để đối chiếu dữ liệu, không coi cách in nhãn là cách tính công.

## Đơn từ: dùng ngày tạo phiếu và đúng nhóm đối chiếu
Thống kê quy trình dùng thời điểm tạo đơn, không dùng ngày nghỉ hoặc ngày duyệt. Cột biểu đồ đại diện quy trình; bấm cột để mở phiếu theo quy trình và các bộ lọc ngày tạo/người lập đang chọn. Bảng Top 5 xếp theo số phiếu của người tạo, không phải người duyệt hoặc người được nghỉ. Chưa đủ căn cứ bảo đảm thứ tự giữa các người bằng số phiếu; không suy rằng mọi phiên bản và mọi loại đơn đều có cùng cách loại trạng thái.
