# KiotViet bán lẻ: đối soát thành công từng phần và công thức đơn bán

Phạm vi: luồng tiếp nhận hóa đơn và Đồng bộ ngay theo khoảng ngày trong bản đã rà. Kết luận chủ yếu từ đối chiếu nghiệp vụ trong mã nguồn; các ví dụ tiền và điều kiện lọc đã được kiểm tra tính toán cục bộ với dữ liệu giả lập. Chưa kiểm thử chạy toàn ứng dụng hoặc dữ liệu thật. Không áp dụng bảng này cho KiotViet Salon.

## Đồ thị hệ quả thuận và ngược

| Nghiệp vụ nguồn → đích | Điều kiện, dữ liệu chuyển sang | Kết quả và đối soát ngược |
|---|---|---|
| Hóa đơn thường → kiểm tra cho tạo | Bộ lọc của gian hàng lúc xử lý, không phải lúc bấm Đồng bộ ngay | Không qua bộ lọc thì chưa lập đơn; nếu đã đổi cấu hình lúc còn hóa đơn chờ, đối chiếu thời điểm đổi và mã hóa đơn thực tế. Hóa đơn hủy đi nhánh riêng. |
| Dòng hàng → danh mục sản phẩm | Mã hàng có sẵn thì dùng lại, thiếu thì tạo mới nếu đủ điều kiện | Sản phẩm tạo trước đơn và lưu riêng: có sản phẩm không có nghĩa có đơn. Khi một dòng sau lỗi, sản phẩm trước có thể còn, không xóa đại trà. |
| Khách nguồn → danh mục nhóm và hồ sơ khách | Tra thông tin khách, nhóm, dữ liệu hóa đơn khi thiếu trường | Nhóm có thể tạo trước khách; nhóm đã có được giữ. Khách có thể được tạo hoặc bổ sung trước đơn. Nếu lỗi lập đơn, rà riêng khách và nhóm. |
| Hồ sơ khách → liên kết đơn | Có hồ sơ xác định mới lấy thông tin khách và liên hệ vào đơn | Nếu bước ghép khách trả về không có hồ sơ, vẫn có thể tiếp tục chuẩn bị đơn. Cần xem khách liên kết trước khi kết luận công nợ của từng khách. |
| Người bán → người phụ trách | Ghép số di động từ danh sách nhân viên nguồn; lượt đọc đã rà tối đa 100 nhân viên | Không thấy nhân viên trên Getfly chưa chắc do số điện thoại sai. Nếu nguồn không trả nhân viên tương ứng ở lượt đọc, việc ghép có thể không thành công. |
| Dòng hàng → chính sách giá và điểm | Lượng, giá, khách, người phụ trách, chính sách phù hợp | Giá và chiết khấu đầu vào được dùng nếu chính sách cho phép thay đổi; chính sách không cho thay đổi có thể đổi giá và giảm. Điểm tính theo chính sách Getfly, không sao điểm nguồn. Điểm tính trên đơn khác điểm đã phát vào hồ sơ. |
| Đơn → thống kê khách, duyệt, công nợ | Tạo đơn, khách liên kết, quy trình duyệt, điều kiện nghiệp vụ | Kiểm trạng thái thực tế và các phát sinh phải thu. Thấy đơn chưa bảo đảm đã duyệt hay đã thu. |
| Phương thức thanh toán → khoản thu trực tiếp | Nhận diện phương thức có tên; tìm hoặc tạo phương thức Getfly nếu thiếu, rồi kiểm tra khoản tiền | Phương thức mới có thể còn dù khoản thu lỗi. Khoản dương hợp lệ được ghi riêng. |
| Khoản thu → số đã trả, công nợ | Đơn còn hiệu lực, không hủy; khoản có ngày giao dịch, số tiền đủ điều kiện | Nếu khoản lỗi ở giữa, đơn và các khoản trước có thể còn. Tải lại hóa đơn cũ không tự bù nếu đơn đã tồn tại. Không coi tên phương thức hoặc số đã tiếp nhận là tiền thực thu. |
| Đơn → kho, báo cáo, KPI, AutoFly | Điều kiện của từng nghiệp vụ đích, trạng thái, phạm vi, thời gian | Không tự suy đoán mọi báo cáo/KPI đã cộng hoặc mọi AutoFly đã chạy. Mở chứng từ kho, chỉ tiêu và lịch sử thực thi tương ứng. |

## Ma trận thành công từng phần

