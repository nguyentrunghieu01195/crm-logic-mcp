# Quỹ, thu chi và chuyển quỹ

## Số dư hiện tại khác báo cáo theo kỳ
Khi sửa quỹ, bước tính ban đầu lấy số dư đầu kỳ nếu có ngày chốt và chỉ lấy các phiếu còn hiệu lực: thu Đã thu cộng vào tồn, chi Đã chi trừ khỏi tồn, chuyển quỹ Đã duyệt thì cộng chuyển đến và trừ chuyển đi. Báo hủy chưa tính ở bước này. Sau khi lưu và tính lại thành công, phiếu Báo hủy còn hiệu lực cũng được tính. Khi có mốc chốt, phép tính lại chỉ lấy chứng từ có ngày/giờ sau mốc; khi không có mốc, phần số dư đầu kỳ bằng 0. Báo cáo lịch sử cũng gồm Báo hủy còn hiệu lực trong phạm vi kỳ, xét phát sinh sau ngày chốt từ ngày kế tiếp. Nhập số dư đầu kỳ tài khoản kế toán liên kết có nhánh tính riêng, không gồm Báo hủy. Không dùng số đang hiển thị hoặc tổng tất cả phiếu thay báo cáo theo kỳ; đối chiếu mốc chốt, số tồn sau lần tính lại và từng quỹ.

## Sáu vị trí của ngày chốt
1. Chưa chốt: số trước kỳ là phát sinh trước ngày bắt đầu; phần trong kỳ là phát sinh từ đầu đến cuối kỳ.
2. Chốt trước kỳ: số trước kỳ là số dư đã chốt cộng phát sinh từ ngày sau chốt đến trước kỳ; trong kỳ vẫn lấy phát sinh của cả kỳ.
3. Chốt đúng ngày đầu kỳ: số trước kỳ bằng không; trong kỳ là số đã chốt cộng phát sinh sau chốt đến cuối kỳ.
4. Chốt giữa kỳ: tính giống trường hợp 3; không cộng lại các phiếu trước hoặc đúng ngày chốt.
5. Chốt đúng ngày cuối kỳ: số trước kỳ bằng không; phần trong kỳ chỉ còn số đã chốt.
6. Chốt sau ngày cuối kỳ: cả hai phần của báo cáo đều bằng không.

## Kiểm tra khi bị chặn xóa
Xóa quỹ cần quyền xóa và người thao tác phải là người tạo hoặc người quản lý quỹ. Nếu tổng số tiền của quỹ và quỹ con còn hiệu lực lớn hơn không, hệ thống chặn xóa. Số dư riêng bằng không chưa đủ. Đối chiếu phiếu thực tế; không lập phiếu điều chỉnh giả chỉ để xóa được quỹ.

## Phiếu gắn với giao dịch
Phiếu thu có thể ghi nhận tiền bán hàng hoặc hoàn tiền từ đơn mua. Luồng thu tiền một khách có thể gắn nhiều đơn bán của chính khách đó. Chờ duyệt, đã duyệt và đã thu là các trạng thái khác nhau; với phiếu chuyển, hãy kiểm tra đúng quỹ gửi, quỹ nhận và tình trạng duyệt.
