# Mẫu bản in, biến trộn và Excel cho báo giá, hợp đồng, chứng từ

Vào **Cài đặt → Cấu hình hệ thống → Cấu hình CRM → Template bản in**, chọn tab đúng loại như **Báo giá**, **Hợp đồng bán** hoặc **Hợp đồng mua**. Đặt tên mẫu, dùng mẫu gợi ý hoặc **Tải lên mẫu HTML**, rồi chèn biến theo nhóm trên màn soạn. Lưu một mẫu thử, mở chứng từ có dữ liệu và bấm **Xem trước** ở mũi tên cạnh **In**. Chỉ đặt mặc định sau khi đối chiếu. **Tải Excel** xuất dữ liệu bằng bố cục riêng, không dùng template PDF.

## Làm mẫu và chọn biến đúng nguồn

1. Trong tab đúng loại chứng từ, bấm **Thêm**. Nhập tên dễ phân biệt, ví dụ “Báo giá có bảng quà tặng”. Giữ nguyên mẫu mặc định đang dùng nếu chỉ thử bố cục.
2. Bấm mẫu gợi ý của loại đang mở, hoặc dùng **Tải lên mẫu HTML**. Thao tác thay nội dung đang soạn trong bảng, không tự lưu. PDF, Word và Excel không phải định dạng nhập trực tiếp của nút này; đổi đuôi không chuyển được nội dung.
3. Mở danh sách biến bằng biểu tượng cạnh ô tên mẫu. Chọn nhóm theo nguồn: chứng từ chính, chi tiết hàng, hồ sơ khách/đối tác hoặc công ty. Biến cùng nhãn ở hai nhóm có thể lấy dữ liệu khác nhau. Chèn biến ở vị trí cần in rồi bấm **Thêm** hoặc **Cập nhật**.
4. Thử với hồ sơ giả có đủ dữ liệu. Nếu PDF còn tên biến, kiểm tra có lấy nó từ đúng loại mẫu không. Nếu trường trống, kiểm tra nguồn thực của biến trên chứng từ hoặc hồ sơ liên kết. Không thể dùng bố cục để bổ sung dữ liệu chưa nhập.
5. Với dòng sản phẩm lặp, đặt các cột cùng nhóm chi tiết trong cùng hàng mẫu hoặc dùng bảng gợi ý. Kiểm tra một chứng từ nhiều mặt hàng và có tên/mô tả dài. Báo giá có lựa chọn riêng **Bảng sản phẩm bán**, **Bảng sản phẩm quà tặng** và **Bảng sản phẩm kèm linh kiện**.

### Một số lỗi dễ nhầm khi trộn biến

- **Hợp đồng:** lấy nhóm khách/đối tác từ hồ sơ đã liên kết với đúng hợp đồng mua hoặc bán. Thông tin công ty, hồ sơ đối tác và dữ liệu nhập trên hợp đồng là các nguồn khác nhau.
- **Báo giá:** **Đơn giá của 1 sản phẩm sau khi đã chiết khấu và cộng thuế VAT** dùng thành tiền dòng chia số lượng. Không thay cột đơn giá ban đầu bằng biến này nếu muốn trình bày giá trước chiết khấu và thuế. Biến mô tả đúng của dòng báo giá xử lý giữ chỗ xuống dòng; kiểm tra vùng chứa khi PDF khác mong muốn.
- **Phiếu kho:** chọn mẫu theo đơn hàng hoặc theo sản phẩm phù hợp với nguồn phiếu. Không kỳ vọng nhóm dữ liệu đơn hàng có sẵn trên phiếu không liên kết một đơn.
- **Phiếu thu/chi:** có mẫu phiếu thường và mẫu phiếu đơn hàng. Biến thuộc hồ sơ khách trong luồng mẫu tùy chỉnh có thể trống trên phiếu không liên kết đơn; chọn các trường của chính phiếu để hiển thị thông tin phù hợp.

## Xem trước, in chính và số bản

- Bấm **In** trực tiếp dùng mẫu mặc định của đúng loại chứng từ; nếu không tìm được mẫu mặc định, báo giá hoặc hợp đồng dùng bản in chuẩn. Vị trí đầu danh sách không phải dấu mặc định.
- Bấm **mũi tên cạnh In** để thấy danh sách mẫu đang dùng của loại chứng từ. Trong danh sách, dùng **Xem trước** ngay cạnh tên mẫu để dựng một bản PDF theo mẫu đó. Không gửi cho khách, không đổi trạng thái chứng từ hoặc mẫu mặc định. Muốn in nhiều bản, chọn tên mẫu hoặc nhấn **In** ở bảng xem trước rồi nhập số bản từ 1.
- Nếu không thấy mẫu hợp đồng, kiểm tra đúng tab mua/bán và mẫu có ở trạng thái **Đang sử dụng** hay không. Mẫu **Đã xóa** có thể được đưa về dùng qua thao tác **Khôi phục** nếu có quyền; khôi phục không phải nhân bản. Kiểm tra dấu mặc định lại trước khi in chính thức.
- Khi mẫu không quy định giấy riêng, luồng dựng PDF tùy chỉnh mặc định **A4**, hướng **dọc**. Đối chiếu PDF xem trước (số trang, lề, hàng dài) trước khi chỉnh thiết lập máy in.
- Luồng in hàng loạt đã rà dành cho **đơn bán và đơn mua**. Hệ thống in từng đơn rồi gộp thành PDF, không trộn các đơn thành một chứng từ. Với báo giá/hợp đồng, hướng dẫn này áp dụng mỗi lần cho chứng từ đang mở.
- Bản đã đối chiếu giới hạn **40 mẫu lưu theo từng loại**; số mẫu đã xóa mềm vẫn được tính. Không xóa hàng loạt để thử tăng số chỗ trống. Nếu chạm giới hạn, xem xét mẫu hiện có và nhờ hỗ trợ xác nhận.

## Chọn PDF hay Excel để đối chiếu

| Nhu cầu | Thao tác và cách kiểm tra |
|---|---|
| Kiểm tra bố cục hoặc chuẩn bị bản trình bày | **Xem trước/In**. Đối chiếu tên hai bên, mã chứng từ, từng dòng hàng, chiết khấu/thuế/phí, tổng cuối và trang cuối. |
| Tải số liệu một báo giá hoặc hợp đồng | **Tải Excel** ở màn chi tiết. Mẫu PDF không điều khiển cột Excel. Nếu báo không có quyền, kiểm tra quyền xuất của loại chứng từ, không chỉ quyền In. |
| Tổng hợp nhiều chứng từ | Tải từ **màn danh sách** với đúng bộ lọc và kiểu xuất. Bản có chi tiết sản phẩm có thể nhiều dòng cho cùng mã chứng từ. |
| So số của một báo giá | Excel chi tiết có thể có dòng linh kiện và dòng quà tặng giá 0. **Tổng thành tiền** cộng thành tiền các dòng bán; **Tổng cộng** là giá trị tổng đã lưu của báo giá. So từng khoản vận chuyển, chiết khấu, VAT, lắp đặt trước khi kết luận lệch. |

Nếu một chứng từ in thử khác bản Excel, trước hết xác định đang kiểm tra cùng mã chứng từ, cùng nguồn trường và đúng mẫu. Chưa chạy kết xuất trên hệ thống đang vận hành; không dùng dữ liệu khách thật để chia sẻ ảnh kiểm thử.
