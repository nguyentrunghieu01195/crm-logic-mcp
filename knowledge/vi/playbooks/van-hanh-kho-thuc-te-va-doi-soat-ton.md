# Kho hàng, xuất nhập, chuyển và kiểm kho

## Ai duyệt và khi nào tồn thay đổi
Khi phiếu còn ở trạng thái cho phép, quyền duyệt có thể đến từ việc được giao bước hiện tại hoặc vai trò người duyệt của kho. Với chuyển kho, xét kho của từng bước: không dùng quyền kho đi thay quyền kho nhận. Tồn thực hai kho chỉ được cập nhật ở bước chuyển cuối. Dòng chuyển phải là hàng, không phải dịch vụ, có số lượng dương và đủ ở kho đi theo từng biến thể. Một số lựa chọn đặt lại quy trình nhập hoặc xuất còn ảnh hưởng phiếu chuyển đang dang dở.

## Hủy phiếu và lượng còn được nhận, trả
Phiếu đã hoàn thành không bị hủy chỉ vì gửi yêu cầu. Người liên quan gửi đề nghị trong phạm vi cho phép; thủ kho hoặc người duyệt kho xử lý; từ chối đưa phiếu trở lại hoàn thành. Khi đồng ý hủy nhập, phần đã nhập phải còn đủ để đảo. Hủy xuất được chấp thuận làm cộng lại lượng theo phiếu. Duyệt nhập theo đơn mua hoặc phiếu trả hàng kiểm tra lượng còn lại trên từng dòng chứng từ, không lấy tồn kho thay cho ràng buộc đơn.

## Đọc số 0, ô trống và số dự kiến
Tồn thực là số của hàng đã ghi nhận. Ở dòng tổng sản phẩm, số dự kiến còn cộng, trừ các phiếu liên quan chưa hoàn thành đang được xét. Ví dụ tồn thực 10, nhập chờ 4 và xuất chờ 3 thì dự kiến 11 theo hai phiếu đó; không lấy 11 để khẳng định được duyệt xuất 11. Ô kho trống trong Excel có thể là không có dòng tồn trong phạm vi đã chọn, nhất là khi không được gán kho. Xuất thẻ kho cần quyền xuất và hai đầu khoảng ngày.

## Nhập tệp đúng màn hình
Mẫu kiểm kho cần mã hàng; nếu có mã mới thì cần tên và quyền thêm sản phẩm. Mã có biến thể không đi qua luồng nhập hàng kiểm kho này, hãy chọn biến thể trên phiếu. Tệp nhập sản phẩm vào phiếu nhập chỉ dùng một trang tính và bị kiểm tra tối đa 1.000 dòng đọc được.
