# Getfly v6: bảo hiểm, phúc lợi, khen thưởng và tạm ứng lương

Hướng dẫn này mô tả thao tác và phép tính nội bộ của Getfly. Không dùng các ví dụ để xác định nghĩa vụ đóng bảo hiểm, mức thuế hoặc quy định chi trả. Không có dữ liệu nhân viên thật nào được sử dụng để minh họa.

## Bảo hiểm: lập báo cáo và kiểm tra gợi ý

1. Trong **Nhân sự**, mở danh sách báo cáo bảo hiểm, chọn mẫu và đúng tháng/năm. Mẫu mới dùng bốn nhóm **Không đổi**, **Báo tăng**, **Báo giảm**, **Thay đổi lương**. Không đổi loại mẫu bằng cách sửa một báo cáo đã có. Mẫu mới mặc định người lập là người duyệt nếu không chỉ định người khác.
2. Đối chiếu cảnh báo với hồ sơ nhân sự. Hết hợp đồng nhưng chưa có hợp đồng mới không tự thành Báo giảm. Người đi làm lại có thể được gợi ý Báo tăng dù hợp đồng cũ còn hiệu lực. Mỗi nhân sự chỉ thuộc một nhóm trong một báo cáo; muốn chuyển nhóm, bỏ dòng cũ rồi thêm ở nhóm đúng.
3. Kiểm tra mức lương đóng và cấu hình tỷ lệ bao phủ trọn tháng, riêng cho người lao động và doanh nghiệp. Gợi ý lấy mức lương đóng nhân tổng tỷ lệ của từng bên và làm tròn sau cùng. Nếu thiếu cấu hình, phần gợi ý bên đó có thể bằng 0; khi chỉnh lương trên dòng cũ mà tỷ lệ là 0, giao diện giữ số tiền đã nhập. Không hiểu số 0 trên màn là không còn nghĩa vụ.
4. Khi đối chiếu đầu trang, **Tham gia tháng này** gồm Không đổi, Báo tăng và Thay đổi lương; **Đang làm việc** ở chính báo cáo này chỉ gồm Không đổi và Thay đổi lương. Ô tìm kiếm chỉ thu hẹp dòng hiển thị, không tính lại tổng của cả báo cáo. Xác nhận đúng báo cáo đã lưu và trạng thái duyệt trước khi dùng số để tổng hợp.

## Phúc lợi: phân biệt bản ghi với tiền thực chi

Trong **Nhân sự → Lương thưởng → Phúc lợi**, chuẩn bị tên chương trình, phòng ban, chức vụ, khoảng thời gian thực hiện và tổng chi phí thực tế. Ngày kết thúc không được trước ngày bắt đầu. **Tổng chi phí thực tế** là số cho cả bản ghi do người dùng nhập, không tự nhân theo số người hoặc chia cho nhân viên.

Bản ghi có các trạng thái Lên kế hoạch, Đang thực hiện, Đã hoàn thành, Hủy bỏ và Tạm dừng. Tạm dừng không xóa hồ sơ hay chi phí đã nhập. Nếu không thấy bản ghi, tìm theo tên chương trình rồi mở chi tiết; đừng dùng nội dung ghi chú làm từ khóa thay thế. Trạng thái quản lý chương trình không chứng minh đã chi tiền cho từng người.

## Khen thưởng: kiểm tra đối tượng, cách chia và lịch sử ban hành

