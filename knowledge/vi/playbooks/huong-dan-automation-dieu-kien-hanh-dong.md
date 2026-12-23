# Thiết lập và đối soát Automation/AutoFly

Vào **Marketing → Automation**, mở quy trình và dùng tab **Workflow** để kiểm tra điều kiện ban đầu, đường nối, nhánh và hệ quả. **Lưu nháp** lưu sơ đồ ở trạng thái không hoạt động, kể cả khi quy trình trước đó đã bật; dùng **Hoạt động** khi đã sẵn sàng nhận sự kiện. Để tra một lần chạy AI, vào **Logs → Thực thi AutoFly** trong đúng quy trình. Đừng coi bản xem trước, dòng màu xanh hay thời điểm lên lịch là bằng chứng hồ sơ đã thay đổi.

## Điều kiện và cách nối sơ đồ

1. Chọn đầu vào đúng sự kiện hoặc lịch. Với **Cập nhật khách hàng**, tùy chọn **Kích hoạt khi một trong các điều kiện thay đổi** chỉ cho phép một trường trong bộ lọc thay đổi để bắt đầu kiểm tra; giá trị hiện tại vẫn phải thỏa các điều kiện lọc. Ví dụ thay đúng Nguồn chưa đủ nếu khách không thuộc Nhóm đã chọn. Mặc định là xét tất cả các trường điều kiện cùng thay đổi trong lần cập nhật.
2. Nối đường từ đúng cổng nguồn đến cổng **Vào**. Trong khối kiểm tra, nối hành động cho trường hợp đạt vào **Đúng**, và phương án không đạt vào **Sai**. Đặt khối cạnh nhau chưa tạo đường nối.
3. Nếu báo **Hệ quả không được phép kết nối với điều kiện**, kiểm tra loại khối. Ví dụ, không nối trực tiếp thêm **Chờ** sau mốc liên hệ lần cuối, mua lần cuối, thanh toán lần cuối hoặc mốc còn hạn hợp đồng. **Phân nhóm ticket** có giới hạn đầu vào riêng; không dùng thay phân nhóm khách hàng. Không nối khối quay trực tiếp lại chính nó.
4. Trong hệ quả **Tạo công việc**, chọn **Dự án** trước **Công việc cha**. Kiểm tra tên, nội dung, người giao/nhận và thời gian của công việc. Nút **Cập nhật** trong bảng của một khối mới cập nhật sơ đồ đang chỉnh, chưa thay nút lưu trên màn chính.

## Chọn lịch bắt đầu hoặc thời gian Chờ

- **Không có sự kiện liên quan** lấy lịch làm điểm bắt đầu mà không chờ cập nhật một bản ghi. Chọn một trong các chế độ: ngày trong tháng, thứ trong tuần hoặc ngày-tháng. Đổi chế độ có thể xóa lựa chọn cũ; kiểm tra lại mốc trước khi lưu.
- Nếu không chọn giờ, luồng lịch đã rà dùng **07:00** vào ngày phù hợp, không phải cam kết hoàn tất ngay giờ đó. Chọn ngày-tháng không gắn một năm cụ thể. Chọn ngày 31 chỉ khớp tháng có ngày 31, không tự dời tới cuối tháng ngắn.
- Nếu chọn đối tượng **Khách hàng**, cấu hình lịch và ít nhất một điều kiện có phép so, giá trị đầy đủ. Đối với hệ quả gửi tin, kiểm tra người nhận hợp lệ và phạm vi thử trước khi kích hoạt.
- **Chờ** là thời gian của một lượt đã đi vào sơ đồ. **Theo ngày cố định** dùng một ngày trong tháng hiện tại hoặc tháng sau. **Chính xác lúc** chỉ mở ở loại Chờ theo ngày hoặc ngày cố định; chờ theo phút/giờ là chờ theo khoảng thời gian. Với khối kiểm tra chưa đọc thư hoặc chưa nhấp link, thời gian chờ phải lớn hơn 0.

## Thiết lập AutoFly trong sơ đồ

- Nối đường đến cổng **Vào**, sau đó chọn đúng dịch vụ và mô hình AI đã được tổ chức cho phép. Chỉ có Prompt, hoặc chỉ thấy tên dịch vụ, chưa đủ để lưu cấu hình.
- Ở **Prompt**, xem nguồn dữ liệu theo loại sự kiện đi vào khối. Khi gỡ, thay hoặc nối lại một nguồn, kiểm tra lại các trường của nhánh đó. Không mặc định dữ liệu đầu vào của hai loại sự kiện giống nhau. Chỉ chọn dữ liệu cần thiết cho mục đích được phép.
- Ở **Chốt chặn & Thực thi**, nếu bật yêu cầu phê duyệt thì chọn người được phép phê duyệt. Không để trống rồi kỳ vọng tự lấy người phụ trách khách hàng.
- Lưu khối và lưu quy trình là hai việc riêng. Rà cổng và trạng thái trước khi đổi sang **Hoạt động**. Dùng dữ liệu kiểm thử được phép, không thử gửi nội dung cho khách thật chỉ để xem một nhánh có chạy.

## Khoanh lỗi từ nhật ký

1. Vào đúng quy trình → **Logs**. Tab **Automation** là nhật ký chung; **Thực thi AutoFly** là các lần chạy AutoFly của quy trình đó.
2. Mở dòng theo thời gian và tên tác vụ. Đọc nhãn trạng thái, thông báo lỗi hoặc phần giá trị dự kiến. Các dòng cũ hơn được tải tiếp khi cuộn gần đáy và còn kết quả.
3. Nếu không tạo lượt, kiểm tra trạng thái Hoạt động, mốc lịch, trường thay đổi và các điều kiện giá trị. Nếu có lượt nhưng không thấy kết quả cuối, kiểm tra đúng nhánh và phê duyệt đã hoàn tất hay chưa.
4. Cuối cùng đối chiếu trực tiếp hồ sơ CRM và thời điểm cập nhật. Việc hiện một giá trị dự kiến trong nhật ký không xác nhận đã ghi hoặc đã tiến qua bước tiếp theo.

Tài liệu dựa trên cấu hình và logic đã đọc, không phải kết quả chạy thử trên hệ thống đang vận hành.
