# Tiền lương, thuế, bảo hiểm và phúc lợi

Cẩm nang giải thích cách phần mềm xử lý bảng lương và các hồ sơ liên quan. Các tỷ lệ và số tiền minh họa không phải hướng dẫn áp dụng pháp luật hoặc kiểm tra tính hợp lệ của cách trả lương.

## Đối chiếu lương theo công và phụ cấp

**Một tháng có cả ngày thử việc và ngày chính thức thì tiền công tính ra sao?** Hệ thống tính riêng phần ngày công theo mức thử việc và chính thức tương ứng rồi chia tổng quy đổi cho số công chuẩn của tháng. Ví dụ chỉ có 10 công thử việc mức 8 triệu và 10 công chính thức mức 12 triệu, công chuẩn 20, thì tiền công là 10 triệu đồng.

**Ngày nghỉ lễ hưởng lương có tham gia tính lương theo ngày công không?** Có. Số ngày nghỉ lễ hưởng lương đã ghi nhận cho mỗi giai đoạn được nhân với mức lương tương ứng của giai đoạn thử việc hoặc chính thức, rồi đưa vào phần quy đổi theo công chuẩn. Ví dụ 1 công lễ chính thức, lương 12 triệu, công chuẩn 24, đóng góp 500.000 đồng.

**Đổi hợp đồng trong tháng, cột mức lương tổng hợp lấy theo hợp đồng cuối hay cả hai?** Phần tổng hợp mức lương dùng mức chính thức của từng hợp đồng, nhân phần công chuẩn của hợp đồng rồi chia công chuẩn toàn tháng và cộng lại. Ví dụ 8 công chuẩn mức 10 triệu và 12 công chuẩn mức 15 triệu trên 20 công chuẩn cho ra 13 triệu đồng. Cột này không phải số tiền thực lĩnh.

**Tổng phụ cấp tháng gồm những khoản nào và làm tròn ở đâu?** Phần mềm cộng phụ cấp ăn trưa, giữ trẻ, chuyên cần, xăng xe và các phụ cấp khác, rồi làm tròn tổng đến hai chữ số thập phân. Ví dụ lần lượt 500.000, 200.000, 100.000, 150.000 và 50.000 đồng thì tổng là 1.000.000 đồng.

**Người thân đã được chọn hưởng giữ trẻ, sao tháng này vẫn không được cộng?** Với giữ trẻ, phải có ngày hết hạn và ngày đó còn hiệu lực đến cuối tháng lương. Nếu hết hạn giữa tháng hoặc để trống, người đó không được đếm vào phép tính này, dù đã đánh dấu hưởng. Kiểm tra thêm phụ cấp giữ trẻ đã áp dụng cho dòng lương.

**Người được nhận phụ cấp giữ trẻ có tự động được tính giảm trừ người phụ thuộc không?** Không. Giữ trẻ xét đánh dấu hưởng và ngày hết hạn; giảm trừ đếm người được đánh dấu là người phụ thuộc và hồ sơ người thân còn hiệu lực. Cần kiểm tra riêng cả hai mục.

**Số tiền bán hàng đã thanh toán đưa vào dòng lương lấy theo kỳ nào và của ai?** Phần thống kê dùng các khoản thanh toán có ngày trả nằm trong tháng lương, gắn với đơn hàng do nhân viên đó phụ trách. Không lấy ngày tạo đơn để thay ngày thanh toán. Ví dụ đơn tháng 4, khách trả ngày 2 tháng 5, khoản đó vào thống kê tháng 5.

**Có số đã thu bán hàng thì phần mềm có tự điền lương bán hàng theo tỷ lệ hoa hồng không?** Không trong nhánh tính hiện tại: phần mềm ghi số thanh toán đã thu theo người phụ trách vào số liệu riêng. Phần tính tỷ lệ hoa hồng trong nhánh này không tự điền kết quả vào cột lương bán hàng. Vì vậy có số đã thu chưa chứng minh có tiền lương bán hàng tương ứng.

## Từ thu nhập đến thực lĩnh

**Bảng bảo hiểm cần phủ hết tháng lương hay chỉ còn hiệu lực cuối tháng?** Phép tính phần doanh nghiệp và phần người lao động tìm cấu hình còn hiệu lực từ đầu đến cuối tháng lương. Cấu hình bắt đầu ngày 15 không phủ từ ngày 1, nên không đủ điều kiện cho tháng đó. Nếu không tìm thấy bản phù hợp, các tỷ lệ trong phép tính này giữ 0.

**Phần bảo hiểm người lao động đóng được nhân với mức lương nào?** Phần mềm nhân lương cơ bản với tổng các tỷ lệ người lao động được áp dụng rồi chia 100. Ví dụ giả định lương cơ bản 10 triệu đồng và tổng tỷ lệ 10% thì phần tính ra là 1 triệu. Tỷ lệ ví dụ không phải mức bắt buộc theo luật.

