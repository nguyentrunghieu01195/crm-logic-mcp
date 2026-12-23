# Hướng dẫn tích hợp Google Sheets với Getfly CRM

Vào **Cài đặt → Tích hợp → Tích hợp phần mềm khác** rồi chọn đúng phiên bản. **Google Sheets v2** dùng tài khoản dịch vụ được chia sẻ **quyền Người xem**: tải danh sách file, chọn file và các tab, ánh xạ cột từng tab, bật **Kích hoạt**, bấm **Cập nhật**, rồi thử **Đồng bộ ngay**. Kiểm tra hồ sơ trong **Khách hàng**, vì thông báo xếp dòng vào hàng chờ chưa phải số khách đã tạo. **Google Sheets** (bản không có chữ v2) dùng **Google Apps Script** do màn hình cung cấp, nhận dòng mới và có thể thử tạo cơ hội khi đã chọn chiến dịch. Cả hai luồng nhập từ bảng tính vào CRM, không phải đồng bộ hai chiều.

## Chọn phiên bản và chuẩn bị quyền

- **Google Sheets v2:** phù hợp khi muốn đọc nhiều tab của một file theo lịch, có nút chạy tay và mốc đọc theo tab. V2 nhập khách hàng, không trực tiếp lập cơ hội, đơn hàng, sản phẩm hay tồn kho.
- **Google Sheets:** dùng trình gửi Apps Script trên bảng tính, nhận dòng mới khi trình gửi hoạt động. Bản này có mục **Chiến dịch** để thử tạo cơ hội cho khách hợp lệ. Không coi hai mục là cùng một cấu hình.
- Người cấu hình cần quyền **Truy cập quản trị** ở Getfly. Chủ sở hữu file hoặc người được phép chia sẻ cần cấp quyền đọc tài liệu bên Google. Quyền tạo khách trong CRM không tự cấp quyền cài tích hợp. Không chia sẻ công khai bảng tính, không gửi tệp cấu hình hoặc đoạn Apps Script có thông tin kết nối cho người khác.
- Chuẩn bị dòng 1 là tiêu đề, mỗi cột một tên khác nhau, dữ liệu bắt đầu dòng 2. Với v2, cột A cần có giá trị ổn định xuyên suốt các dòng cuối cần lấy, vì hệ thống dùng cột A để xác định dòng cuối của tab.

## Thiết lập Google Sheets v2

1. Trong **Cài đặt Google Sheets v2 → Google Cloud Service Account**, nhờ người quản trị Google Cloud cấu hình tài khoản dịch vụ với khả năng đọc Google Sheets và Google Drive, theo hướng dẫn hiển thị của Getfly. Chia sẻ đúng file cho email của tài khoản dịch vụ ở mức **Người xem**. Không cần cấp quyền chỉnh sửa.
2. Tại màn hình quản trị, dùng **Tải file JSON** để nạp tệp cấu hình do quản trị viên cấp. Sau khi đã lưu kết nối, Getfly không hiển thị lại nội dung tệp cũ; để trống ô đó nếu chỉ đổi ánh xạ hoặc tab và muốn giữ kết nối đang lưu.
3. Bấm **Tải danh sách file**. Chọn một **File Google Sheet**, rồi chọn một hay nhiều mục ở **Các tab (sheet) đồng bộ**. Giao diện hiện chỉ chọn một file cho cấu hình này. Danh sách file lấy các bảng tính không trong thùng rác mà tài khoản kết nối đọc được; có giới hạn số lượt tải danh sách, không phải giới hạn số khách được nhập.
4. Trong **Ánh xạ trường khách hàng**, thiết lập riêng cho từng tab. Mỗi dòng ghép một **Trường khách hàng trên Getfly** với **Trường tương ứng bên Google Sheets**. Tên cột cần khớp tiêu đề thật ở dòng 1. Bỏ dòng ghép thừa, không lưu dòng chỉ có một phía. Tab mới không tự sao chép ánh xạ của tab cũ; đổi file sẽ xóa danh sách tab đang chọn trên màn hình để chọn lại.
5. Bật **Kích hoạt** và bấm **Cập nhật**. Dùng vài dòng mới, dễ đối soát, sau đó bấm **Đồng bộ ngay** hoặc chờ lượt theo lịch. Đừng dùng dữ liệu thật của khách làm ví dụ trong yêu cầu hỗ trợ.

## Thiết lập Google Sheets bản Apps Script