| Quan sát | Có thể đã lưu | Có thể chưa lưu | Cách xử lý |
|---|---|---|---|
| Hóa đơn có nhiều sản phẩm; sản phẩm sau bị lỗi | Một số sản phẩm mới ở trước | Các sản phẩm sau, khách, đơn, khoản tiền | So mã sản phẩm và hóa đơn; sửa dữ liệu nguồn hoặc điều kiện nghiệp vụ rồi lấy lại phạm vi cần. |
| Khách đã xuất hiện, không có đơn | Hồ sơ khách, có thể có nhóm mới | Đơn, tiền, các hệ quả sau đơn | Tìm lại chứng từ theo mã trước khi yêu cầu đồng bộ lại. Không xóa hồ sơ hoặc nhóm đã sử dụng. |
| Có đơn, thiếu giao dịch | Đơn, có thể đã có các khoản trước và phương thức mới | Khoản lỗi và khoản sau | Mở chi tiết thanh toán, đối chiếu từng mã giao dịch, ngày và số tiền; kiểm tra Quỹ riêng. Không tạo lại toàn bộ hoặc tự ghi bù chưa đối soát. |
| Có phương thức thanh toán mới, không thấy giao dịch | Phương thức có tên đã được tạo | Khoản tiền tương ứng | Đối chiếu ngày, số tiền, trạng thái đơn. |
| Tổng đơn thấp hơn tiền nguồn đã ghi | Có thể có giao dịch trả vượt | Không mặc định có khoản hoàn | Kiểm tổng tiền sau tính lại và tổng thanh toán đã ghi; thực hiện quy trình xử lý tiền thừa có thẩm quyền sau khi đối soát, không mặc định hoàn tự động. |

Không có cơ sở để bảo đảm cả quá trình từ khách, danh mục, đơn đến thanh toán và các tác vụ sau đó được ghi nguyên khối hoặc tự hoàn tác cùng nhau. Đã xác minh thứ tự từng bước lưu; chưa tái hiện lỗi cơ sở dữ liệu hoặc tác vụ nền trong môi trường tích hợp cô lập.

## Công thức tính và quy tắc làm tròn

Khi không có chính sách giá làm thay đổi dữ liệu đầu vào:
1. Làm tròn số lượng, đơn giá và tỷ lệ theo cấu hình tương ứng của Getfly. Tiền hàng dòng = lượng đã làm tròn × giá đã làm tròn, tiếp tục làm tròn theo cấu hình tiền.
2. Với giảm theo tỷ lệ dương, tiền giảm dòng = tiền hàng × tỷ lệ / 100; nếu không có tỷ lệ dương thì dùng tiền giảm dòng đã đưa vào; không trừ hai lần. Làm tròn tiền giảm.
3. Nếu thực sự có tỷ lệ VAT dương ở Getfly, VAT dòng = (tiền hàng − giảm dòng) × VAT / 100, rồi làm tròn. Thành tiền dòng = tiền hàng − giảm + VAT, rồi làm tròn. Luồng bán lẻ không đưa riêng VAT dòng nguồn vào bước ghép.
4. Tổng giá trị hàng trước giảm trên đơn dùng tổng lượng × giá sau xác định giá của từng dòng. Tổng thành tiền các dòng làm cơ sở tổng hợp phần giảm, VAT và phí cấp đơn.
5. Phí vận chuyển theo tỷ lệ tính từ tổng thành tiền dòng. Nếu phí trước VAT thì được đưa vào cơ sở tính giảm/VAT; nếu sau VAT thì chỉ cộng ở tổng. Nếu giảm trước VAT: tính giảm rồi tính VAT trên số sau giảm; giảm sau VAT: tính VAT trước và tỷ lệ giảm trên số có VAT. Cả bước giảm, VAT, phí và tiền tổng có làm tròn theo cấu hình.
6. Giá trị cuối đơn bán còn được làm tròn đến số nguyên sau bước tổng hợp, không mặc định giữ mọi chữ số thập phân của dòng.
7. Đã trả là các khoản thực tế ghi hợp lệ; còn phải thu của đơn phải đối chiếu với giá trị cuối và tiền đã ghi, không lấy số dư nguồn thay cho dữ liệu thực tế.

| Ví dụ giả lập | Tính toán | Kết quả |
|---|---|---|
| 3 món × 100.000, giảm tiền 10.000/món | Dòng 300.000 − 30.000 | 270.000 trước VAT/phí |
| 3 món × 100.000, giảm tỷ lệ 10%, VAT 8% | Giảm 30.000, VAT 21.600 trên 270.000 | 291.600; không trừ thêm tiền giảm khi tỷ lệ làm cơ sở |
| Lượng 1,235, giá 12,349, tỷ lệ giảm 10,123%, thuế 5,555%, giả định cấu hình 2 chữ số mỗi loại | Lượng 1,24 × 12,35 → tiền hàng 15,31; giảm 1,55; VAT 0,77 | 14,53 thành tiền dòng |
| Hai dòng 10,49, không giảm/thuế/phí | Tổng trung gian 20,98; toàn đơn làm tròn nguyên | 21 |
| Tổng dòng 1.000; giảm 10%, VAT 10%, phí 5% sau VAT | Giảm trước VAT: giảm 100, VAT 90, phí 50; giảm sau VAT: VAT 100, giảm 110, phí 50 | Cùng tổng 1.040 nhưng khác tiền VAT và giảm |
| Tổng dòng 1.000; giảm 10% trước VAT, VAT 10%, phí 5% trước VAT | Giảm 105, VAT 94,5, phí 50 | Tổng trung gian 1.039,5; toàn đơn 1.040 |
| Đơn tính lại 950.000; một khoản 1.000.000 đã ghi thành công | Đã trả trừ giá trị đơn | Chênh trả vượt 50.000, không tự coi đã hoàn |