**Quỹ nội bộ theo số tiền cố định khác gì theo tỷ lệ?** Nếu quỹ nội bộ chọn theo tiền, lấy thẳng số tiền đã thiết lập. Nếu theo tỷ lệ, nhân tỷ lệ với lương cơ bản rồi chia 100. Ví dụ mức 2% trên lương cơ bản 10 triệu đồng cho 200.000 đồng; chọn mức tiền 150.000 đồng thì lấy 150.000 đồng.

**Vì sao thu nhập trước thuế trên bảng lương không bằng thu nhập tính thuế?** Thu nhập trước thuế trong phép tính này cộng lương theo công, phụ cấp và thưởng trước thuế, rồi trừ khoản giảm trước thuế và tạm ứng. Thu nhập tính thuế tiếp tục trừ tổng giảm trừ và phần phụ cấp ăn trưa miễn thuế, cộng phần tiền làm thêm chịu thuế, và không thấp hơn 0.

**Tiền làm thêm vượt qua mốc miễn thuế giữa một lượt được chia thế nào?** Trong phiên bản hiện tại, phần mềm cộng dồn theo thứ tự thời gian và miễn 40 giờ đầu tháng. Ví dụ đã có 38 giờ, lượt 4 giờ trị giá 400.000 đồng chỉ đưa 2 trên 4 giờ, tức 200.000 đồng, vào phần thu nhập chịu thuế. Đây là phép tính trong phần mềm, không phải mức luật định.

**Toàn bộ tiền làm thêm có bị bỏ khỏi thực lĩnh vì chỉ một phần chịu thuế không?** Không. Dòng thực lĩnh cộng toàn bộ tiền làm thêm của kỳ. Chỉ phần chịu thuế theo phép tính làm thêm mới đưa vào thu nhập tính thuế; hai khoản không phải cùng một số.

**Bảng lương trừ những khoản nào khi ra số thực lĩnh sau thuế?** Lấy thu nhập trước thuế, trừ thuế thu nhập cá nhân, bảo hiểm người lao động đóng và quỹ nội bộ; cộng thưởng sau thuế và toàn bộ tiền làm thêm. Kết quả thấp hơn 0 được đưa về 0. Công thức này không trừ phần doanh nghiệp đóng.

**Nhân viên từ thử việc lên chính thức trong cùng tháng dùng phương pháp thuế nào?** Nếu phép tính kỳ lương ghi nhận có hợp đồng chính thức, chọn cách lũy tiến cho dòng lương, kể cả chuyển từ thử việc trong tháng. Ngoại lệ là có lựa chọn thuế khi nghỉ việc áp dụng cho kỳ đó, khi ấy dùng cách khấu trừ vãng lai theo phần mềm.

**Lấy thiết lập khấu trừ vãng lai theo ngày nào khi nhân viên chưa nghỉ việc?** Khi không có lựa chọn thuế nghỉ việc áp dụng, bảng lương lấy cấu hình hiệu lực tại ngày đầu kỳ lương. Nếu có lựa chọn thuế nghỉ việc áp dụng, mốc dùng là ngày nghỉ việc đã ghi nhận, không phải mặc nhiên ngày đầu tháng.

**Nếu thu nhập vãng lai đúng bằng ngưỡng khấu trừ đã cài thì áp tỷ lệ nào?** Nếu thu nhập chịu thuế bằng hoặc trên ngưỡng, phép tính ưu tiên tỷ lệ chung trong thiết lập, không dùng tỷ lệ riêng. Ví dụ giả định ngưỡng 5 triệu đồng và tỷ lệ chung 10%, thu nhập đúng 5 triệu thì số khấu trừ là 500.000 đồng.

**Thu nhập vãng lai dưới ngưỡng có cho áp tỷ lệ riêng không?** Với khoản dưới ngưỡng, lựa chọn khấu trừ theo yêu cầu dùng tỷ lệ chung; lựa chọn tỷ lệ riêng lấy tỷ lệ đã nhập. Theo quy định hoặc cam kết trả 0 trong nhánh dưới ngưỡng. Đây là cách xử lý lựa chọn của phần mềm.

**Tính thuế vãng lai thì bảo hiểm nhân viên có còn trừ vào thực lĩnh không?** Nhánh vãng lai không trừ gia cảnh và bảo hiểm bắt buộc của người lao động khi tính thu nhập tính thuế. Tuy vậy, số bảo hiểm người lao động đóng vẫn được trừ ở bước tính thực lĩnh.

**Khi nhiều bậc thuế cấu hình cùng khớp thu nhập, phần mềm chọn bậc nào?** Phép tính chọn bản ghi tạo mới nhất trong các khoảng đang khớp rồi áp công thức rút gọn: thu nhập tính thuế nhân tỷ lệ, trừ số giảm trừ của bậc; không xuống dưới 0. Ví dụ giả định 10 triệu đồng, tỷ lệ 10%, số giảm trừ 200.000 đồng thì ra 800.000 đồng.

## Xử lý hoàn tạm ứng

