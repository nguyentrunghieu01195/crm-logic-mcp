# Hạch toán, ngân sách và yêu cầu chi phí

## Yêu cầu chi phí
Phân biệt người xác nhận ban đầu với người được giao ở bước quỹ. Cấp trên của người lập có thể sửa hoặc xóa khi có đúng quyền và phiếu còn chờ xác nhận, nhưng không đương nhiên được xác nhận thay. Chọn quỹ lần đầu khác với đổi quỹ khi đang xử lý. Yêu cầu hoàn ứng không dùng phép đổi quỹ hay duyệt bước kế tiếp của thanh toán, tạm ứng. Phiếu thu/chi đã hoàn thành là một ràng buộc khi định từ chối ở bước tiếp.

Với hoàn ứng, cộng số ứng được chọn và ứng kỳ trước chưa tất toán, rồi so với tiền đã chi. Ví dụ ứng 8 triệu, chi 6 triệu thì hoàn lại 2 triệu theo hướng nhập; nếu chi 9 triệu thì chênh 1 triệu theo hướng xuất. Trường hợp hai số bằng nhau có thể hoàn thành khi duyệt, không cần xuất/nhập chênh lệch. Hoàn thành thủ công yêu cầu số xử lý khớp toàn bộ số còn lại.

## Ngân sách
Mức cho phép đối với yêu cầu chi phí thông thường lấy chi phí thực hiện trừ tổng yêu cầu chi phí ở chờ xuất/nhập hoặc hoàn thành, và tổng phiếu chi còn hiệu lực chưa hủy của mục. Ví dụ chi phí thực hiện 20 triệu, hai nhóm đã ghi nhận 7 và 4 triệu thì phép kiểm tra còn 9 triệu. Không dùng công thức này thay phép kiểm tra riêng của phiếu chi. Sửa ngân sách chung, sửa chi tiết, duyệt, xóa và khôi phục có vai trò khác nhau: người quản lý có thể duyệt, còn xóa đòi chính người tạo và quyền xóa.

## Hạch toán
Bút toán kết chuyển có thể đổi giữa hai hướng kết chuyển; không đổi sang nguồn phiếu hay đơn. Bút toán từ các nguồn khác không được đổi sang một loại nguồn mới khi sửa. Khi lập hạch toán từ chứng từ gốc, kiểm tra chứng từ gốc còn hợp lệ và chưa hủy. Với duyệt hạch toán, phân biệt quyền duyệt riêng với quyền sửa và kiểm tra loại nguồn.
