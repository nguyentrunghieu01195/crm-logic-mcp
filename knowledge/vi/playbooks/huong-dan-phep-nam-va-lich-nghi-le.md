# Đối soát phép năm, ngày bắt đầu tính phép và lịch nghỉ lễ

## Đọc số phép đúng kỳ
Phép cũ trong hạn được dùng trước. Sau hạn, phép mới chỉ bị trừ cho phần đã nghỉ không được bù bằng phép cũ; tổng ngày đã dùng vẫn tính từ đầu năm nên tổng phép trừ đã dùng có thể khác số còn lại. Ví dụ cũ 4, nghỉ trong hạn 2, sau hạn 3, phép mới 6: còn 3 ngày mới; 2 ngày cũ không dùng hết không cộng tiếp. Số dư xem trong kỳ có thể âm nhưng phép chuyển cuối năm không âm. Không suy từ số dư rằng mọi đơn nghỉ vượt phép được duyệt.

## Cấu hình phép tặng
- Mốc thâm niên là số nguyên từ 1 năm, số ngày tặng không âm và tối đa một chữ số thập phân.
- Tặng đích danh cần ít nhất một dòng và danh sách người nhận hợp lệ từng dòng. Chế độ hiện tại được sử dụng khi tính; cấu hình chế độ không dùng có thể vẫn giữ để chuyển lại.
- Xem đúng năm, tháng và đọc lại điều kiện trước khi lưu. Chưa thử thực tế trên môi trường vận hành.

## Nhập và tính lại mốc phép
Trong Cài đặt Nhân sự → Nghỉ phép → danh sách phép nhân viên, tải mẫu, kiểm tra phạm vi người trong file (mẫu không nhất thiết giữ lọc phòng ban). Giữ hàng tiêu đề và đủ 5 cột: STT, Tên đăng nhập, Phòng ban, Vị trí, Ngày bắt đầu. Cột 2 và 5 là dữ liệu nhập; không dùng tệp để điều chuyển nhân viên.

Loại bỏ dòng trùng tên đăng nhập; mốc cuối của tên giống hệt được dùng, tổng đếm hàng còn thành công đếm người xử lý. Kiểm tra người chưa khớp và kết quả sau nhập. Cẩn trọng: ngày bắt đầu để trống có thể xóa lịch sử tính phép người đó. Không nhập nguyên mẫu nếu chưa rà từng dòng.

Nút Tính lại ngày phép lấy lại mốc từ hợp đồng theo cấu hình thử việc; không chỉ làm mới số. Mốc nhập tay có thể bị ghi đè, và hồ sơ không có hợp đồng còn hạn có thể bị bỏ mốc. Lưu bảng đối soát trước thao tác diện rộng, kiểm tra hồ sơ/hợp đồng rồi mới chạy.

## Ngày nghỉ lễ
Cấu hình lịch nghỉ lễ cần tên, thời gian, phạm vi phòng ban, lựa chọn lặp, tỷ lệ lương. Ngày kết thúc không trước ngày đầu, cùng năm; nếu qua năm mới thì cần tách lịch theo năm. Tránh trùng tên giữa các phòng vì kiểm tra tên không tách phòng. Mức phần trăm lương không âm. Đây là điều kiện phần mềm, không phải tư vấn quy định lao động.

Các quy tắc được rà tĩnh trên một phiên bản Getfly; không khẳng định mọi môi trường đã chạy cùng bản.

## Các biên đối chiếu số dư và mốc sinh phép
- Ngưỡng phần trăm tháng đầu làm tròn tỷ lệ hai chữ số trước khi so ngưỡng; ví dụ giả định 49,996% làm tròn 50%, 49,994% làm tròn 49,99%. Không có công chuẩn dương thì không đạt. Ngày lễ tính từ mốc bắt đầu, ngày làm việc theo ca đủ điều kiện, không cộng lặp ngày giao ca. Các tháng kế tiếp trong tập kỳ xét không chạy lại điều kiện riêng tháng đầu.
- Tính phép cả thử việc lấy hợp đồng hợp lệ đầu tiên theo ngày hiệu lực; điều kiện chờ dùng có thử việc hợp lệ và chưa có hợp đồng hợp lệ ngoài nhóm thử việc. Không đồng nhất với kiểm tra còn một hợp đồng hợp lệ chưa hết hạn tại lúc cập nhật mốc.
- Khi dùng phép chuyển năm trước, trong hạn ưu tiên phần cũ theo phép tính; sau hạn, Tổng phép/Đã dùng/Còn lại có thể không trừ trực tiếp vì phần nghỉ đã bù từ phép cũ. Nếu không bật chuyển phép, phần cũ bằng 0 trong nhánh tương ứng. Năm không có phép phát sinh có thể dừng chuỗi chuyển dồn theo nhánh đã rà. Không suy đây là chính sách pháp luật hay quyền lợi cụ thể.
- Khi sửa hợp đồng dẫn đến mốc phép bị xóa, luồng lưu thành công có thể xây lại số phép phát sinh; không suy tự xóa lịch sử đơn nghỉ đã duyệt. Chỉ các kết quả nghỉ phép năm đã duyệt, còn hiệu lực và phù hợp kỳ được cộng vào số đã dùng. Đối soát từng dòng tặng phép lưu hợp lệ; không nhập lại hàng loạt chỉ vì chưa rõ kết quả.
