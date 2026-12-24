# So sánh KiotViet bán lẻ và KiotViet Salon trong Getfly CRM

## Ma trận nghiệp vụ đối chiếu

| Tiêu chí | KiotViet bán lẻ | KiotViet Salon |
|---|---|---|
| Cấu hình | Từng gian hàng, nhận khách và hóa đơn có cấu hình riêng | Kết nối Salon riêng; không dùng thiết lập của bán lẻ |
| Nguồn đơn | KiotViet; có nhận thông báo và Đồng bộ ngay theo khoảng ngày mua | Nguồn KiotVietSalon; lấy hóa đơn theo lịch ngày, chưa thấy nút nhập lịch sử trên màn đã rà |
| Lịch xử lý | Cứ ba phút, chọn tối đa 100 yêu cầu chưa xử lý mỗi lượt | Lấy theo trang 50 hóa đơn; lịch lấy 23:59, xử lý ba phút, tối đa 50 yêu cầu mỗi lượt |
| Khách hàng | Cách đối chiếu tùy cấu hình gian hàng; dữ liệu khách và nhóm có thể ghi riêng trước đơn | Ưu tiên mã khách, nếu chưa khớp xét email rồi điện thoại; điện thoại ưu tiên khi cả hai khớp khác hồ sơ |
| Người phụ trách | Có bước đối chiếu nhân viên nguồn với nhân viên Getfly | Chưa thấy ánh xạ nhân viên Salon thành người phụ trách đơn |
| Chiết khấu dòng | Giảm tiền dương × số lượng; giảm âm có nhánh điều chỉnh giá đầu vào | Giảm dương × số lượng; tính tỷ lệ giảm theo đơn giá, vượt 100% dừng lập đơn |
| Tổng tiền | Tính lại theo chi tiết Getfly, giá/chiết khấu, chính sách và làm tròn | Giá trị đầu vào từ hóa đơn không bảo đảm là số lưu cuối; Getfly tính lại theo chi tiết |
| Thanh toán | Có nhánh ghi khoản trực tiếp theo danh sách được nhận diện, sau bước tạo đơn | Luồng đã rà không ánh xạ danh sách trả tiền, phương thức hay số tiền đã trả |
| Hủy | Có nhánh xét riêng khi hóa đơn hủy; kết quả còn phụ thuộc trạng thái và chứng từ Getfly | Chưa đủ bằng chứng có nghiệp vụ đồng bộ hủy hoặc hoàn tiền theo hóa đơn đổi |
| Vận đơn | Có lọc trạng thái theo gian hàng, một lựa chọn riêng có khác biệt cần đối soát | Chưa thấy bộ lọc tương ứng trên màn Salon; không áp dụng logic bán lẻ |
| Trùng và lỗi | Đơn đã có có thể bị bỏ qua; sản phẩm, khách hoặc khoản thu có thể được ghi riêng | Đơn đã có không lập lại; dữ liệu sản phẩm/khách có thể còn dù bước tạo đơn thất bại; nhãn xử lý không chứng minh đơn đã tồn tại |

## Truy vết kết quả

Kiểm tra từng hóa đơn nguồn → hồ sơ khách và sản phẩm → đơn bán, trạng thái duyệt → lịch sử thanh toán → công nợ, chứng từ kho và báo cáo. Không dùng nhãn đã nhận hoặc đã xử lý thay cho số đơn thực tạo; cũng không gửi lại toàn lô chỉ vì thấy một khoản tiền bị thiếu.

Ví dụ hai dịch vụ 100.000 đồng, giảm 10.000 đồng mỗi đơn vị: tiền giảm dòng 20.000 đồng, thành tiền đầu vào 180.000 đồng. Đơn Getfly tiếp tục tính theo chính sách, giảm cấp đơn và cấu hình. Nếu nguồn Salon đã thu đủ, vẫn đối chiếu khoản trả trong Getfly chứ không mặc định đã tạo lịch sử thanh toán.

Đổi cấu hình/ngắt kết nối không phải thao tác xóa đơn đã nhập, cũng chưa chứng minh mọi yêu cầu đã chờ được hủy. Chưa xác minh đầy đủ xử lý đồng thời, khôi phục sau gián đoạn, thử lại theo từng loại lỗi, và thực thi toàn bộ kịch bản trên môi trường vận hành. Đây là đối chiếu nghiệp vụ và kiểm tra cô lập các công thức, không phải cam kết đồng bộ đầu cuối.

## Tài liệu liên quan

- KiotViet bán lẻ: đối soát thành công từng phần và công thức đơn bán.
- Hướng dẫn kết nối và đối soát KiotViet Salon.
- KiotViet: ma trận trạng thái và ngoại lệ.
- Đơn hàng – thanh toán – kho: đối soát đề xuất Action Feed và lỗi ghi nhận một phần.