Các ví dụ VAT và phí trên chỉ minh họa phép tính đơn bán chung; không chứng minh KiotViet gửi VAT và phí tương ứng vào Getfly.

## Bộ lọc trạng thái vận đơn

| Lựa chọn trên gian hàng | Không có trường hoặc null | Chuỗi rỗng | Số hoặc chữ số 0 | Số/chữ số 1 | Trạng thái khác ngoài lựa chọn |
|---|---|---|---|---|---|
| Không cấu hình hoặc xóa hết | Qua bước lọc | Qua | Qua | Qua | Qua |
| Chỉ Không có trạng thái | Qua bước lọc | Qua | Qua | Qua | Qua — khác ý nghĩa giao diện |
| Chỉ trạng thái 1 | Không qua | Không qua | Không qua | Qua | Không qua |
| Không có trạng thái + trạng thái 1 | Qua | Không qua trong kiểm tra kiểm tra cục bộ | Qua | Qua | Không qua |
| Trạng thái 1 + 3 | Không qua | Không qua | Không qua | Qua | Trạng thái 3 qua, ngoài danh sách bị loại |

Kết quả trên là kiểm tra điều kiện lọc cục bộ, không phải kiểm thử lưu và tiếp nhận hóa đơn thật. Hóa đơn hủy được xét ở nhánh riêng trước bước lọc này. Không chỉnh dữ liệu nguồn để ép qua bộ lọc; đối chiếu cài đặt và chứng từ với người có quyền.

## Phân biệt luồng giao diện với nhánh lấy riêng một ngày

Giao diện hiện có Đồng bộ ngay theo khoảng ngày mua và chọn gian hàng. Mỗi hóa đơn được tiếp nhận để xử lý sau. Trong bản backend đã rà còn một nhánh lấy riêng ngày tạo, yêu cầu một lượt tối đa 100 bản ghi, lập đơn theo bộ ghép khác, không đưa danh sách thanh toán vào bước ghi tiền và không có nhánh hủy/lọc tương ứng trong cùng bộ ghép. Một lượt trả về bình thường có thể được tính thành công kể cả có đơn cũ hoặc lỗi giảm dòng được trả về mà không phát sinh lỗi ngắt lượt. Chưa xác nhận có màn hình người dùng cho nhánh riêng này trong phiên bản hiện tại. Không dùng nó làm hướng dẫn thao tác thay thế cho Đồng bộ ngay, không áp suy rộng những khác biệt riêng của nhánh đó vào luồng đang hiện trên giao diện.

## Giới hạn còn mở

Chưa có bằng chứng hoàn chỉnh về xử lý đồng thời, bảo đảm không trùng trong mọi đường xử lý, thử lại từng mã lỗi, phục hồi tự động sau gián đoạn kéo dài, hoàn tác sau những lỗi nghiệp vụ liên hệ, số lần thử lại của toàn bộ tiến trình xử lý, hoặc hành vi của toàn bộ sự kiện đến sai thứ tự. Không kết luận xử lý đúng một lần chỉ từ việc đã kiểm tra đơn tồn tại. Khi đối soát, dùng phạm vi ngày mua, gian hàng, mã hóa đơn và các khoản đã ghi; không gửi lại cả lô chỉ để khắc phục một giao dịch tiền thiếu.

## Đối soát kết nối, dữ liệu đã chờ và xử lý lại

Kết nối và công tắc nhận thông báo là hai bước khác nhau. Kiểm tra đúng gian hàng và bộ lọc được lưu; ngắt rồi kết nối lại không mặc nhiên xóa bộ lọc. Lỗi lấy danh sách đăng ký không chứng minh đã ngắt kết nối. Tắt công tắc không có căn cứ bảo đảm các yêu cầu đã nhận bị hủy.

Lịch xử lý ba phút chọn tối đa 100 yêu cầu chưa xử lý, không phải 100 đơn thành công. Yêu cầu có kết quả bình thường dù không tạo đơn có thể được ghi nhận đã qua lượt xử lý, vì vậy đổi bộ lọc không tự đưa các yêu cầu đó trở lại hàng chờ. Nếu bị gián đoạn, đối chiếu từng mã và khoản tiền trước khi chạy lại. Chống trùng tuần tự không chứng minh hai lượt đồng thời xử lý đúng một lần.
