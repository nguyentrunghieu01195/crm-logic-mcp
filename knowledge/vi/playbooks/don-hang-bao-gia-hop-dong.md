# Đơn hàng, báo giá và hợp đồng

## Từ cam kết mua bán đến chứng từ
Đơn bán ghi hàng giao cho khách; đơn mua ghi hàng mua về. Bán lẻ tại điểm bán là một luồng bán hàng, không phải một đơn mua. Có thể lập đơn bán trực tiếp hoặc từ thông tin của báo giá, hợp đồng hay cơ hội. Ngày đặt hàng mặc định theo ngày tạo nhưng có thể sửa; để trống mã thì hệ thống cấp mã. Theo luồng lập đơn bán thông thường, nếu không chọn khách hàng, đơn được hiểu là bán cho khách lẻ.

## Đối chiếu tiền hàng, thuế và thực thu
Doanh số là tổng số lượng nhân đơn giá của từng dòng hàng, trước các điều chỉnh. Doanh thu của đơn là tổng thành tiền các dòng, cộng vận chuyển, lắp đặt và thuế toàn đơn, trừ chiết khấu toàn đơn, rồi làm tròn. Số đã thanh toán được theo dõi riêng. Ví dụ bán 2 sản phẩm giá 100.000 đồng, giảm toàn đơn 20.000 đồng, không thuế và không phí: doanh số 200.000 đồng, doanh thu 180.000 đồng. Nếu khách vừa trả 50.000 đồng thì số đã thanh toán mới là 50.000 đồng.

Đừng dùng số đã thanh toán làm tổng giá trị đơn. Khi kiểm tra phần tính tiền hóa đơn bán, bắt đầu bằng tổng tiền các dòng hàng, cộng thuế toàn đơn, trừ chiết khấu toàn đơn, cộng vận chuyển và lắp đặt. Các dòng hàng có thể đã có chiết khấu và thuế riêng; không cộng lại những khoản này lần thứ hai. Với chiết khấu toàn đơn trước thuế, cơ sở tính thuế giảm bởi tiền chiết khấu; nếu chiết khấu sau thuế thì thuế tính trước, chiết khấu theo tỷ lệ tính trên số đã cộng thuế. Phí vận chuyển được tính vào cơ sở tính thuế khi chọn phí trước thuế. Phí lắp đặt theo tỷ lệ có thể tính trên số trước hoặc sau giảm giá theo lựa chọn trên chứng từ.

## Duyệt, hợp đồng và thanh toán
Chờ duyệt, đã duyệt, đang giao, hoàn thành, đã hủy và đã xuất hết là các trạng thái khác nhau. Duyệt không đồng nghĩa khách đã thanh toán. Khi duyệt đơn có khách, hệ thống cập nhật công nợ; quy trình tự động có thể phản ứng với sự kiện duyệt. Với đơn từ hợp đồng có kiểm tra số lượng, phải đối chiếu cả phần đã dùng ở đơn được duyệt, theo từng sản phẩm và phân loại. Khi kỳ thanh toán đã ghi nhận trả tiền, hệ thống chặn xóa kỳ.

## Thứ tự ưu tiên khi áp dụng chính sách giá
Trước khi xét thứ tự ưu tiên, chính sách giá phải đang được kích hoạt, còn hiệu lực, nằm trong thời gian áp dụng (từ ngày bắt đầu đến ngày kết thúc hoặc không giới hạn ngày kết thúc), khớp đối tượng nhân viên áp dụng, khớp đối tượng khách hàng và thỏa mãn điều kiện giá trị đơn hàng (nếu có bật điều kiện theo tổng giá trị lịch sử đơn bán chưa hủy của khách hoặc theo giá trị đơn hàng hiện tại). Nếu người lập đơn chọn đích danh một chính sách giá cụ thể thì hệ thống áp dụng theo chính sách đã chọn đó. Khi có nhiều chính sách giá cùng thỏa mãn, hệ thống xét theo thứ tự ưu tiên từ cao xuống thấp:
1. Phạm vi sản phẩm: Ưu tiên chính sách giá cấu hình riêng cho từng sản phẩm cụ thể trước; chỉ khi không có chính sách riêng theo sản phẩm nào khớp mới xét sang chính sách giảm giá chung cho tất cả sản phẩm (theo nhóm sản phẩm đã chọn hoặc toàn bộ nhóm sản phẩm).
2. Điều kiện số lượng (trong chính sách theo sản phẩm): Ưu tiên chính sách áp dụng cho mọi số lượng (không ràng buộc điều kiện số lượng) trước, sau đó mới xét các dòng có điều kiện số lượng (trong khoảng, lớn hơn, lớn hơn hoặc bằng, bằng, nhỏ hơn, nhỏ hơn hoặc bằng).
3. Nhóm đối tượng áp dụng: Ưu tiên theo thứ tự Tổng giá trị đơn hàng > Khách hàng cụ thể > Nhóm khách hàng > Toàn bộ khách hàng. Nếu đơn chưa chọn khách hàng thì chỉ xét chính sách áp dụng cho toàn bộ khách hàng.
4. Cùng cấp ưu tiên (trong chính sách theo sản phẩm): Ưu tiên dòng chi tiết chính sách giá được tạo mới hơn.

Lưu ý thêm: Nếu dòng chính sách giá theo sản phẩm có chiết khấu phần trăm lớn hơn 0, hệ thống ưu tiên dùng chiết khấu phần trăm và đặt chiết khấu tiền mặt về 0. Nếu chính sách giá khóa không cho sửa giá trên đơn thì hệ thống giữ nguyên mức giá và chiết khấu theo chính sách. Khi không có chính sách giá nào khớp, hệ thống lấy giá niêm yết cộng phụ phí biến thể (nếu có) và chiết khấu mặc định của sản phẩm.
