# Quỹ, thu chi và chuyển quỹ

## Số dư hiện tại khác báo cáo theo kỳ
Khi tính lại số tiền hiện tại, lấy số dư đầu kỳ nếu có ngày chốt, cộng thu đã hoàn thành, trừ chi đã hoàn thành, cộng chuyển đến và trừ chuyển đi với phiếu chuyển hợp lệ đã duyệt. Nếu có ngày chốt, chỉ lấy phiếu có ngày sau mốc đó. Báo cáo lịch sử có cách chọn chứng từ theo trạng thái và khoảng ngày riêng, nên đừng lấy tổng tất cả các phiếu trên màn hình thay cho số hiện tại.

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