1. Chọn ô **Google Sheets**, không phải **Google Sheets v2**. Trong **Cài đặt Google Sheets**, ánh xạ trường khách hàng tới tiêu đề cột; nếu muốn thử tạo cơ hội thì chọn **Chiến dịch**.
2. Bật **Kích hoạt**, bấm **Cập nhật**, sau đó mở mục **Google Apps Script → Chi tiết** hoặc **Sao chép** trên màn hình. Dùng đúng mẫu của chính cấu hình, trong Apps Script của bảng tính thuộc quyền quản lý, rồi bật trình kích hoạt thay đổi theo hướng dẫn kết nối của tổ chức. Không đăng lại mẫu có thông tin kết nối ra nơi công cộng.
3. Thử thêm một dòng mới có dữ liệu nhận diện rồi đối chiếu Khách hàng và, nếu dùng, chiến dịch đã chọn. Mẫu kiểm tra số dòng tăng và chỉ gửi dòng cuối của lượt thay đổi đó; không dựa vào mẫu này để nhập trọn một khối dán nhiều dòng, quét bù dữ liệu lịch sử hoặc theo dõi từng thay đổi của nhiều tab.
4. Sửa hoặc xóa dòng đã gửi không cập nhật hoặc xóa hồ sơ CRM theo. Khi tắt **Kích hoạt** và lưu, Getfly từ chối nhận dữ liệu cho cấu hình đó; tắt ở CRM không phải thao tác xóa cấu hình Apps Script hoặc các khách đã tạo.

## Ánh xạ, dữ liệu nhận diện và người phụ trách

- Sau khi đối chiếu, cần ít nhất một giá trị hợp lệ ở **Tên khách hàng**, **Điện thoại khách hàng** hoặc **Email khách hàng**. Chỉ có ghi chú hoặc chỉ điền điện thoại của người liên hệ không thay thế nhóm nhận diện này. Nếu không có tên nhưng có điện thoại khách hoặc email, Getfly có thể đặt tên hồ sơ theo số điện thoại trước, rồi mới email.
- Email sai định dạng và điện thoại sai hoặc quá độ dài không được giữ. Kiểm tra định dạng cột, nhất là số điện thoại nên đặt dạng văn bản để tránh mất số 0 đầu. Ngày sinh và trường ngày có thể dùng dạng rõ như 25/12/2026; trường ngày không đọc được không được tự gán sang một ngày bất kỳ. **Ngày tạo** có cách xử lý riêng.
- Nếu ánh xạ **Người phụ trách** hoặc **Người tạo**, điền **tên đăng nhập Getfly** của người dùng còn hiệu lực, không điền tên hiển thị để kỳ vọng tự tìm. Hai vai trò khác nhau. Người bấm đồng bộ không tự thành người tạo hay người phụ trách mọi hồ sơ; khi không gán được, hồ sơ dùng mặc định của luồng tạo khách.
- V2 không đưa trường **Nguồn khách hàng** vào danh sách cho người dùng ánh xạ và dùng nguồn **Google Sheet** khi không có nguồn được ghép hợp lệ. Bản cũ có thể dùng nguồn từ cột đã ghép nếu tìm được nguồn đó; nếu không thì dùng nguồn mặc định.
- Trường lựa chọn cần dùng đúng danh mục Getfly. Các dữ liệu tổng hợp chỉ để xem như tổng doanh thu, tổng số hoạt động và lần hoạt động cuối không được xử lý như dữ liệu đầu vào để ghi đè.

## Trùng khách và cơ hội

- Hệ thống dò email và điện thoại khách hàng đã chuẩn hóa ở hồ sơ còn hiệu lực. Nếu trùng trường được cấu hình không cho trùng, v2 không tạo thêm khách, không ghi đè khách cũ. Ngược lại, việc cho phép trùng không loại bỏ các điều kiện tạo khách khác. Không đọc lùi cả bảng khi chưa đối chiếu các hồ sơ đã tồn tại.
- Với bản cũ có chọn chiến dịch, nhánh khách không được trùng có thể thử tạo cơ hội trên hồ sơ đang có; ưu tiên hồ sơ khớp email trước hồ sơ khớp điện thoại ở nhánh này. Chiến dịch phải còn hiệu lực, không khóa và đáp ứng quy tắc trùng cơ hội. Khách đã nhận diện hoặc thông báo lượt xử lý thành công không tự chứng minh một cơ hội mới đã được lập; kiểm tra trực tiếp trong chiến dịch.
- Không có cam kết chống trùng tuyệt đối cho hai dòng xử lý đồng thời, hay khi dùng cả hai phiên bản trên cùng nguồn dữ liệu. Khi chuyển phiên bản, tránh để hai luồng chạy cho cùng bộ dòng và đối chiếu mẫu nhỏ trước.

