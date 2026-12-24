# KPI và KPI phiên bản mới

Khi đối soát KPI phiên bản mới, khóa phạm vi đối chiếu theo phiếu, kỳ, nhân viên và loại kết quả trước. Tiếp theo kiểm tra đúng chỉ tiêu, nguồn dữ liệu, tỷ lệ hoàn thành và trọng số, rồi mới so với số đã chốt.

## Cấu hình phiếu, nhóm chỉ tiêu và mục tiêu

**Phiếu KPI v3 lặp hằng tháng và phiếu chọn tháng khác nhau khi giao mục tiêu ra sao?** Kiểu lặp hằng tháng dùng cùng mức mục tiêu đã giao cho mỗi cấp chức danh. Kiểu chọn tháng tìm mục tiêu riêng của đúng tháng trong cấu hình. Ví dụ có thể đặt 40 đơn cho tháng 6 và 55 đơn cho tháng 7 ở kiểu chọn tháng.

**Báo trùng thời gian đang áp dụng khi bật phiếu KPI v3, đối chiếu gì?** Kiểm tra phiếu khác còn hiệu lực, đang áp dụng, cùng chức danh, cùng năm và trùng ít nhất một tháng. Khi phiếu mới lặp hằng tháng, việc kiểm tra xét đủ 12 tháng của năm; khi chọn tháng, chỉ xét các tháng đã chọn.

**Tạo mới phiếu KPI v3 kiểu chọn tháng có nhập tháng đã qua được không?** Với phiếu mới kiểu chọn tháng, không chọn năm trước hoặc tháng trước trong năm hiện tại. Ví dụ đang tháng 8 thì phiếu mới kiểu này không dùng tháng 7 của cùng năm; tháng 8 không bị chặn bởi riêng điều kiện đó.

**Đã lưu phiếu KPI v3 rồi có đổi danh sách tháng hoặc năm không?** Luồng chỉnh sửa không cho đổi năm hoặc tập hợp tháng đã thiết lập. Nếu cần cấu hình cho kỳ khác, dùng phiếu phù hợp riêng thay vì cố đổi kỳ của phiếu cũ.

**Chức danh không chia cấp, vì sao thêm hai cấu hình cấp bậc KPI lại lỗi?** Với chức danh không có cấp bậc, cấu hình cần một dòng chức danh không gắn cấp. Hệ thống không nhận nhiều dòng cấp hoặc một dòng được gắn cấp dương cho loại chức danh này.

**Chức danh có ba cấp nhưng phiếu KPI chỉ nhập hai cấp, hệ thống có chấp nhận không?** Danh sách cấp trên phiếu phải khớp với các cấp của chức danh. Ví dụ chức danh có 3 cấp thì cấu hình cho đủ 3 cấp hợp lệ; thiếu, thừa hoặc dùng cấp thuộc chức danh khác không được coi là khớp.

**Nhân viên đúng phòng ban nhưng báo không thuộc chức danh trên phiếu KPI, vì sao?** Phiếu đối chiếu chức danh của nhân viên, không chỉ phòng ban. Nếu chức danh có cấp, cấp của nhân viên được chọn còn phải khớp một cấp thuộc chức danh đó. Kiểm tra chức danh và cấp đang dùng trên hồ sơ nhân viên.

**Phiếu đặt tháng 8 và 9, sao chỉ nhập mục tiêu tháng 8 ở một cấp thì không lưu?** Ở kiểu chọn tháng, danh sách tháng trong chi tiết từng chỉ tiêu của cấp chức danh phải khớp với danh sách tháng của phiếu. Nếu phiếu có tháng 8 và 9, dòng chi tiết đó phải cấu hình cho cả hai tháng.

**Tôi được sửa phiếu KPI nhưng không được áp dụng hoặc tính lại, vì sao?** Quyền sửa phiếu và quyền duyệt KPI là hai quyền khác nhau. Nhánh kiểm tra thao tác áp dụng và tính lại dùng quyền duyệt KPI; có quyền sửa không đủ để hiện hoặc thực hiện các thao tác đó.

