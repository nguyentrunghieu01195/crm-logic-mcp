# Đối soát công nợ, quỹ, ngân sách và báo cáo tài chính

Ví dụ chỉ minh họa cách phần mềm tính trong phiên bản đối chiếu. Khi số liệu không khớp, dùng cùng bộ lọc, ngày chứng từ và trạng thái hợp lệ để kiểm tra, không tự sửa chứng từ theo ví dụ.

## Công nợ theo kỳ và bản in

- Số dư cuối kỳ trên màn hình chi tiết dùng Dư đầu kỳ + Phát sinh Nợ − Phát sinh Có, giữ dấu của số dư đầu kỳ.
- Bản PDF ở nhánh đã rà chỉ cộng dư đầu kỳ khi dương; nếu đầu kỳ âm có thể chênh. Ví dụ âm 3 triệu, Nợ 5 triệu, Có 2 triệu: màn hình 0, bản PDF 3 triệu. Đối chiếu hai kết quả thay vì kết luận khách nợ thêm.
- Tổng phát sinh trên chi tiết tính toàn bộ dòng khớp bộ lọc, không riêng trang hiện tại. Bản PDF sắp ngày chứng từ cũ trước rồi tới lúc tạo dòng công nợ khi trùng ngày; tệp Excel đơn bán tải từ đây lấy thời điểm cập nhật ở cột Thời gian.
- Dự đoán công nợ không phải công nợ thực tế: hợp đồng bán chưa duyệt không được cộng; hợp đồng nhiều lần chỉ cộng phần số kỳ tròn đủ điều kiện, không mặc định tính tỷ lệ kỳ lẻ.

## Ngân sách và phê duyệt

- Trong thống kê chi tiết, cột phát sinh tháng của mỗi dòng chỉ lấy nhật ký gắn trực tiếp với hạng mục đó. Không tự cộng chi phí con vào cha. Hạng mục không phát sinh vẫn có thể hiển thị 0.
- Khi duyệt thay đổi chi phí một hạng mục, kiểm tra tổng chi phí thực hiện các mục cấp gốc cộng (đề nghị mới − chi phí cũ). Ví dụ tổng 8 triệu, mục cũ 2 triệu, đề nghị 5 triệu: số đem so là 11 triệu, không phải 13 triệu.
- Duyệt toàn bộ ngân sách giữ chi phí hiện tại của mục không có số đề nghị; đề nghị khác 0 được dùng để thay chi phí và xóa giá trị đề nghị.

## Chi tiết quỹ

- Ngày chốt xét riêng từng quỹ. Quỹ chốt sau ngày cuối báo cáo không đóng góp cho khoảng đó; quỹ con khác vẫn tính theo ngày chốt riêng.
- Nếu ngày chốt đúng ngày cuối kỳ, chưa cộng phát sinh từ ngày sau chốt. Tồn quỹ có thể chứa số dư khai báo trong ngày chốt trong khi thu và chi bằng 0.
- Một dòng quỹ trong thống kê thời gian có thể hiện 0 vì là phần trong kỳ, còn tiền đầu kỳ nằm ở dòng Tồn đầu quỹ.

## Báo cáo tài chính tự thiết lập

- Chỉ tiêu phát sinh theo mã cha cộng dòng hạch toán trực tiếp của mã cha và mã con hợp lệ, đúng vế và kỳ.
- Phát sinh đối ứng có chiều; đảo hai mã không đảm bảo kết quả giữ nguyên.
- Hằng số giống ở cột năm trước và năm nay; phát sinh và chỉ tiêu liên quan vẫn được tính riêng từng kỳ.
