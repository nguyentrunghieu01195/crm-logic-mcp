# Từ Báo giá đến Hợp đồng, đơn hàng và kỳ đặt cọc

Trong **Bán hàng → Báo giá**, mở báo giá cần chuyển và đối chiếu trạng thái, hạn dùng, hàng, phí và lịch kỳ. Từ nút **Tạo hợp đồng** trên báo giá, Getfly mở màn **Hợp đồng bán**, chưa lưu cho tới khi người dùng hoàn tất form. Hợp đồng mua dùng luồng riêng. Khi hợp đồng có duyệt theo bước, đúng người đến lượt phải duyệt và chỉ bước cuối mới chuyển hợp đồng sang **Đã duyệt**. Khoản **Đặt cọc** có thể đặt tên ở **Kỳ thanh toán**; dòng lịch không chứng minh tiền đã được thu.

## Chuyển báo giá sang hợp đồng hoặc đơn

- Trong chi tiết báo giá, nút **Tạo đơn** và **Tạo hợp đồng** có phạm vi kiểm tra riêng. Đừng xem việc mở được form là bằng chứng đã có chứng từ hoặc điều kiện cuối đã qua. Kiểm tra quyền tương ứng, hạn và điều khoản thương mại theo luồng đang dùng.
- **Tạo hợp đồng** từ báo giá mở **Hợp đồng bán**. Rà lại hai bên, người liên hệ, chiết khấu, VAT, vận chuyển, lắp đặt và các kỳ trước khi lưu. Báo giá không tự thay theo chỉnh sửa trên form hợp đồng. Các kỳ nguồn mang sang tên, mô tả, tỷ lệ, tiền dự kiến và ngày nếu có, nhưng trở thành dòng lịch của hợp đồng mới.
- Với hợp đồng, nút **Tạo đơn bán** hoặc **Tạo đơn mua** mở form đúng loại; sau khi lưu, đối soát mã đơn ở phần đơn hàng liên quan. Không bấm tạo thêm chỉ vì đã đóng cửa sổ form mà chưa kiểm tra đơn có được ghi nhận.
- **Hợp đồng gốc** và **Hợp đồng liên quan** là hai thông tin khác nhau. Với bản gia hạn hoặc phụ lục, kiểm tra loại và gốc được chọn; gán liên quan không thay cho quan hệ gốc. Không dùng chính chứng từ đang sửa làm gốc của nó.

## Duyệt, hiệu lực và chốt nghiệp vụ

1. Xem **Sử dụng quy trình duyệt** của hợp đồng và cấu hình chung. Nếu dùng quy trình thì cần có bước đã cấu hình; nếu không dùng quy trình, duyệt trực tiếp xét quyền của đúng loại hợp đồng.
2. Trong chi tiết, kiểm tra bước đang đến lượt và người được phân công. Một quyền duyệt chung không tự thay danh sách người duyệt của bước. Nếu để màn mở lâu, tải lại trước khi thao tác; người khác có thể vừa hoàn tất bước cũ.
3. Điền dữ liệu hoặc tệp bắt buộc của bước hiện tại. Có hồ sơ đính kèm chung không tự thay cho tệp hoặc nội dung được yêu cầu tại bước.
4. Duyệt bước một không đồng nghĩa cả hợp đồng đã duyệt. Hợp đồng chỉ chuyển **Đã duyệt** khi lượt duyệt cuối hoàn tất thành công. Kiểm tra riêng trạng thái hợp đồng và danh sách đơn; tự tạo đơn còn phụ thuộc thiết lập. Nếu hợp đồng đã hủy hoặc quy trình đã có bước bị từ chối, không mặc định bước sau vẫn tiếp tục.
5. **Ngày hiệu lực**, **Ngày hết hiệu lực** và **trạng thái duyệt** là các thông tin khác nhau. Đi đến ngày hiệu lực không thay cho thao tác duyệt. Duyệt trước ngày hiệu lực cũng không sửa ngày đã nhập. Để chốt xử lý, kiểm tra cả trạng thái, mốc ngày và chứng từ đầu ra; không suy đã thực hiện chỉ từ một nhãn.

## Sao chép và kiểm tra bản mới

Sao chép cần quyền **tạo** đúng loại hợp đồng. Bản sao không giữ mã cũ, tệp đính kèm cũ hoặc lịch sử duyệt. Form có thể giữ ngày hiệu lực/hết hiệu lực, điều khoản, kỳ thanh toán và cấu hình tự động từ bản nguồn; sửa những phần không còn đúng trước khi lưu. Tệp ở phần thông báo tự động cũng cần kiểm tra và bổ sung lại khi được phép. Bản sao đi theo quy trình tạo và duyệt mới.

## Ghi lịch đặt cọc và đối soát tiền

- Trong **Cấu hình CRM → Hợp đồng → Kỳ thanh toán**, xem phần **Thiết lập kỳ thanh toán**. Tùy chọn **Bắt buộc sử dụng Kỳ thanh toán trong Hợp đồng** áp dụng cho cả mua và bán, không tự điền kỳ mặc định.
- Trong hợp đồng, ở phần **Kỳ thanh toán**, thêm dòng và đặt **Tiêu đề** ví dụ “Đặt cọc”. Điền **Tỷ lệ**, ngày dự kiến và mô tả thích hợp. Một dòng rỗng không thay kỳ hợp lệ. Ô tiền kỳ tự tính từ **Tổng thanh toán × tỷ lệ ÷ 100** và không sửa trực tiếp; kiểm tra số tiền hiển thị sau khi làm tròn.
- Trên đơn bán, Kỳ thanh toán cũng theo dõi khoản cọc và các đợt thu. Đến hạn, tạo hợp đồng, duyệt hợp đồng hoặc chuyển dữ liệu từ báo giá đều không chứng minh đã thu cọc. Đối chiếu trạng thái kỳ, số đã thu và chứng từ tiền theo quy trình của đơn/quỹ; khi dùng Quỹ, việc ghi nhận tiền cần đối chiếu phiếu thu tương ứng.
- Nếu đối chiếu thấy thiếu tiền, ghi lại mã báo giá, hợp đồng, đơn, tên kỳ, ngày dự kiến và trạng thái thực tế. Tách câu hỏi “đang chờ duyệt ở bước nào?” khỏi câu hỏi “đã thu tiền vào chứng từ nào?”.

Tài liệu mô tả thao tác trong ứng dụng đã rà, không xác nhận giao dịch, khả năng phát sinh đơn trong mọi cấu hình hoặc giá trị pháp lý của một văn bản. Chưa kiểm thử với hệ thống đang vận hành.
