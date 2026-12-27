# Dữ kiện và bằng chứng nghiệp vụ

Dữ kiện mô tả điều biết được về một thao tác. Một câu hỏi có thể cần nhiều tài liệu. Mỗi nhận định trả cho khách hàng phải giữ liên kết đến nguồn công khai đã dùng.

| Thành phần | Ý nghĩa và giới hạn |
|---|---|
| `fact_id`, `evidence_id`, `evidence_ids` | Mã dữ kiện đang trình bày, nguồn chính và tập nguồn. Mã dữ kiện hiện phụ thuộc nguồn chính, chưa định danh duy nhất mọi biến thể ngữ cảnh. |
| `module_id`, `feature_id`, `rule_id` | Mã phân hệ và bản ghi quy tắc nếu tra được. Cho phép null khi chỉ có tài liệu. Không dùng mã hỏi đáp làm mã quy tắc. |
| `entity`, `action`, `actor`, `scope_detail` | Đối tượng, thao tác, người thao tác và giới hạn áp dụng gồm phiên bản, nền tảng, màn hình, nhà cung cấp, cấu hình. |
| `required`, `any_of`, `blocking`, `allow` | Tất cả điều kiện cần, nhóm thỏa một điều kiện, từng nhánh chặn và trường hợp cho phép có căn cứ riêng. |
| `validation`, `inputs`, `expected_results`, `postconditions` | Ràng buộc, mẫu thử và kết quả quan sát được. Đạt kiểm tra một trường chưa chứng minh lưu thành công. |
| `dependencies` | Quan hệ, đích, điều kiện, phạm vi và nguồn. Ví dụ đơn bán ảnh hưởng công nợ sau khi hủy thành công và đủ điều kiện. |
| `verification_status` | Phân biệt tài liệu, đối chiếu nguồn và phần chưa xác minh. Ca được tạo chưa có kết quả chạy trên CRM. |

## Bổ sung quy tắc

Ưu tiên bản ghi có cấu trúc trong kho. Nếu phải diễn giải tài liệu, xác nhận câu nguồn, định nghĩa điều kiện nhận diện và điều kiện loại trừ trong `document-models.ts`. Dùng `Profile` để khai báo bước, cấu hình, tác động, ví dụ hoặc cột so sánh độc lập với vai trò. Mỗi ví dụ có dữ liệu giả lập, tiền điều kiện, thao tác và kết quả. Tạo ca đối nghịch và kiểm tra thiếu nguồn. Không tạo thêm trình kết xuất riêng cho từng phân hệ.

`projection-ledger.ts` đối chiếu SHA-256 nội dung trả lời trong kho trước khi dùng phần diễn giải đã rà. Khi nội dung đổi hoặc mất, dừng dùng phần này và rà lại trước khi thay dấu kiểm. Việc trùng dấu chỉ xác nhận tài liệu chưa thay đổi. Bản mã sản phẩm, cấu hình doanh nghiệp và dữ liệu thực tế cần kiểm tra riêng.

## Thử nghiệm theo quy trình

`operational-models.ts` mô tả các tình huống mẫu đã đối chiếu bằng một hoặc nhiều tài liệu. Mỗi tình huống có tiền điều kiện, dữ liệu giả lập, thao tác, kết quả và dấu hiệu không đạt. Chỉ chọn trực tiếp một quy trình nếu nhận diện được duy nhất một thao tác và không có kênh hay điều kiện mâu thuẫn. Nếu bổ sung tình huống sau khi chọn tài liệu, giữ nguyên trạng thái truy xuất và chỉ dùng nội dung đầy đủ khớp bản đã rà.

`document-procedure.ts` xử lý thêm ba dạng câu có phạm vi rõ ràng gồm thay đổi quan sát được theo điều kiện, quyền có tên gắn với thao tác và giới hạn số lượng đầu vào. Cần kiểm tra riêng trường hợp đủ và thiếu quyền, đúng ngưỡng và vượt ngưỡng. Không chuyển lời khuyên, ngoại lệ chưa xác minh hoặc giới hạn phân trang thành kết quả lưu dữ liệu.
