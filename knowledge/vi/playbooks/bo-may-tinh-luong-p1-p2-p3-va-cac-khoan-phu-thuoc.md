# Bộ máy tính lương: P1, P2, P3, công, bảo hiểm, thuế và tổng thanh toán

Phạm vi: logic xử lý trên phiên bản Getfly đã đối chiếu. Số và tỷ lệ trong các ví dụ là giả định để tính thử, không phải mức luật định, tư vấn thuế, bảo hiểm hay quy định của doanh nghiệp.

## Thứ tự và nguồn số

1. Khi lập dòng mới, nạp nhân sự, kỳ, hợp đồng; khi cập nhật dòng cũ, khôi phục số đã lưu. Nhánh lập mới yêu cầu nạp lại công, nhánh cập nhật không mặc định làm mới cùng cách.
2. Bộ tính lại chuẩn bị mức lương hợp đồng, quỹ nội bộ, chấm công, KPI, phụ cấp, giảm trừ, thưởng, tạm ứng, bảo hiểm, phạt. Sau đó mở rộng nhóm chỉ tiêu phụ thuộc, xác định thuế, thu nhập sau thuế và số thanh toán. Không suy trình tự xử lý theo vị trí cột.
3. Hợp đồng hợp lệ giao tháng: hiệu lực không sau cuối kỳ, hết hạn không trước đầu kỳ. Hợp đồng sau hiệu lực giữa kỳ kết thúc phần tính của hợp đồng trước vào ngày trước đó; không thay ngày hết hạn đã ký. Bảng ngạch lương cần còn hiệu lực phủ toàn tháng.
4. Lương theo công dùng (P1 + P2) × tỷ lệ hưởng của từng hợp đồng. P3 là nguồn riêng, không nhân thêm tỷ lệ hưởng đó. Công chuẩn hợp đồng phải dương; mẫu số là công chuẩn toàn tháng. Lương cơ bản và P3 nguồn lấy từ hợp đồng sau cùng theo ngày hiệu lực, không bình quân. Chưa xác minh ưu tiên khi ngày hiệu lực trùng.
5. KPI v2/v3 chọn theo cấu hình phiên bản, không cộng hai phiên bản. Đọc bản chốt đúng kỳ người dùng; không tìm thấy nguồn có thể giữ điểm đã lưu, riêng v3 có bảng nhưng không tìm thấy bản chốt người dùng sẽ gán 0. P3 tháng = P3 nguồn × tỷ lệ KPI × tỷ lệ tháng; khoản ghi nhận sáu tháng dùng tỷ lệ sáu tháng tương ứng. Cấu hình tỷ lệ P3 phải đúng phòng ban, hiệu lực phủ từ đầu đến cuối tháng lương. Nếu thiếu bản phù hợp, cả tỷ lệ P3 tháng và sáu tháng bằng 0. Khoản ghi nhận không phải xác nhận đã trả tiền.

## Các khoản theo công và điều kiện

| Chỉ tiêu | Cách đối chiếu |
|---|---|
| Ăn trưa | Mức × công thường hợp lệ sau trừ phép năm và công tác / công chuẩn toàn tháng, chặn tỷ lệ từng hợp đồng từ 0 đến 1. |
| Xăng xe | Dùng công sau trừ phép năm và công tác, giới hạn số nhân tối đa 100, không phải 1; không chặn dưới tại nhánh đã rà. |
| Chuyên cần | Công chính thức + thử việc chia công chuẩn, không trừ riêng phép năm và công tác tại bước này. |
| Phụ cấp khác | Cố định lấy mức cấu hình, theo công cộng theo từng hợp đồng, nhập tay giữ giá trị đúng khoản còn áp dụng. |
| Giữ trẻ | Mức × số người thân đủ điều kiện nhận phụ cấp đến cuối tháng, không dùng cờ người phụ thuộc thay thế. |
| Tổng phụ cấp | Cộng các khoản mặc định và các khoản khác, làm tròn 2 chữ số, không cộng lặp khoản mặc định. |
| Giờ làm thêm | Chọn theo ngày kết quả đã duyệt, không theo ngày duyệt; khi phiếu tách qua ngày, tính phần giao từng ngày. Tiền dựa trên công OT × lương ngày × hệ số đã thiết lập. 40 giờ đầu trong phép tính phần mềm không tính vào phần OT chịu thuế; phân bổ theo thời gian với tiền từng dòng, không bình quân cả tháng. |