- Với **Cá nhân**, kiểm tra mỗi người chỉ xuất hiện một dòng và tài khoản liên kết đúng hồ sơ nhân sự. Hai tài khoản gắn cùng một hồ sơ vẫn là trùng. Đổi giữa Cá nhân và Tập thể sẽ làm biểu mẫu bỏ danh sách đang chọn.
- Với **Tập thể**, chọn đúng phòng ban trực tiếp, không giả định chọn phòng cha sẽ gồm cả phòng con. Khai tiền cho từng phòng. Chia đều là chia số của từng phòng cho những người được chọn trong phòng, không chia bình quân cả phiếu.
- **Chia đều** yêu cầu kết quả chính xác trong giới hạn sáu chữ số thập phân. Ví dụ 1 triệu cho 3 người sẽ không chia đều được trong giới hạn này. Nếu giữ tổng tiền, chuyển sang chia tùy chỉnh và nhập các phần cộng đúng tổng. Nếu tùy chỉnh theo phòng, kiểm tra cả tổng tiền từng người trong phòng lẫn tổng của các phòng trên phiếu.
- Khi Ban hành, kiểm tra kỳ lương hoặc ngày chi đang áp dụng. Nếu người duyệt cuối đổi mốc, xem lịch sử hoạt động để đối chiếu mốc cũ và mới. Đã ban hành không thay cho bằng chứng đã thanh toán.

## Tạm ứng: đối chiếu số ứng, lịch hoàn và trạng thái từng kỳ

1. Chọn Ngày tạm ứng. Lương chính thức dùng làm nền trong luồng phiếu này được lấy theo tháng của ngày ứng và hợp đồng phù hợp. Không dùng lương tháng hoàn ứng để thay nền tính tỷ lệ của phiếu.
2. Nếu nhập theo phần trăm, phần trăm ở dòng hoàn ứng nhân với lương chính thức, không nhân số tiền đã ứng. Ví dụ ứng 3 triệu, lương 10 triệu, hoàn 10% thì số dòng là 1 triệu. Tổng các kỳ phải khớp số ứng. Mỗi tháng chỉ có một dòng trong cùng phiếu và không chọn tháng đã qua.
3. Kiểm tra trạng thái của từng kỳ. **Đã duyệt** chưa phải **Hoàn thành**; chỉ các dòng Hoàn thành được cộng vào tổng đã hoàn trong chi tiết. Dòng hoàn thành không sửa lại tháng. Nếu không sửa được thông tin của người khác, kiểm tra riêng quyền sửa và quyền xem tất cả phiếu.
4. Khi đối chiếu, ghi mã phiếu, ngày ứng, cơ sở tính phần trăm, tháng hoàn, số tiền từng dòng và trạng thái. Không dùng trạng thái duyệt để kết luận tiền đã chuyển hay đã được thu lại.

Phạm vi xác nhận: nguồn ứng dụng v6 đã đối chiếu, không xác nhận hoạt động trên mọi bản triển khai. Không suy chỉ tiêu trung gian hoặc việc duyệt hồ sơ thay cho chứng từ chi trả.

## Báo cáo bảo hiểm mẫu mới: phân nhóm lịch sử và chỉnh dòng
- Đối chiếu hợp đồng chính thức ở mốc cuối tháng trước và hợp đồng giao tháng báo cáo, cùng sự kiện nghỉ việc/đi làm lại được xét theo kỳ. Hết hạn ở giữa tháng vẫn có thể xếp Không đổi khi lương ở hai mốc bằng nhau và không thuộc nhánh ưu tiên khác. Cảnh báo thiếu hợp đồng gia hạn không có nghĩa mọi dòng tự sang Báo giảm. Không dùng phân nhóm báo cáo để suy bộ tính lương.
- Khoảng hiệu lực hợp đồng, sự kiện trạng thái lịch sử và thông tin hồ sơ hiện tại là các nguồn khác nhau. Kiểm tra đúng kỳ, loại sự kiện và mốc hợp đồng trước khi chốt dự đoán; với trường hợp thiếu lịch sử chưa thể khẳng định toàn bộ phân nhóm.
- Ở màn chỉnh dòng, đối soát giá trị cũ/mới, tỷ lệ và số tiền đã nhập lưu. Chỉ khi sửa mức lương đóng thì nhánh tính lại của báo cáo áp dụng theo tỷ lệ; tỷ lệ 0 giữ số đang có, báo giảm không có khoản tiền đóng trong nhánh này. Danh sách đã lưu và tỷ lệ cấu hình được đọc riêng; không mặc định mở báo cáo sẽ ghi đè tất cả số cũ. Rà các dòng còn mở sửa trước khi lưu cả bảng. Không khẳng định chức năng xuất mẫu mới khi chưa xác minh.