**Báo “Không được chọn tháng trong quá khứ” khi sửa tháng hoàn ứng là vì sao?** Khi chỉnh tháng hoàn ứng, phần mềm so tháng chọn với tháng hiện tại và chặn nếu cũ hơn. Chọn tháng hiện tại hoặc tháng sau, đồng thời không trùng tháng đã có ở dòng khác của cùng phiếu.

**Báo “Tháng hoàn ứng đã tồn tại trong danh sách” nhưng đó là dòng khác, vì sao?** Phép kiểm tra so với các dòng còn hiệu lực khác của cùng phiếu. Nếu một dòng khác đã dùng tháng đó, hệ thống báo trùng. Dòng đang sửa không tự tính là trùng với nó.

**Dòng hoàn tạm ứng chưa có người duyệt có chuyển thành hoàn thành được không?** Không theo thao tác hoàn thành dòng hoàn ứng này. Hệ thống kiểm tra có người duyệt trước khi đổi trạng thái sang hoàn thành. Rà trạng thái cùng người đã duyệt ở đúng dòng, không chỉ nhìn thông tin người tạo của toàn phiếu.

## Khen thưởng, phúc lợi và sự cố

**Phiếu khen thưởng loại nào được cộng vào bảng lương?** Hệ thống lấy phiếu cũ đã ban hành và chọn tích lũy vào kỳ lương; hoặc phiếu mới đã duyệt, hình thức tiền mặt và chọn ghi nhận vào bảng lương. Phải đúng tháng, năm và người nhận trên dòng còn hiệu lực. Thưởng chi riêng không dùng nhánh này.

**Phiếu khen thưởng chi theo ngày và phiếu ghi nhận vào kỳ lương khác nhau thế nào?** Nếu ghi nhận vào lương, dữ liệu giữ tháng và năm kỳ lương, không giữ ngày chi riêng. Nếu chi theo ngày, phần mềm bỏ kỳ lương. Với thưởng không phải tiền mặt, phần mềm không giữ lựa chọn cách trả tiền vào lương.

**Phiếu khen thưởng bị từ chối rồi sửa lại thì duyệt tiếp hay duyệt lại?** Khi lưu sửa phiếu đã từ chối, phiếu trở lại chờ duyệt từ bước đầu; thông tin người và thời điểm từ chối trên trạng thái hiện tại được xóa. Điều này không đồng nghĩa xóa lịch sử hoạt động đã ghi trước đó.

**Vì sao tôi thuộc quy trình khen thưởng nhưng chưa được duyệt phiếu?** Phiếu phải còn hiệu lực và đang chờ duyệt. Hệ thống tìm bước hiện có thể xử lý cho chính người thao tác; chọn một bước không thuộc lượt của mình cũng bị từ chối. Người có tên ở bước sau không mặc nhiên duyệt ở bước hiện tại.

**Duyệt một bước giữa quy trình khen thưởng có chuyển cả phiếu sang đã duyệt không?** Duyệt bước chưa phải bước cuối không tự chuyển cả phiếu sang đã duyệt. Chỉ lần xác nhận cuối đưa phiếu sang đã duyệt sau khi ngày chi hoặc kỳ lương được kiểm tra hợp lệ.

**Đến lượt duyệt cuối mà kỳ lương khen thưởng đã qua, xử lý thế nào?** Bước duyệt cuối kiểm tra lại thời điểm chi. Nếu trả qua lương, chọn kỳ hiện tại hoặc về sau; nếu trả theo ngày, chọn hôm nay hoặc ngày sau. Người duyệt cuối có thể cung cấp lại thời điểm hợp lệ trong lần xác nhận.

**Quy trình khen thưởng có bước nhưng báo không có người duyệt hợp lệ, vì sao?** Khi lưu phiếu, mỗi bước phải xác định được ít nhất một người duyệt hợp lệ. Ví dụ bước theo phòng ban nhưng phòng ban không có người phù hợp, hoặc bước theo quản lý nhưng người tạo chưa có quản lý, thì phiếu không lưu theo quy trình đó. Chọn lại quy trình hoặc cập nhật người duyệt.

**Ai có thể sửa hoặc xóa bản ghi phúc lợi đã tạo?** Sửa và xóa là hai quyền riêng. Ngoài quyền tương ứng, bản ghi phải còn hiệu lực. Có quyền sửa không đồng nghĩa có quyền xóa, và bản ghi không còn hiệu lực bị luồng sửa từ chối.

**Ai có thể sửa, xóa hoặc khôi phục một sự cố nhân sự?** Nhánh kiểm tra quyền của ba thao tác này yêu cầu quyền thiết lập CRM. Sau đó hệ thống còn kiểm tra trạng thái bản ghi: sửa hoặc xóa trên bản còn hiệu lực; khôi phục cho bản đã bị xóa.

**Sự cố nhân sự đang hiện hoạt thì dùng lại nút khôi phục được không?** Khôi phục chỉ dùng khi bản ghi đã bị xóa. Nếu bản ghi đang còn hiệu lực, hệ thống coi nó đã có sẵn và từ chối thao tác khôi phục.
