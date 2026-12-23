# Đọc báo cáo marketing: Optin form, nguồn và chiến dịch

Vào **Thống kê → Optin form** để đối soát đăng ký từ biểu mẫu. Chọn form, khoảng thời gian và nguồn hoặc UTM cần xem. Dùng bảng chi tiết và biểu tượng tải Excel để đối chiếu từng bản ghi. Ba số **lượt xem**, **đăng ký** và **khách có đơn** không cùng đơn vị; riêng tổng lượt xem của form không thay theo kỳ và UTM như số đăng ký. Để xem một chiến dịch CRM, vào **Thống kê → Chiến dịch**, chọn chiến dịch và giữ cùng một kỳ khi chuyển giữa **Tổng quan**, **Nhân viên** và **Khách hàng**.

## Lọc thống kê Optin form

- Mặc định là **Tháng này**. Chọn một form, nguồn CRM, người tạo, khách giới thiệu, UTM Source hoặc UTM Campaign nếu cần. Không có lựa chọn trực tiếp **Tất cả**, **Hôm nay** và **Hôm qua** tại màn đã rà. Để xem một ngày, dùng cùng ngày đầu và ngày cuối trong khoảng tùy chọn.
- Khi đối soát số đăng ký và bảng chi tiết, ngày cuối của kỳ tự đặt đến hết ngày. Đối chiếu cột **Thời gian tạo** của dòng báo cáo, không dùng **Ngày tạo khách hàng**. Khách được tạo trước đó vẫn có thể đăng ký trong kỳ này.
- Không thấy tab **Optin form** không nhất thiết là chưa có biểu mẫu. Kiểm tra quyền truy cập báo cáo; quyền xem tất cả quyết định phạm vi ở một số phần của báo cáo. So sánh giữa hai người dùng cần ghi nhận phạm vi xem trước.

## Ba số trong phễu và cách tính

| Chỉ số | Số liệu dùng để tính |
|---|---|
| **Tổng khách hàng xem optin form** | Bộ đếm lượt xem đã lưu của các form được lấy; chọn form tác động đến phép cộng, nhưng đổi kỳ, UTM hoặc khách giới thiệu không làm nó thành lượt xem của riêng lát cắt đó. Không coi là số người duy nhất. |
| **Tổng số khách hàng đăng ký** | Số bản ghi đăng ký thỏa điều kiện, không phải số hồ sơ khách duy nhất. Với khách giới thiệu, dòng chi tiết đã lọc đáng tin hơn ô tổng quan khi đối soát vì ô này không áp bộ lọc đó như bảng chi tiết. |
| **Khách hàng** cạnh **Doanh thu** | Số hồ sơ khách có bản ghi đăng ký trong phạm vi và có ít nhất một đơn bán chưa hủy. Một khách có nhiều đơn vẫn chỉ tính một; điều kiện chọn khách không yêu cầu ngày đơn nằm trong kỳ đăng ký. |
| **Doanh thu** | Tổng giá trị thực của các đơn bán của tập khách trên. Phép cộng không thêm điều kiện ngày đơn hoặc yêu cầu đơn gắn trực tiếp với form. Không phải tiền đã thu. |
| Thanh xem → đăng ký | Đăng ký ÷ lượt xem × 100, làm tròn số nguyên. |
| Thanh đăng ký → khách | Khách có đơn ÷ đăng ký × 100, làm tròn số nguyên. |

Nếu tử hoặc mẫu không dương, thanh tương ứng là 0. Ví dụ giả lập: 120 lượt xem, 17 đăng ký và 5 khách có đơn thì hai thanh tương ứng 14% và 29%. Do lượt xem và đăng ký không cùng bộ lọc kỳ/UTM, không dùng 14% trong ví dụ để kết luận riêng về một kênh hoặc một kỳ tài chính nếu chưa có lượt xem của đúng tập đó.

## Phân biệt nguồn và đọc biểu đồ

