# KiotViet: ma trận trạng thái, tính tiền và đối soát ngoại lệ

## Bộ lọc vận đơn theo gian hàng

| Điều kiện lưu | Hóa đơn thường | Hóa đơn đã hủy |
|---|---|---|
| Chưa cấu hình hoặc xóa hết lựa chọn | Không chạy bộ lọc vận đơn; điều kiện nghiệp vụ khác vẫn áp dụng. | Tìm đơn tương ứng và thử hủy theo điều kiện Getfly. |
| Chỉ chọn một trạng thái có giá trị khác nhóm không trạng thái | Chỉ những hóa đơn có trạng thái đó qua bước lọc. | Nhánh hủy đi riêng, chạy trước bộ lọc này. |
| Chọn nhiều trạng thái | Lọc theo danh sách; thiếu trường hoặc giá trị null được xét như Không có trạng thái vận đơn; chuỗi rỗng không mặc nhiên tương đương null (đã kiểm tra phép lọc cục bộ). | Không bị bộ lọc hóa đơn thường loại trước bước xét hủy. |
| Chỉ chọn Không có trạng thái vận đơn | Trong bản đã đối chiếu, lựa chọn lưu được đọc theo dạng làm nhánh lọc không chạy. Đây là điểm không nhất quán với ý nghĩa lựa chọn trên giao diện. Không dùng nó như bảo đảm giới hạn một nhóm. | Không thay điều kiện hủy của Getfly. |
| Trạng thái gửi đến không khớp danh sách | Khi bộ lọc đang chạy, hóa đơn bị loại ở bước này; không suy ra lỗi kết nối. | Rà mã đơn và kết quả thử hủy. |

Kết luận trên được kiểm tra theo đường lưu, đọc và xử lý của bản đang rà, cùng phép kiểm tra giá trị cục bộ. Chưa chạy trên dữ liệu thật.

## Ma trận hủy, trả hàng và chứng từ liên kết

| Tình huống trên Getfly | Kết quả trong luồng hủy đang rà |
|---|---|
| Chưa có đơn khớp | Không tạo một đơn hủy mới. |
| Chờ duyệt | Có thể được hủy nếu đủ điều kiện; bước điều chỉnh công nợ khi hủy bỏ qua đơn vốn chờ duyệt. |
| Đã duyệt | Kiểm tra điều kiện hủy và lượng đã xuất theo từng dòng; nếu hủy thành công và có khách liên kết thì có bước điều chỉnh công nợ của đơn. |
| Đang giao, Đã hoàn thành, Đã hủy | Bị chặn ở kiểm tra hủy đơn thường. Không đọc nhãn đã xuất hết trên giao diện thay cho việc kiểm tra dữ liệu và điều kiện kho thực tế. |
| Xuất một phần hoặc đã có hàng xuất chưa xử lý trả | Kiểm tra lượng gốc, đã xuất, còn được xuất và lượng trả theo từng dòng. Nhập trả một phần không tự mở quyền hủy. |
| Có phiếu kho còn chờ | Nếu hủy đơn thành công, phiếu nhập/xuất còn hiệu lực, đúng đơn và đang chờ có thể bị từ chối; không phải đảo phiếu đã duyệt. |
| Đã nhận một phần hoặc toàn bộ tiền, có phiếu thu | Không có bước tự hoàn tiền hay tự hủy phiếu thu trong luồng này. Đối chiếu Quỹ và khoản thu riêng. |
| Có hàng thực tế được trả | Nhập trả là quy trình riêng; chứng từ nhập trả chờ hoặc chưa qua bước cuối chưa ghi tăng tồn. Số lượng kiểm tra theo hàng/phân loại và phần đã xuất trừ phần đã nhập trả. |

## Công thức và ví dụ đối soát