**Mẫu KPI chứa những thông tin gì, có thay cho phiếu giao KPI không?** Mẫu lưu tên và nội dung các chỉ tiêu, gồm chiều đánh giá, trọng số, loại chỉ tiêu, điều kiện và công thức khi phù hợp. Mẫu là cấu hình dùng lại, không tự thay cho việc chọn chức danh, kỳ và mục tiêu trên phiếu giao KPI.

**Chỉ tiêu KPI tự thiết lập phải nhập công thức còn loại nhập tay thì sao?** Mẫu chấp nhận chỉ tiêu chuẩn, nhập tay hoặc tự thiết lập. Với loại tự thiết lập, phải có công thức tính; các biến nếu khai báo cần nhận diện và loại nguồn tính. Loại nhập tay nhận số đã nhập thay vì chạy công thức nguồn dữ liệu.

## Số thực hiện, tỷ lệ, trọng số và xếp hạng

**Công thức KPI tự thiết lập dùng thực hiện của từng biến hay lấy chỉ tiêu giao của biến?** Hệ thống tính số thực hiện của từng biến từ nguồn và điều kiện tương ứng, thay các giá trị đó vào công thức rồi tính. Ví dụ hai biến thực hiện 30 và 60, công thức chia rồi nhân 100 cho giá trị 50, trước bước so với mục tiêu của chỉ tiêu.

**Số KPI tự thiết lập bằng 0 có chắc không có dữ liệu nguồn không?** Không. Khi phép tính công thức tự thiết lập gặp lỗi, luồng thực thi đưa kết quả về 0. Kiểm tra các giá trị biến và điều kiện của chúng, rồi rà công thức; ví dụ mẫu số bằng 0 có thể làm phép chia không thực hiện được.

**Chưa có dữ liệu tạm của kỳ, tôi có nhập kết quả KPI thủ công ngay được không?** Luồng cập nhật tìm trước dữ liệu tạm của đúng nhân viên, phiếu và kỳ; chỉ tiêu cần sửa cũng phải có trong dòng đó. Nếu chưa tồn tại, kiểm tra nhân viên trên phiếu và tạo dữ liệu tính của kỳ trước khi nhập.

**Có được nhập âm hoặc sửa tay chỉ tiêu KPI lấy tự động không?** Thao tác nhập tay yêu cầu số không âm và chỉ cập nhật chỉ tiêu thuộc loại nhập tay trên dữ liệu tạm. Chỉ tiêu lấy tự động cần chỉnh dữ liệu hoặc cấu hình tương ứng, không dùng thao tác này để gõ đè.

**Tính lại từ cấu hình có luôn xóa số KPI nhập tay đã có không?** Khi dựng dữ liệu tạm từ cấu hình, hệ thống tra số cũ theo đúng kỳ, nhân viên và chỉ tiêu trên cùng phiếu. Nếu còn khớp, số cũ được dùng lại cho chỉ tiêu nhập tay; dòng không có số cũ bắt đầu ở 0.

**Mục tiêu bằng 0 thì tỷ lệ KPI v3 có luôn là 0 không?** Nếu hệ số kỳ bằng 0, trả 0 trước khi xét sàn/trần. Nếu hệ số kỳ dương và mục tiêu bằng 0, không chia cho 0: tỷ lệ cơ sở là 0, riêng chiều giảm có thực hiện bằng 0 thì lấy mức trên. Nếu bật giới hạn, áp dụng sàn/trần sau bước này; ví dụ mục tiêu 0, thực hiện 5, sàn 20%, trần 100% thì tỷ lệ là 20% trước trọng số. Không dùng ví dụ này thay cho cấu hình thực tế.

**Chỉ tiêu tăng vượt mục tiêu có bị chặn luôn ở 100% không?** Với chỉ tiêu tăng thông thường và không bật giới hạn, tỷ lệ có thể vượt 100%. Ví dụ tính cả kỳ, thực hiện 120 với mục tiêu 100 cho 120%. Khi bật giới hạn, dùng sàn và trần đã cấu hình.

**KPI đi muộn và vắng mặt có tính ngược với chỉ tiêu tăng thông thường không?** Hai loại này có nhánh riêng: trong kỳ đầy đủ, số phát sinh không vượt mục tiêu thì lấy mức trên, vượt thì dùng mục tiêu chia số phát sinh. Ví dụ mục tiêu 2 và thực hiện 4 cho 50% trước khi chặn theo giới hạn đã bật.