- **Nguồn** là nguồn CRM trên bản ghi đăng ký. **UTM Source** và **UTM Campaign** là giá trị từ đường dẫn. **Chiến dịch** ở bảng chi tiết là chiến dịch CRM của cơ hội, không phải cột UTM Campaign.
- **Số lượng theo nguồn** mặc định hiển thị riêng tối đa chín nguồn hợp lệ có dữ liệu theo thứ tự danh mục được lấy, không bảo đảm là chín nguồn có nhiều đăng ký nhất. Nguồn hợp lệ còn lại được gộp vào **Khác**; bản ghi không có nguồn là nhóm riêng. Một bản ghi xuất hiện trong nhóm **Không xác định** của biểu đồ UTM vẫn có thể có nguồn CRM.
- **Số lượng theo form** đếm các bản ghi đăng ký theo mẫu, không đếm lượt xem. **Tăng trưởng số lượng cơ hội** chỉ vẽ tối đa bốn form có nhiều bản ghi nhất trong phạm vi, với số lũy kế theo từng form. Chọn trực tiếp form cần đối chiếu nếu không nằm trong bốn đường; khi thu hẹp kỳ tùy đặt, trục có thể chuyển từ năm/tháng về ngày.
- **Thống kê trang đặt form đăng ký** nhóm theo nội dung liên kết nguồn đã được ghi, không phải thống kê lượng truy cập website. Các URL khác nhau có thể thành các dòng khác nhau. Lọc một form trước khi đối chiếu những link của form đó.

## Đối chiếu một dòng và xuất báo cáo

1. Chọn form và kỳ ngắn; thêm nguồn hoặc giá trị UTM cần kiểm chứng.
2. Trong bảng chi tiết, so **Thời gian tạo**, **Tên form**, **Nguồn khách hàng**, **Nguồn cơ hội**, **Chi tiết nguồn**, **UTM Source** và **UTM Campaign**. Ngày tạo hồ sơ là một cột riêng. Cột người giới thiệu ưu tiên khách; nếu không có khách mà có nhân viên giới thiệu thì hiển thị nhân viên.
3. Mở hồ sơ khách, cơ hội hoặc chiến dịch bằng tên có liên kết. Nếu không có cơ hội, kiểm tra hồ sơ khách và thiết lập tạo cơ hội của form. Không suy ra mất dữ liệu chỉ vì cột trống.
4. Bấm biểu tượng tải ở đầu bảng chi tiết để xuất Excel theo bộ lọc. Không cần tải từng trang. Khi đối chiếu số hồ sơ duy nhất, nhóm lại theo hồ sơ khách; số dòng Excel không phải số hồ sơ riêng biệt.
5. Nếu đổi bộ lọc làm mất dòng đang tìm, bỏ từng điều kiện một. Không trộn số từ trang đặt form, từ bảng cơ hội hoặc từ tổng lượt xem khi đơn vị đếm khác nhau.

## Báo cáo Chiến dịch: doanh thu, doanh số và nguyên nhân thất bại

- **Tổng quan → Doanh thu**: cộng giá trị thực của đơn thuộc chiến dịch theo ngày đơn, với trạng thái **Đã duyệt**, **Đang giao hàng** hoặc **Đã hoàn thành**. Đừng đối chiếu bằng ngày tạo cơ hội hoặc ngày thu tiền.
- **Nhân viên → Khách hàng phụ trách trong chiến dịch**: doanh số nhóm theo người được giao đơn, không phải người tạo đơn. **Tỷ lệ** là doanh số cá nhân chia doanh số nhóm trong bảng rồi nhân 100, làm tròn hai chữ số thập phân. Nếu tổng không dương hoặc cá nhân không có doanh số thì tỷ lệ là 0. Đây không phải tỷ lệ thắng cơ hội.
- **Khách hàng → Nguyên nhân thất bại**: đối chiếu cơ hội hiện thất bại có nguyên nhân hợp lệ theo **ngày tạo cơ hội**, không theo ngày đánh dấu thất bại. Một cơ hội tạo tháng trước nhưng đóng thất bại tháng này có thể không xuất hiện khi chỉ xem tháng này.
- Khi hai báo cáo cho kết quả khác nhau, ghi lại **tên chỉ số, bộ lọc, đối tượng được đếm và mốc ngày**. Ví dụ, kỳ của doanh thu Optin form lọc nhóm khách theo lúc đăng ký, còn kỳ của doanh thu Tổng quan chiến dịch lọc theo ngày đơn; không kỳ vọng hai số bằng nhau.