## Bảo hiểm và thuế

- Có hợp đồng chính thức giao kỳ là điều kiện xét bảo hiểm. Lương cơ bản của hợp đồng sau cùng là căn cứ; tổng tỷ lệ từng bên nhân lương cơ bản, chia 100. Hai bên tra cấu hình phủ tháng độc lập; không có cấu hình phù hợp thì bên đó bằng 0. Phép làm tròn báo cáo có thể khác phép tính dòng lương. Khi chỉnh mức lương đóng trên báo cáo bảo hiểm mẫu mới, bên có tỷ lệ 0 giữ số tiền nhập trước đó, bên có tỷ lệ khác 0 tính lại theo mức lương đóng và làm tròn tới đồng; riêng nhóm Báo giảm không có khoản tiền đóng trong bước này. Đừng đánh đồng sửa số trên báo cáo với lấy số gợi ý hoặc tính bảo hiểm trên bảng lương.
- Tổng thưởng trước thuế trong luồng tính lại có riêng bước tính tổng thưởng tích lũy, gồm lương bán hàng, hoàn trả, thưởng hoa hồng, P3 thực tế tháng, khen thưởng và khoản tích lũy được chọn áp dụng vào kỳ. Tách số thưởng tổng hợp này khỏi khoản hoàn ứng. Thu nhập trước thuế = lương theo công + tổng phụ cấp + thưởng trước thuế − khoản giảm trước thuế − hoàn ứng được đưa vào kỳ.
- Thu nhập tính thuế tạm tính = lớn hơn giữa 0 và (thu nhập trước thuế − tổng giảm trừ − phần ăn trưa miễn thuế + tiền OT chịu thuế). Tổng giảm trừ được làm tròn hai chữ số trước khi sử dụng. Mức miễn ăn trưa = 0 khác không cấu hình hiệu lực; kỳ chốt giữ mức đã lưu.
- Phương pháp lũy tiến chọn bậc khớp, áp tỷ lệ và số trừ của bậc, chặn thấp nhất 0. Nhánh vãng lai áp tỷ lệ chung nếu đạt ngưỡng kể cả có chọn tỷ lệ riêng; dưới ngưỡng xử lý theo lựa chọn. Thuế khi nghỉ việc còn phụ thuộc ngày nghỉ và lựa chọn của hồ sơ, không mặc định đổi sang vãng lai. Lũy tiến xóa các chỉ tiêu vãng lai đang áp dụng. Không dùng kết quả phần mềm làm kết luận nghĩa vụ thuế.

## Ba số cuối phải phân biệt

Thu nhập sau thuế = max(thu nhập trước thuế − PIT − bảo hiểm người lao động − quỹ nội bộ + thưởng sau thuế + toàn bộ tiền OT, 0).

Tổng thu nhập trên mẫu xuất = thu nhập sau thuế + P3 tích lũy được trả cuối kỳ + khoản hoàn tiền giữ lại hợp đồng đã ghi nhận riêng. Không cộng lại thưởng/hoàn trả đã có trong thu nhập trước thuế hoặc trừ lại quỹ nội bộ.

Tổng thanh toán = thu nhập sau thuế − tổng tiền phạt. Phép tính cuối không có bước chặn về 0 trong nhánh này. Số âm không tự xác nhận phải thu tiền từ nhân viên.

Ví dụ giả định (đồng): trước thuế 12.000.000; PIT 300.000; bảo hiểm người lao động 800.000; quỹ nội bộ 100.000; thưởng sau thuế 200.000; OT 500.000. Sau thuế = 11.500.000. Nếu P3 tích lũy trả 600.000 và khoản hoàn giữ lại 100.000, tổng thu nhập xuất = 12.200.000. Phạt 150.000 thì tổng thanh toán = 11.350.000. Đây là ba số khác nhau, không phải xác nhận phát sinh giao dịch tiền.

## Tính lại, chốt và tác động liên nghiệp vụ