**Xếp hạng tạm KPI v3 đồng mức có bỏ qua hạng kế tiếp không?** Trong luồng xếp hạng kết quả tạm, các mức bằng nhau nhận cùng hạng; mức khác kế tiếp chỉ tăng một bậc. Ví dụ ba tổng tỷ lệ 110, 110 và 95 sẽ có hạng 1, 1 và 2.

**Xếp hạng tổng kết quả tạm lấy tổng tỷ lệ hoàn thành hay tổng điểm theo trọng số?** Trong luồng xếp hạng tạm hiện tại, hệ thống sắp theo tổng tỷ lệ hoàn thành chưa nhân trọng số. Cột tổng điểm có trọng số được tính riêng; hai cột có thể cho cách so sánh khác nhau.

**Điểm KPI trung bình của phiếu tạm tính trên những người nào?** Lấy tổng điểm có trọng số của các nhân viên có trong kết quả tính chia cho số nhân viên trong kết quả; không loại một người chỉ vì điểm 0. Ví dụ hai người có 90 và 0 thì trung bình là 45.

## Đối chiếu nguồn số liệu tự động

**Chỉ tiêu số đơn hàng KPI v3 mặc định lấy đơn bán hay đơn mua?** Nhánh số đơn hàng mặc định đọc đơn bán. Khi chọn điều kiện loại đơn mua, hệ thống chuyển sang nguồn đơn mua. Đặt điều kiện đồng thời cả hai loại trong nhánh này không tự cộng hai nguồn; kết quả nhánh đó là 0.

**Chỉ tiêu số đơn hàng KPI v3 có đếm mặc định đơn chờ duyệt không?** Nếu không thiết lập điều kiện trạng thái riêng, phép đếm mặc định xét đơn chờ duyệt, đã duyệt, đang giao hàng và đã hoàn thành, trên các đơn còn hiệu lực. Vì vậy số đơn mặc định không đồng nghĩa số đơn đã duyệt.

**KPI số đơn xét ngày đơn hay người phụ trách, và có thay được bộ lọc mặc định không?** Khi chưa khai báo điều kiện riêng, phép đếm dùng ngày đơn trong kỳ và người phụ trách hoặc phòng ban của người phụ trách theo đối tượng tính. Có điều kiện ngày hoặc đối tượng phụ trách tương ứng thì dùng phần thiết lập đó thay vì mặc định.

**KPI doanh thu đơn và KPI doanh số đơn lấy cùng số liệu không?** Không. Nhánh doanh thu cộng tổng tiền thực tế của đơn; nhánh doanh số cộng số liệu doanh số gốc của đơn. Hai chỉ tiêu dùng trường nghiệp vụ khác nhau, nên không đổi tên một chỉ tiêu để coi như đã chuyển phép tính.

**KPI số công việc và KPI số công việc hoàn thành lấy cùng mốc ngày không?** Chỉ tiêu số công việc lọc theo thời điểm tiếp nhận, còn chỉ tiêu số hoàn thành lọc ngày hoàn thành và yêu cầu trạng thái đã hoàn thành. Cả hai nhánh này kiểm tra công việc và dự án còn hiệu lực. Một việc nhận tháng 6 và hoàn thành tháng 7 có thể vào hai chỉ tiêu ở hai kỳ khác nhau.

**Tỷ lệ hoàn thành trên việc được giao tính theo số nào nếu tôi không có việc?** Chỉ tiêu này lấy số việc đã hoàn thành trong tập công việc được xét chia số việc được giao trong tập đó rồi nhân 100. Ví dụ hoàn thành 6 trên 8 là 75%; nếu không có việc ở mẫu số thì kết quả 0.

**Điểm sao trung bình công việc lấy từ việc đã hoàn thành hay tất cả việc?** Chỉ tiêu lấy điểm sao của việc đã hoàn thành thuộc điều kiện kỳ và đối tượng, rồi cộng và chia số giá trị đã lấy. Ví dụ 5 và 3 sao cho trung bình 4 sao; không có dữ liệu thì trả 0.

