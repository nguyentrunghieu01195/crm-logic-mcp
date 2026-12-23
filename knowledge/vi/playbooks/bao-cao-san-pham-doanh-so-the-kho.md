# Đối soát báo cáo bán hàng, sản phẩm và kho

Trước khi so số liệu, ghi lại **tên báo cáo, loại đơn, kỳ, kho hoặc phòng ban, bộ lọc và cột đang xem**. Cùng một mặt hàng có thể có số lượng trên đơn, lượng trả và tồn kho khác nhau mà cả ba số đều đúng.

## Báo cáo sản phẩm: lượng trên đơn, doanh thu và hàng trả

1. Vào **Báo cáo → Sản phẩm**. Chọn **đơn bán** hay **đơn mua**, kỳ báo cáo, mặt hàng/nhóm và phòng ban cần đối chiếu. Bộ lọc phòng ban trên bảng bán trong kỳ dựa vào người phụ trách đơn.
2. Đọc **Top 5 sản phẩm bán chạy** theo số lượng, không theo tiền; bảng xếp hạng gộp theo mã sản phẩm chính, bỏ dòng quà và có thể gồm đơn **Chờ duyệt**. Tiêu đề Top 5 không đổi khi lọc đơn mua, nhưng loại đơn dùng để lấy dữ liệu có đổi.
3. Xem **Sản phẩm bán trong kỳ** hoặc **Sản phẩm mua trong kỳ** để mở rộng đến bảng số liệu; nút tải ở khu vực này tải theo loại đơn đang chọn. Xem **Sản phẩm trả trong kỳ** riêng, không mặc định Top bán chạy đã trừ hàng trả. Nếu cần lượng bán ròng, xác định rõ muốn trừ theo ngày trả hay theo đợt bán, rồi đối chiếu cùng mã.
4. Khi đối chiếu lợi nhuận, xác định phương pháp giá vốn: nhập trực tiếp trên dòng đơn hay lấy qua kho. Nếu báo cáo lấy giá vốn qua kho, đơn xuất hiện chưa chứng minh đã có phát sinh giá xuất. Kiểm tra thêm quyền xem lợi nhuận trước khi kết luận số bị thiếu.
5. Nếu chỉ cần một mặt hàng, mở **Thống kê** trong chi tiết mã hàng. Mặc định là **Tuần này**. Cột và đường trong tab này cùng theo dõi doanh thu ở các mốc đã chọn; đường không phải tỷ lệ tăng so với kỳ trước. Nhóm địa phương **Không xác định** gộp phần không có tỉnh khách.

## Doanh số phòng ban: chọn đúng nhóm người và kỳ

Ở **Báo cáo → Phòng ban**, mở phần doanh số. Biểu đồ lấy cả phòng con hợp lệ khi chọn phòng cha. Chọn rõ ngày bắt đầu/kết thúc: nhãn tháng không có nghĩa tháng đầu/tháng cuối được tính đủ cả tháng. Nếu màn báo quá sáu tháng, chia theo các tháng lịch nhỏ hơn; từ 31/1 đến 1/7 nằm ở bảy tháng lịch. Mục **Số lần mua hàng** chỉ xuất hiện khi chọn **Đã mua**. Khi lọc tối thiểu hai lần, số lần là điều kiện đạt ngưỡng theo khách, người phụ trách và mốc thời gian; doanh số vẫn cộng các đơn thỏa điều kiện, không chỉ đơn thứ hai trở đi.

## Quản lý kho: chọn Thẻ kho hay Xuất nhập tồn

| Muốn kiểm tra | Xem ở đâu | Cách đọc |
| --- | --- | --- |
| Phiếu phát sinh của một mã, ở một kho, trong một đoạn ngày | **Quản lý kho → Thẻ Kho** | Chọn đủ hai ngày, lọc đúng mã và kho. Mở chi tiết để xem các phiếu gộp theo mã và kho đang xét; hàng **Tổng** chỉ phản ánh trang hiện tại. Muốn tìm mã đã xóa, bật **Tìm theo sản phẩm đã xóa**. |
| Tồn đầu, nhập, xuất, tồn cuối và trị giá theo tháng | **Quản lý kho → Bảng Xuất Nhập Tồn** | Chọn tháng/năm, mã và kho. Đọc thành tiền đầu kỳ, nhập, xuất và cuối kỳ theo dòng. Không dùng ô **Tổng** của đơn giá xuất làm đơn giá bình quân. |
| Số đang còn trong kho | **Quản lý kho → Tồn kho** | Kiểm đúng kho/biến thể. Đây không phải lịch sử chuyển động theo ngày và không thay thế bảng theo kỳ. |

**Tính giá xuất kho** là thao tác tính lại, không phải tìm kiếm. Thao tác kiểm tra quyền riêng và cần kho cụ thể cùng kỳ. Bộ lọc mã/tên trên bảng không giới hạn phép tính vào một mặt hàng. Nếu đã hủy hết các phiếu của một tháng, lần tính lại bỏ phát sinh đã mất hiệu lực khỏi tổng; nếu bảng vẫn có dòng tháng đó, kiểm tra số đầu/cuối kỳ riêng trước khi kết luận. Trong nhánh tính theo tháng, kỳ sau không nhập và có tồn đầu không âm giữ giá kỳ trước. Ví dụ giá trước 120.000 đồng, xuất 2 món thì trị giá xuất 240.000 đồng.

Các ví dụ chỉ minh họa cho màn hình và cách tính nêu trên. Không suy ra mọi cách tính giá vốn, mọi phân quyền hoặc loại báo cáo tùy chỉnh cho một tài khoản cụ thể.

Xem thêm [Báo cáo thống kê và đối soát số liệu](bao-cao-thong-ke-va-doi-soat-so-lieu.md), [Kho hàng, xuất nhập và tồn kho](kho-hang-xuat-nhap-ton.md) và [Kho hàng, xuất nhập, chuyển và kiểm kho](van-hanh-kho-thuc-te-va-doi-soat-ton.md).