- Dòng nhận từ KiotViet: với giảm tiền dương, tiền giảm dòng = số lượng × mức giảm một đơn vị; thành tiền đầu vào = số lượng × đơn giá − tiền giảm dòng. Nếu mức giảm báo âm, nhánh ghép cộng trị tuyệt đối vào đơn giá. Nếu tỷ lệ dương được nhận, Getfly tính lại tiền giảm theo tỷ lệ và không trừ đồng thời cả hai cách.
- Ví dụ giả lập: 3 món × 100.000 đồng, giảm 10.000 đồng/món → tiền giảm dòng 30.000 đồng, thành tiền đầu vào 270.000 đồng. Nếu còn giảm cấp đơn 20.000 đồng, không có thuế, phí hoặc thay đổi giá theo cấu hình khác, còn 250.000 đồng.
- Ví dụ tỷ lệ 10% được nhận: 3 món × 100.000 đồng → tiền giảm 30.000 đồng; nếu đã có một giá trị giảm tiền đầu vào thì không trừ thêm một lần. Luồng kéo theo khoảng ngày không bảo đảm truyền tỷ lệ giảm giống luồng nhận thay đổi.
- Tổng đơn Getfly tính lại theo các dòng, thuế, chiết khấu, phí và quy tắc làm tròn của đơn bán. Không mặc định sao chép VAT, phí giao của KiotViet hay tổng tiền nguồn. Giá và chiết khấu có thể đổi nếu chính sách giá Getfly phù hợp. Kiểm tra cả đơn vị tính và quy tắc thuế trong Getfly khi so tổng.
- Ví dụ trả tiền: tổng đơn Getfly 1.000.000 đồng, có đúng hai khoản đã ghi hợp lệ 300.000 và 200.000 đồng → đã trả 500.000 đồng, còn 500.000 đồng. Không dùng tổng giao dịch nguồn cho các khoản chưa xác minh đã ghi.

## Thành công một phần và lấy lại dữ liệu

Đã thấy đơn không có nghĩa từng khoản tiền đã được lưu. Đơn được lưu trước, sau đó các khoản hợp lệ được ghi riêng. Nếu khoản giữa làm dừng bước ghi, khoản trước đã ghi và đơn có thể vẫn còn; khoản sau có thể chưa được xử lý. Khi lấy lại hóa đơn thường đã khớp mã, luồng không tự bổ sung khoản thiếu. Đừng tạo lại đơn hoặc ghi thêm tiền trước khi đối chiếu danh sách thực tế. Nếu dùng Quỹ, kiểm tra phiếu thu. Khoản trực tiếp không tự liên kết với từng kỳ thanh toán.

Đồng bộ ngay lấy từng trang 100 hóa đơn theo ngày mua. Trang đủ mới thử trang sau; trang rỗng có thể là hết dữ liệu hoặc đọc thất bại và kết thúc lượt. Đã xếp hóa đơn trước đó không đồng nghĩa đã lập chứng từ. Chưa xác nhận cơ chế chờ tăng dần cho lỗi giới hạn lượt gọi, lưu điểm tiếp tục chính xác, xử lý đồng thời đúng một lần hoặc đảm bảo thứ tự. Lượt mới không mặc định tiếp tục tại trang đã dừng. So từng mã theo gian hàng, chi nhánh và ngày mua, rồi chọn khoảng thiếu hẹp nhất nếu cần lấy lại.

## Ảnh hưởng sau khi đã xác minh đúng trạng thái

| Nhóm | Hệ quả được xác nhận hoặc giới hạn |
|---|---|
| Khách và sản phẩm | Có thể được tạo hoặc dùng lại trong lúc ghép hóa đơn. Không coi dữ liệu bên Getfly là bản sao toàn bộ danh mục nguồn. |
| Kho | Nhận hóa đơn không tự tạo phiếu xuất và hủy không tự nhập trả. Phiếu nhập trả phải qua bước cuối mới cập nhật tồn và lượng đã trả. |
| Quỹ và công nợ | Khoản trực tiếp không tự sinh phiếu thu. Duyệt đơn khách liên kết có thể tăng phải thu; ghi thanh toán hợp lệ có thể giảm phải thu. Hủy đơn có thể điều chỉnh công nợ theo tổng đơn, không có nghĩa tiền được hoàn. |
| Thống kê và KPI doanh số | Hồ sơ khách có bước tính lại thống kê khi hủy. Chỉ tiêu doanh thu KPI v3 xét đơn hợp lệ theo kỳ, phạm vi giao và trạng thái như Đã duyệt, Đang giao hoặc Đã hoàn thành theo mặc định; tùy chỉ tiêu có thể đổi bộ lọc. Không tự cộng chỉ vì đã nhận hóa đơn. |
| Tự động hóa và AutoFly | Tạo đơn mới có thể phát sinh sự kiện tạo đơn bán vào quy trình đang bật và đủ điều kiện. Phải có bước Autofly phù hợp trong quy trình mới mong đợi nó chạy. Hóa đơn trùng bị bỏ qua không phải lần tạo mới. |
| Chính sách giá và điểm thưởng | Dòng có thể bị tính theo chính sách Getfly phù hợp. Hủy đơn chỉ thu hồi điểm đã thưởng ở trường hợp đáp ứng điều kiện; không thay cho hoàn tiền. |
| Báo cáo và thông báo khác | Chưa xác nhận đầy đủ từng báo cáo, từng thông báo và mọi cấu hình tùy chỉnh. Tra nhật ký nghiệp vụ và chỉ tiêu thực tế, không suy theo nhãn tích hợp. |
