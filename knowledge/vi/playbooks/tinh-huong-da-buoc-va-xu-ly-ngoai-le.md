# Tình huống đa bước và xử lý ngoại lệ

## Kiểm tra lượt đang ở bước Chờ
1. Xác định chính xác lượt phát sinh từ sự kiện nào, ví dụ tạo đơn, hủy đơn hay đổi mối quan hệ. Hai lượt cho cùng một hồ sơ không nhất thiết cùng điều kiện.
2. Kiểm tra quy trình còn bật, điểm bắt đầu ban đầu còn có trên sơ đồ và đối tượng còn hiệu lực. Khi đến hạn, Getfly kiểm tra lại điều kiện của lượt. Nếu điều kiện bắt đầu yêu cầu quan hệ Đang tư vấn mà khách đã sang quan hệ khác, lượt cũ không đi tiếp. Nếu điểm bắt đầu không lọc theo quan hệ thì không được mặc định đổi quan hệ là dừng.
3. Với lượt từ lúc tạo đơn, đơn đang ở trạng thái Đã hủy không đủ điều kiện. Lượt từ sự kiện Hủy đơn lại yêu cầu đơn còn hiệu lực và vẫn Đã hủy. Khôi phục hoặc xóa bản ghi trước khi tới hạn có thể khiến lượt hủy không đi tiếp. Việc này không thu hồi hành động đã chạy.
4. Tắt quy trình làm các lượt đã hẹn mất hiệu lực. Bật lại không khôi phục lượt chờ cũ. Nếu hai quy trình đều bật và cùng đủ điều kiện, chúng được xét riêng và có thể gửi trùng. Kiểm tra sơ đồ và nhật ký trước khi gửi lại.

## Sửa sơ đồ và dự đoán giờ hẹn
- Đổi từ chờ ba ngày thành một ngày không tự rút ngắn một lượt đã hẹn ở chính bước đó. Nếu giữ bước Chờ và chỉ đổi đường nối ra, lượt tới hạn sẽ theo đường nối hiện tại sau khi qua các điều kiện. Xóa rồi tạo lại ô Chờ hoặc điểm khởi đầu không chuyển các lượt đã hẹn sang ô mới.
- Chờ theo phút, theo giờ và theo ngày là các cách hẹn riêng. Với Chờ 0 ngày, đúng 08:00, mốc là 08:00 cùng ngày, không tự chuyển sang hôm sau nếu đã quá giờ. Chọn 1 ngày và đúng 08:00 nếu cần giờ đó ở ngày kế tiếp. Khi chọn ngày 5 của tháng sau trong tháng 12, ngày hẹn là 5/1 của năm kế tiếp.
- Hai bước Chờ nối tiếp không được hẹn đồng thời. Thời điểm của lượt thứ hai tính khi lượt thứ nhất thực sự đi tới bước thứ hai. Giờ hẹn không phải cam kết rằng email hay việc khác hoàn tất đúng phút đó.

## Tháo gỡ đơn đã xuất, thu tiền và hạch toán
1. Xác định khách muốn trả một phần hay chấm dứt cả đơn. Xem từng dòng đã xuất, đã trả, và chứng từ kho đang chờ hoặc đã hoàn thành. Nếu hàng thực tế đã được nhận lại, làm đúng phiếu nhập trả theo nghiệp vụ; phiếu mới lập còn chờ chưa chứng minh hàng đã được ghi nhận trả.
2. Đối chiếu từng lần thu và phần thực sự cần hoàn, bao gồm khoản đã ghi nhận và khoản đang chờ. Khi cần hoàn, xử lý trong lúc đơn còn hiệu lực. Nếu bật Quỹ, dùng phiếu chi phù hợp và kiểm tra cả kết quả duyệt hoặc xác nhận chi. Không thay hoàn tiền bằng nhập trả hàng, cũng không chi lần hai chỉ vì đơn vẫn còn hiện tiền đã thu.
3. Cùng kế toán kiểm tra bút toán trực tiếp của chứng từ, bút toán khác của đơn, công nợ và ngày hạch toán có thuộc kỳ đã khóa không. Đối chiếu với chứng từ thật, không sửa lùi ngày và không xóa chứng từ hợp lệ để vượt điều kiện.
4. Sau khi rà hàng, tiền và hạch toán, chỉ hủy nếu trạng thái và quyền thực tế cho phép. Nếu đơn vẫn Đang giao hoặc Hoàn thành thì luồng hủy trực tiếp bị chặn. Nếu có điểm, xem nhật ký để phân biệt khoản đã cấp, đã dùng và đã điều chỉnh; số điểm dự kiến trên đơn không phải nhật ký điểm của khách.

## Khi sửa ngày quỹ, sửa đơn hoặc chuyển giao
- Phiếu thu, chi thông thường chỉ sửa được khi còn Chờ duyệt. Số dư sau chốt xét ngày chứng từ đã hoàn thành so với mốc của quỹ, không lấy ngày bấm hoàn thành. Ví dụ quỹ chốt 10/6, phiếu thu đang chờ được sửa đúng sang 12/6 thì giá trị mới được xét sau khi phiếu thực sự hoàn thành. Phiếu chuyển dùng mốc của từng quỹ; hai bên có thể không cùng được tính vào phần sau chốt.
- Đơn đang Chờ duyệt trong quy trình duyệt không tự được duyệt hay được cập nhật công nợ chỉ bằng lần lưu sửa thông thường. Kiểm tra duyệt đơn, phiếu thanh toán, công nợ và bảng chia doanh số ở các mục riêng. Chỉ đổi phí không đồng nghĩa thay danh sách chia doanh số hay lịch sử điểm.
- Đổi người phụ trách khách hàng không tự đổi phụ trách các đơn cũ qua thao tác đổi theo lô. Nếu bật Chuyển cơ hội, cơ hội vẫn phải còn hiệu lực, chiến dịch chưa khóa và người nhận có liên quan đến chiến dịch. Khi xóa một công việc ở giữa cây, con trực tiếp còn hiệu lực đi lên cấp cha của việc bị xóa; các việc cấp cháu giữ cha trực tiếp của chúng. Rà lại tiến độ cấp trên sau khi thao tác thành công.

## Một đơn cùng có giá, quà, điểm, chiết khấu và VAT
- Xét giá theo điều kiện chính sách trên dữ liệu đầu vào của đơn. Sau giá và giảm giá của dòng, tính thành tiền dòng; điểm lấy căn cứ dòng, quà kiểm tra điều kiện riêng theo mặt hàng, lượng và khách. Chiết khấu, VAT và phí toàn đơn đi vào tổng cuối theo cấu hình, không thay thành tiền dòng dùng để tính điểm. Cẩn thận khi chính sách giá đặt ngưỡng giá trị đơn: cấu hình phí trước hay sau VAT có thể đổi giá trị dùng thử ngưỡng.
- Ví dụ: hai món, giá ưu đãi 100.000 đồng mỗi món và giảm 10% trên dòng. Thành tiền dòng là 180.000 đồng, giả sử không có VAT dòng. Nếu tỷ lệ là 100.000 đồng một điểm, không thưởng thêm từ phần giảm, và chương trình còn đủ điều kiện, dòng này có 2 điểm dự kiến sau làm tròn. Quà đủ lượng được xét riêng. Nếu chiết khấu toàn đơn 20.000 đồng rồi mới tính VAT 10%, tổng là 176.000 đồng. Nếu tính VAT trước chiết khấu cố định, tổng là 178.000 đồng; điểm dự kiến của dòng vẫn là 2. Đừng coi điểm dự kiến là điểm đã cộng vào hồ sơ khách.
