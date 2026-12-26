# Chính sách bằng chứng

Mọi kết luận cần truy được ngược về ID và giới hạn áp dụng. Tên phân hệ giống nhau, biến thể câu hỏi, từ khóa và điểm tìm kiếm đều không tự xác nhận điều kiện nghiệp vụ.

| Mức | Ý nghĩa khi đọc kết quả |
|---|---|
| SOURCE_VERIFIED | Quy tắc đã đối chiếu tĩnh trong phạm vi phiên bản đã ghim. Không xác nhận phần mềm đang chạy hay dữ liệu một khách hàng. |
| DOCUMENT_VERIFIED | Tìm được thông tin trong kho. Xem thêm scope và phiên bản trước khi sử dụng. |
| UNVERIFIED | Chưa thể xác nhận phát biểu, có thể có mâu thuẫn. |
| SOURCE_AND_TEST_VERIFIED | Chỉ dùng khi có kiểm chứng sản phẩm tương ứng. Kiểm tra truy xuất hoặc mô phỏng độc lập không đủ điều kiện. |

Không nâng mức kiểm chứng khi chọn vai trò khác. Đọc status trước claims. Khi trạng thái là INSUFFICIENT_EVIDENCE, chỉ sử dụng tài liệu làm thông tin tham khảo và nêu rõ kênh còn thiếu. Khi CONFLICTING_EVIDENCE, trao đổi về phiên bản hoặc chứng từ, giữ cả hướng dẫn đối chiếu lẫn phần chưa giải quyết. Khi thiếu quyền, bỏ mọi bằng chứng và thao tác nội bộ khỏi phản hồi.

## Kiểm tra trước khi phát hành

1. Kiểm tra commit của BE, FE và submodule đã checkout. Đối chiếu với manifest, ngày rà soát quy tắc và phiên bản dự kiến triển khai.
2. Rà soát tên màn hình ở FE, kiểm tra điều kiện thực thi tại BE, phân biệt quyền xem và quyền thay đổi. Tách import, API, mobile, thao tác hàng loạt và phiên bản tích hợp.
3. Ghi ID, điều kiện áp dụng, ngoại lệ, điểm đối chiếu và kiểm thử phủ định. Đánh dấu rõ đề xuất của PO hoặc giả định đầu vào.
4. Kiểm tra thay đổi QA và liên kết bị mất trước khi đồng bộ. Đọc lại tài liệu sau quá trình sinh. Giữ tham chiếu kiểm thử độc lập với câu trả lời máy chủ.
5. Nếu xác nhận sai nghiệp vụ sau khi phát hành, phục hồi snapshot đã kiểm thử cùng manifest và mã tương ứng. Xây dựng lại và kiểm tra nguồn, hợp đồng, hồi quy trước khi đưa vào sử dụng.

Không công khai đường dẫn nguồn nội bộ, thông tin khách hàng, khóa truy cập hoặc cấu hình nhạy cảm. Chỉ dùng ID nghiệp vụ ở đầu ra công khai. Chưa có kiểm tra ngữ nghĩa tự động bao quát mọi phát biểu hoặc cơ chế tự động quay lui khi câu trả lời đúng schema nhưng sai nội dung.