- Tính lại thủ công đưa dòng về trạng thái chờ, bỏ mốc xác nhận/chốt cũ. Chọn nhóm phụ cấp thường kéo theo tổng phụ cấp, thu nhập tính thuế, thuế, thu nhập sau thuế; tổng thanh toán cập nhật cuối.
- Chốt công tự động tính lại dòng chưa Hoàn thành đúng kỳ/phòng hiện tại của nhân viên, giữ công chuẩn/chính thức/thử việc đã sửa theo hợp đồng, cập nhật chỉ tiêu công/OT khác. Khác thao tác chủ động làm mới công.
- Thay đổi nghỉ việc tính lại các kỳ còn hiệu lực từ tháng cần tính trở đi, bỏ dòng Hoàn thành, giữ công đã lưu và tiền phạt nhập tay; lỗi một kỳ không xác nhận các kỳ còn lại bị lỗi.
- Duyệt khen thưởng vào lương tìm dòng theo người và kỳ, tính các chỉ tiêu thưởng/thuế phụ thuộc, giữ trạng thái. Không suy nhãn Hoàn thành chứng minh số tiền bất biến trong mọi luồng nghiệp vụ.
- Hoàn tạm ứng được chuyển trạng thái ở một số thao tác tạo/cập nhật bảng nếu đúng người/kỳ và đã duyệt. Không suy từ trạng thái rằng quỹ đã chi thật. Xóa bảng lương chưa chứng minh tự đảo chứng từ tiền.
- Khi đối soát, kiểm tra đúng người, kỳ, hợp đồng, cấu hình hiệu lực, nguồn KPI/OT, mốc phê duyệt, và dữ liệu đã lưu của dòng; không nhập lại hoặc xóa bảng chỉ để thử.

## Đối chiếu căn cứ phiếu tạm ứng, quỹ nội bộ và xuất bảng lương

- Phiếu tạm ứng theo tỷ lệ dùng tháng của **Ngày tạm ứng**, không dùng tháng hoàn ứng. Tìm hợp đồng bao phủ trọn tháng đó, từ đầu đến cuối; bảng ngạch cũng phải phủ tháng và khớp bậc hợp đồng. Lương chính thức được gợi ý = P1 + P2, không cộng P3 hay lấy thực lĩnh. Nếu không tìm được hợp đồng/bậc phù hợp thì số căn cứ gợi ý bằng 0. Rà ngày tạm ứng và hồ sơ trước khi thay đổi tỷ lệ.
- Dòng lương lấy tiền đã thu bán hàng theo ngày thanh toán, người phụ trách đơn và kỳ, không mặc nhiên lấy người ghi khoản thu, ngày lập đơn hoặc suy thành lương bán hàng.
- Khoản phạt cố định lưu theo mức hiện tại nhân số lần khi thêm/sửa; tổng phạt dùng giá trị đã lưu. Nếu tổng chưa đổi, đối soát trước khi nhập lại; chưa xác minh mọi bước xử lý tiền luôn thành công/hoàn tác cùng nhau.
- Quỹ nội bộ đưa vào phép tính thu nhập sau thuế không xác nhận đã phát sinh phiếu quỹ. Tệp Excel lương từ luồng đã rà sử dụng số đã lưu, không tự tính mới khi xuất; kiểm tra nội dung và phạm vi được phép trước khi chia sẻ, không mặc định ẩn trên màn hình luôn bỏ khỏi tệp.

## Công từ đơn và công hưởng lương không phải số giờ log
- Kết quả đơn đã duyệt xét theo ngày, người và ca. Có đơn nghỉ hưởng công mà thiếu chấm vào/ra vẫn có thể ghi nhận công theo kết quả. Nghỉ không lương không cộng công nghỉ, nhưng phần giờ đã chấm phù hợp còn có thể góp công. Đơn đi muộn/về sớm không cộng số công như đơn nghỉ.
- Khi có công OT ngày lễ khác 0, nhánh phân loại đang xét ghi OT lễ và không cộng một công nghỉ lễ hưởng lương riêng cho ngày đó; khi không có OT lễ và có hợp đồng phủ ngày, công nghỉ lễ được cộng 1. Phân biệt chỉ tiêu thống kê công hưởng lương với tiền lương theo công; kiểm tra ngày, hợp đồng, ca.
- Tổng giờ log dùng chênh lệch giờ ra/vào, làm tròn từng log, thiếu giờ ra cho 0. Không lấy tổng giờ thô thay cho công đã xét nghỉ giữa ca/gate chấm công.

