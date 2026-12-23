# Tổ chức dự án, tạo việc từ mẫu và kiểm tra kết quả

## 1. Dự án và các cột tiến độ

- Mở **Công việc**, tạo dự án, nhập tên, chọn người quản lý, đặt ngày và thêm người liên quan nếu cần. Người tạo và người quản lý được gộp vào danh sách liên quan khi lập dự án. Ngày của dự án không tự làm hạn cứng cho mọi công việc; nếu dùng như mốc cam kết, rà những việc kết thúc sau ngày đó.
- Mở **Kanban** để rà cột đầu, giữa và cuối. Khi muốn bỏ một cột giữa, xóa bộ lọc dễ che thẻ, chuyển các công việc còn trong cột sang nơi phù hợp rồi mới xóa. Dự án vẫn phải giữ một cột giữa, và cột mặc định có bảo vệ riêng.
- Trong **Timeline**, **Sắp tới** xét việc bắt đầu sau hôm nay; **Quá hạn** xét mốc kết thúc trước đầu hôm nay với việc chưa hoàn thành. Một việc hết giờ ngay hôm nay có thể chưa sang nhóm Quá hạn. Xem mốc giờ và trạng thái trên thẻ hoặc chi tiết nếu cần xử lý trong ngày.

## 2. Khi nào dùng việc con, khi nào dùng liên kết?

| Mục đích | Cách làm |
|---|---|
| Chia một đầu việc lớn thành các phần giao riêng | Mở **Công việc con → Tạo công việc con**. Rà việc cha, dự án và các khách/người liên quan điền sẵn. Tab chỉ hiện con trực tiếp; muốn xem tầng kế tiếp, mở từng việc con. |
| Tham chiếu một công việc đang có, kể cả ở dự án khác | Mở **Công việc liên quan**, tìm tên hoặc chọn dự án chứa việc rồi chọn các dòng và lưu. Quan hệ hai chiều; không cần thêm lại từ phía kia. |
| Bỏ tham chiếu nhưng vẫn giữ công việc | Gỡ trong **Công việc liên quan**. Không dùng nút xóa công việc gốc. |
| Không tìm thấy việc muốn gắn | Kiểm tra cặp đó đã liên kết chưa, bộ lọc dự án và quyền xem. Bộ chọn không hiện chính việc đang mở hay việc đã nối ở trang khác. Chia lô tối đa 50 việc cho mỗi thao tác hàng loạt. |

Liên kết công việc không tạo cấp cha–con và không tự kéo tiến độ của việc A sang B.

## 3. Lưu và áp dụng mẫu quy trình

1. Mở **Mẫu quy trình công việc**, chọn **Nhóm quy trình**, bấm thêm mẫu và đặt tên, chia sẻ, cấu trúc các dòng. Chỉ định người được chia sẻ nếu chọn **Một số người**. Chia sẻ không cho phép họ sửa hoặc xóa mẫu của người tạo.
2. Nếu lập mẫu từ việc đã có, rà tên, mô tả, các dòng con, người và khách. Không mặc định mẫu giữ tệp, trạng thái hay tiến độ của việc gốc. Trường **Ngày làm việc** khi lưu mẫu cộng theo ngày lịch, nên kiểm tra lại ngày nghỉ và giờ ở bản áp dụng.
3. Khi tạo từ mẫu, chọn đúng dự án, nhập hoặc rà người thực hiện, giờ bắt đầu/kết thúc và liên hệ của khách trên từng dòng. Giờ kết thúc phải sau giờ bắt đầu. Dòng con mới thêm trong bản xem trước có thể nhận sẵn người/khách và ngày của cha; xem lại nếu việc con cần mốc riêng.
4. Bấm tạo, mở **Danh sách công việc** của dự án và kiểm tra các nhánh đã sinh. Việc đã sinh là các hồ sơ riêng; sửa hoặc xóa mẫu không thay tiến độ hay người thực hiện trên các việc này.

## 4. Kiểm tra đầu ra trước khi hoàn thành

- Dùng **Công việc con** như danh sách các đầu việc giao riêng, và dùng luồng **Trao đổi** để lưu kết quả, tệp hoặc nhận xét cần kiểm tra. Không coi liên kết hoặc việc đánh dấu tiến độ là một lượt nghiệm thu.
- Kiểm tra từng việc con trực tiếp; mở thêm tầng dưới khi cần. Với một công việc đã làm xong, ghi diễn giải tiến độ và bằng chứng. Nếu chỉ đặt 100%, việc chưa tự chuyển trạng thái hoặc ghi ngày hoàn thành.
- Dùng **Đề nghị hoàn thành** hoặc **Hoàn thành** tùy quyền. Mở lại chi tiết để kiểm tra trạng thái và mốc hoàn thành. Nếu phải khôi phục để làm tiếp, việc về Đang thực hiện và mốc hoàn thành cũ bị bỏ.
- Trong phạm vi đã đọc, không đủ chứng cứ để hướng dẫn một phân hệ độc lập tên Checklist, Mốc dự án hoặc Mẫu dự án. Dùng cấu trúc công việc con, mẫu quy trình và các mốc ngày đã xác minh ở trên.

Hướng dẫn phản ánh phiên bản đã đối chiếu, chưa chạy thử ứng dụng hay xác nhận cấu hình thực tế của hệ thống cụ thể.
