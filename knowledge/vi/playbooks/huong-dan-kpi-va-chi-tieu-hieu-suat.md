# Đối soát KPI phiên bản cũ: công thức tự thiết lập, kết quả và Excel

## Chọn đúng phiên bản và kỳ
KPI cũ và KPI v3 có thể dùng các chỉ tiêu giống tên nhưng bộ tính khác nhau. Trong màn chi tiết phiếu cũ, phiếu lặp tháng tự chọn tháng hiện tại, phiếu theo tháng cài đặt chọn tháng đầu tiên được cấu hình. Kiểm tra tháng/năm, chức danh và chế độ dữ liệu tạm hay đã chốt. Kết quả đọc từ phiên bản đã rà soát; menu và các tính năng có thể khác ở từng môi trường.

## Công thức chỉ tiêu tự thiết lập
- Khai báo các biến (V1, V2...) bằng chỉ tiêu nguồn và điều kiện. Mọi biến được nhắc trong công thức phải có khai báo.
- Viết phép nhân rõ ràng, ví dụ 2*V1 thay vì 2(V1). Dùng ngoặc khi có lũy thừa nối tiếp.
- Các hàm được phép khi nhập mới: ABS, AVG, CEIL, FLOOR, IF, INTDIV, MAX, MIN, POW, ROUND, SQRT. Tên hàm viết hoa hay thường đều được. Không coi danh sách hàm Excel là tương đương.
- Công thức cũ không chỉnh sửa có thể vẫn qua kiểm tra cú pháp mới; nếu sửa, hệ thống kiểm tra lại. Việc lưu được không chứng minh kết quả đúng.
- Ví dụ V1 = -3, V1^2 = 9; IF(5==5.0,100,0) = 100. Mẫu số bằng 0 khi tính thực tế dẫn đến giá trị 0; đừng diễn giải thành không có dữ liệu nguồn.
- Kiểm tra dữ liệu mẫu, đặc biệt khi có chia, lũy thừa, giá trị âm hoặc 0. Chưa có kiểm thử trực tiếp việc đánh giá các nhánh IF khi một nhánh có phép tính lỗi.

## Hiểu kết quả cũ
- Với chỉ tiêu hướng tăng, mục tiêu 0 cho tỷ lệ cơ sở 0, kể cả thực hiện dương. Hướng giảm mà mục tiêu và kết quả cùng bằng 0 nhận mức trần (100% mặc định). Giới hạn sàn/trần nếu bật vẫn được áp dụng.
- Thống kê xếp hạng theo tỷ lệ trước trọng số và dùng hạng liền bậc: nếu hai người cùng đứng thứ 1 thì người tiếp theo đứng thứ 2.
- Số công việc xuất sắc/tốt/trung bình phân biệt đúng 5/4/3 sao theo điều kiện mặc định, không phải các ngưỡng cộng dồn.
- Số cơ hội đã gọi đếm cơ hội, không đếm lượt gọi: cần có cuộc gọi đi được trả lời trong kỳ. Mặc định KPI cá nhân xét người phụ trách và người gọi.
- KPI tiếp nhận bảo hành mới theo người lập, ngày lập và phiếu hợp lệ. Khi phân hệ tiếp nhận bảo hành không hoạt động, bộ tính số phiếu mới/hoàn thành trả 0.
- Bộ tính KPI cũ đang khảo sát chưa triển khai giá trị thực tế cho nhóm ticket, đi muộn/vắng mặt, doanh thu theo phiếu thu. Không bê công thức v3 sang và cũng không khẳng định cách các chỉ tiêu chưa hỗ trợ sẽ xuất hiện trên giao diện.

## Tải Excel và kiểm tra
1. Mở chi tiết phiếu, đặt kỳ, chức danh, bản tạm/chốt và khoảng tỷ lệ muốn xem. Nút tải không hiện nếu danh sách kết quả trống.
2. Nút tải sử dụng loại dữ liệu và khoảng tỷ lệ đã chọn, nhưng không truyền bộ lọc nhân viên ở màn hình; file có thể chứa thêm người. Kiểm tra phạm vi file trước khi dùng hoặc chia sẻ.
3. Mỗi chỉ tiêu có Mục tiêu, Thực hiện, Đơn vị, Trọng số và KPI sau trọng số. Cột Tổng KPI % là kết quả từng người. Dòng Tổng cộng cuối file cộng mục tiêu và thực hiện của các dòng được xuất.
4. Với dữ liệu đã chốt, chọn chế độ chốt và tải đúng kỳ; không sử dụng số tạm như số chính thức.

Các quy tắc trên được đối chiếu với bản sản phẩm khảo sát, chưa thao tác thử trên môi trường đang vận hành. Không dùng làm cam kết mọi phiên bản.