## Phạm vi quyền, in/xuất và đối soát khi thao tác gián đoạn
- Màn quản lý đã rà chỉ hiển thị menu tải toàn bộ/theo phòng khi có khả năng sửa đúng bảng; quyền xem không mặc nhiên làm hiện nút. Luồng in/xuất còn yêu cầu quyền truy cập, bảng hiệu lực và thuộc phạm vi người thao tác. Chọn phòng/người thuộc đúng bảng và kỳ; kiểm tra quyền đọc dữ liệu nhạy cảm riêng. Không dùng tệp xuất mở rộng phạm vi.
- In bảng lương thông thường A4 ngang một bản, tách mẫu in bán hàng. Tải lại kỳ cũ dựng lại PDF từ số đã lưu đúng kỳ, kèm thông tin công ty/hồ sơ đang được ghi nhận; không cam kết là bản chụp nguyên vẹn lịch sử. Với mẫu Excel có phương pháp PIT và tỷ lệ/ngưỡng vãng lai, dùng giá trị đã áp dụng lưu trên dòng; lũy tiến không hiển thị ngưỡng vãng lai.
- Nếu tạo/cập nhật/xóa báo lỗi giữa chừng, kiểm tra bảng và từng dòng đúng kỳ, phòng, liên quan hoàn ứng trước khi thực hiện lại. Chưa xác minh mọi lỗi của các bước luôn hoàn tác cùng nhau. Kiểm tra trùng phòng/kỳ trong luồng thường không chứng minh chống mọi lượt yêu cầu đồng thời.
- Gửi hàng loạt xử lý theo từng dòng; trạng thái Đã gửi, tệp trao đổi và thông báo không phải một tín hiệu duy nhất. Kiểm tra trước khi gửi lại từng người, không thử gửi toàn bộ khi một lượt không rõ kết quả. Nhân viên đã Hoàn thành không xác nhận lại để mở lương. Danh sách người có quyền chốt trong lịch sử không phải danh sách đã thao tác. Chưa xác minh đồng thời hoặc bảo đảm lịch sử/thông báo đúng một lần.

## P3 quý khởi tạo và chi tiết chỉ tiêu công
- Ở bước khởi tạo dòng mới đã rà, P3 quý tháng = P3 hợp đồng × KPI tháng / 100 × tỷ lệ quý / 100. Tỷ lệ áp dụng đúng phòng ban và phủ tháng, thiếu cấu hình tỷ lệ khởi tạo 0. P3 quý lũy kế cộng dòng lương hợp lệ của cùng nhân viên từ đầu quý đến hết tháng trước và khoản quý của tháng hiện tại. Đây là số ghi nhận, không phải thực chi.
- Khi tính lại dòng hiện có, nhánh đã rà cập nhật P3 tháng/sáu tháng; không mặc định tự làm mới trực tiếp P3 quý hoặc lũy kế quý như khởi tạo. Đối chiếu cấu hình và giá trị đã lưu.
- Dòng Công ngày nghỉ lễ là công nghỉ lễ hưởng lương, không phải OT lễ, ở ô web đã rà chỉ đọc. Sáu ô OT ngày thường/nghỉ tuần/lễ theo thử việc/chính thức cũng chỉ đọc tại chi tiết. Giữ nguyên công thường không ngăn cập nhật lại số OT. Chênh lệch nhóm OT tổng và theo hợp đồng cần đối chiếu ngày và phân loại nguồn, chưa chứng minh sai tiền OT.
- Cập nhật ghi chú đi qua luồng lưu sửa thông thường, có thể đưa dòng từng gửi sang Cần gửi lại. Không mặc định số tiền giữ nguyên; kiểm tra mới trước khi gửi. Mô tả khoản phạt trên ô web đã rà có giới hạn 255 ký tự theo cách đếm giao diện, bỏ khoảng trắng ở đầu/cuối, chưa xác minh giới hạn máy chủ. Mức ăn trưa trong bậc lương là thông tin nguồn, khác tiền phụ cấp tính theo công và giới hạn miễn thuế.