## Lịch đọc, hàng chờ và Trạng thái đồng bộ v2

- Getfly cấu hình lượt kiểm tra định kỳ **mỗi 3 phút**; người có quyền cũng có thể bấm **Đồng bộ ngay**. Đây là nhịp kiểm tra, không phải cam kết hồ sơ xuất hiện trong đúng ba phút.
- Mỗi tab có mốc đọc riêng theo cặp **file + tên tab**. Mỗi lượt xét tối đa **50 vị trí dòng trên một tab**, kể cả khoảng có dòng trống; đây không phải trần cả file hoặc số khách tạo mỗi lần.
- **Số xếp chờ** chỉ cho biết các dòng đã chuyển sang xử lý. **Số bỏ qua** trên trạng thái lượt đọc chủ yếu là các dòng trống trong dữ liệu vừa đọc, không phải bộ đếm toàn bộ khách trùng hoặc lỗi tạo hồ sơ. Mốc đọc cập nhật sau khi xếp chờ chứ không chờ từng khách tạo thành công; thời điểm kiểm tra có thể đổi dù không có dòng mới.
- Lỗi truy cập khi đọc một tab có thể làm lượt kiểm tra dừng tại tab đó, không hoàn tác mặc định các tab đã được xếp chờ và ghi mốc trước đó. Kiểm tra từng tab trước khi chạy lại.

## Tạm dừng, đổi cấu hình, đọc lại và xử lý lỗi

- **Tạm dừng:** tắt **Kích hoạt** rồi bấm **Cập nhật**. V2 không lấy thêm ở trạng thái này; một dòng đã xếp chờ có thể không được nhập nếu lúc xử lý cấu hình đã tắt. Bật lại cùng file và tên tab không tự xóa mốc đã lưu hay bù lại mọi dòng cũ. Không thấy nút ngắt riêng trên màn v2 đã đối chiếu; việc thu hồi quyền đọc ở Google là thao tác riêng do người có quyền trên file quyết định.
- **Đổi file hoặc tab:** trên v2, chọn lại file, tab và ánh xạ trước khi lưu. Cặp mới khởi đầu từ mốc dòng 1; giữ đúng cặp thì thay ánh xạ không tự đặt lại mốc. Không mặc định dòng đã xếp chờ sẽ dùng cách ghép vừa sửa.
- **File không hiển thị:** kiểm tra đúng bảng tính Google, còn hiệu lực, không trong thùng rác và đã chia sẻ cho đúng email hiển thị ở Getfly; bấm **Tải danh sách file** lại. Không thấy tên file cũng có thể do danh sách hiển thị hữu hạn.
- **Đồng bộ chưa thấy khách:** xem đúng tên file, tab, mốc, cột A, tiêu đề dòng 1, ba trường nhận diện và cấu hình trùng; tra email hoặc điện thoại trong **Khách hàng**. Nếu báo đang chạy, chờ lượt hiện tại kết thúc rồi xem lại trạng thái.
- **Đọc lại:** trong **Trạng thái đồng bộ**, chọn đúng **Tab (sheet)**. Ô **Đọc lại từ dòng** thực tế lưu dòng *đã đọc*: muốn lấy lại dòng 20, đặt 19 rồi bấm **Đặt lại dòng đọc**; giá trị 1 cho lượt sau đọc từ dòng 2. Nút này không tạo ngay hoặc xóa khách; sau đó chờ lịch hoặc bấm **Đồng bộ ngay**. Chỉ đọc lại phạm vi cần thiết khi đã xác định dòng nào chưa tạo, vì có thể phát sinh khách trùng nếu được phép.
- **Đối soát khi cần hỗ trợ:** ghi tên file/tab, số dòng hoặc khoảng dòng, thời điểm thao tác, mốc đã đọc và thông báo nhìn thấy. Không gửi tệp kết nối, đoạn Apps Script riêng tư hoặc dữ liệu khách hàng thực. Không thấy cơ chế cho người dùng tự tiếp tục chính xác mọi dòng lỗi, thống kê hoàn thành riêng từng dòng trên giao diện, hoặc bảo đảm tự thử lại theo mọi lỗi. Không kết luận chỉ từ thông báo dòng đã xếp chờ.

## Phạm vi chưa xác minh

Chưa xác minh số lần/thời gian thử lại của tác vụ xử lý nền, giới hạn từng tài khoản Google Cloud, điều kiện theo gói và kết quả đồng bộ trên môi trường thật. Không suy đoán rằng những hành vi này được hoặc không được hỗ trợ; kiểm tra trạng thái và hồ sơ thực tế với người quản trị được phép.
