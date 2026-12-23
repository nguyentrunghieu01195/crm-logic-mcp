# Tạo phiếu xuất kho hàng loạt và đối soát khi thiếu kết quả

## Lô đã gửi nhưng không hiện bảng kết quả
Tạo phiếu hàng loạt xử lý từng đơn và lưu riêng từng phiếu, không phải một lần lưu chung cho toàn bộ lô. Khi nhận phản hồi đầy đủ, cửa sổ hiển thị số phiếu tạo thành công, mã đơn tương ứng và lỗi của từng mã thất bại. Nếu cửa sổ không nhận phản hồi thì không thể dùng màn hình đó để biết chính xác lô đã dừng hay còn xử lý. Phiếu đã lưu vẫn có thể còn. Không suy ra nguyên nhân chỉ từ số phiếu đã thấy, và không gửi lại toàn bộ lô.

## Đối soát từng mã trước khi chạy lại
1. Lấy lại danh sách mã đơn đã chọn, kho xuất và giờ bấm tạo. Mở danh sách Phiếu xuất kho, lọc theo kho và thời điểm tạo, không loại các phiếu chờ duyệt. Nếu tác vụ vẫn có dấu hiệu đang xử lý, kiểm tra lại trạng thái trước khi tạo tiếp.
2. Ghép phiếu với mã đơn nguồn. Loại phiếu ngoài thời điểm, đúng đơn nhưng của lượt cũ và các dòng đếm lặp. Có nhiều phiếu cùng một mã đơn thì chỉ tính một mã khi thống kê số đơn có phiếu. Xem số lượng trên từng phiếu nếu đơn có xuất nhiều phần.
3. Chia thành ba nhóm: đã có phiếu cho phần cần xử lý; chưa có phiếu và vẫn đủ điều kiện; chưa có phiếu nhưng chưa đủ điều kiện hoặc còn cần xác minh. Chỉ gửi lại nhóm thứ hai, theo từng kho. Phiếu chờ duyệt cần xử lý bước duyệt, không tạo lại từ đơn chỉ vì chưa thấy hàng xuất xong.
4. Ví dụ chọn 200 đơn mà màn Kho có 133 phiếu: chưa thể nói 67 đơn lỗi. Chỉ sau khi khớp 133 mã khác nhau thuộc đúng lô mới biết còn 67 mã cần rà soát. Muốn chốt nguyên nhân thiếu phản hồi hay gián đoạn, đối chiếu nhật ký theo thời điểm. Khi cần chuyển hỗ trợ, gửi mốc giờ, kho, số đơn đã chọn, kết quả đối soát và một vài mã đại diện; không cần gửi thông tin liên hệ của khách hàng.

## Vì sao thẻ Chưa có phiếu xuất kho có thể trống
Thẻ không phải danh sách lỗi của lượt tạo hàng loạt. Nó lọc đơn chưa có chứng từ kho liên kết, đồng thời loại đơn hủy và đòi hỏi có dòng hàng thường hợp lệ. Đơn đã có phiếu chờ duyệt hoặc đã xuất một phần có thể không xuất hiện; đơn chỉ có dịch vụ cũng có thể bị loại. Xem thêm khoảng ngày và các bộ lọc đang áp, rồi tra theo mã ở danh sách phù hợp hoặc mở chi tiết đơn.

## Điều kiện lập và duyệt phiếu trong lô
Chọn một kho chung cho mỗi lượt. Nút chọn tất cả áp cho trang hiện tại; xem số đã chọn trước khi gửi. Người thao tác phải có quyền tạo phiếu và quyền yêu cầu xuất tại kho đó. Đơn cần ở trạng thái Đã duyệt hoặc Đang xuất kho và còn lượng được phép xuất. Hệ thống bỏ dòng dịch vụ, lấy lượng có thể xuất theo từng mặt hàng, quà tặng và phân loại, không sao chép nguyên lượng đặt. Nếu bật quy trình duyệt kho, bước tạo hoặc sửa phiếu từ đơn không kiểm tra tồn theo cách áp dụng khi tắt. Phiếu tạo thành công vẫn là phiếu chờ duyệt, chưa phải hàng đã xuất hết.