**Khách hàng do tôi tạo nhưng người khác phụ trách sẽ tính vào KPI khách mới của ai?** Hai chỉ tiêu đều xét hồ sơ tạo trong kỳ, còn hiệu lực. “Số khách hàng tạo mới” mặc định dựa trên người tạo hoặc phòng người tạo; “Số khách hàng tạo mới + phụ trách” mặc định dựa trên người phụ trách hoặc phòng người phụ trách. Nếu A tạo, B phụ trách, hai chỉ tiêu có thể thuộc hai người khác nhau. Đối chiếu điều kiện riêng của chỉ tiêu: v3 không tự thêm đối tượng mặc định nếu đã khai rõ điều kiện người/phòng tương ứng; bản KPI cũ cũng có ngoại lệ khi lọc phòng tương ứng. Không suy quyền xem hồ sơ từ công thức KPI.

**KPI khách hàng có đơn lần đầu xét ngày tạo hồ sơ hay ngày đơn bán đầu tiên?** Chỉ tiêu khách có đơn lần đầu dùng ngày của đơn bán đầu tiên đã được thống kê, không dùng ngày tạo hồ sơ. Nó còn xét hồ sơ hợp lệ và phạm vi người quản lý hoặc điều kiện đã cấu hình.

**Cùng khách hàng nhận tin nhắn và có cuộc gọi đi thì KPI chăm sóc tính một hay hai?** Chỉ tiêu số khách chăm sóc hợp nhất các nhóm tương tác rồi loại khách trùng: thư đã đọc, tin nhắn gửi thành công, công việc chưa hủy, bình luận và cuộc gọi đi đã nghe nằm trong các nhóm xét. Một khách có cả tin nhắn và cuộc gọi phù hợp vẫn là một khách.

**Tỷ lệ chăm sóc 7 trên 12 khách quản lý hiển thị mấy phần trăm?** Nhánh tỷ lệ lấy số khách có tương tác duy nhất chia tổng khách hợp lệ do đối tượng quản lý, nhân 100 và làm tròn đến phần trăm nguyên. Ví dụ 7 trên 12 hiển thị 58%; không có khách quản lý thì kết quả 0.

**Tại sao bấm số thực hiện KPI v3 mà không xem được danh sách chứng từ gốc?** Chỉ một số loại chỉ tiêu hỗ trợ mở dữ liệu nguồn. Luồng còn cần kết quả đúng nhân viên, đúng phiếu, đúng kỳ, đúng loại kết quả và có chi tiết của chỉ tiêu. Không có danh sách nguồn không tự chứng minh số thực hiện không tồn tại.

## Tính lại, chốt một người hoặc toàn phiếu

**Kỳ KPI tương lai hoặc phiếu chưa áp dụng có được tính lại không?** Không tính lại kỳ tương lai. Với tháng hiện tại, phải dùng phiếu đã áp dụng và còn đủ điều kiện tính trực tiếp. Phiếu đã xóa hoặc không cấu hình tháng đã chọn cũng không tính lại được.

**Tính lại KPI tháng cũ mặc định dựa trên bản nào?** Mặc định kỳ quá khứ tính từ dữ liệu tạm đã lưu của kỳ đó; chế độ tính theo cấu hình mới dựng lại từ cấu hình của phiếu. Nếu cách chọn không có dữ liệu nhân viên để tính cho kỳ cũ, thao tác bị chặn.

**Chốt KPI cho một nhân viên có làm thay đổi thống kê chung đã chốt không?** Luồng chốt một người sao lưu kết quả tạm của người đó sang kết quả đã chốt cho đúng phiếu và kỳ, tạo nhật ký rồi tính lại thống kê đã chốt chung của kỳ. Nó không chốt thay cho mọi nhân viên khác.

**Chốt KPI cả phiếu có lưu riêng kết quả và nhật ký không?** Luồng chốt cả phiếu tạo nhật ký chốt rồi sao lưu dữ liệu tạm của kỳ sang các kết quả đã chốt, gồm kết quả nhân viên, nhật ký liên quan và thống kê. Kiểm tra dữ liệu tạm của đúng tháng trước khi chốt.
