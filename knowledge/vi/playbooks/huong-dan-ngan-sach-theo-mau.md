# Dựng, sao chép và đề nghị thay đổi hạng mục ngân sách

## Tạo ngân sách theo mẫu hoặc từ kỳ cũ

1. Tại **Tài chính → Ngân sách**, người có quyền thêm mở khung **Thêm ngân sách**. Nhập tên, số tiền, kỳ bắt đầu/kết thúc và người quản lý.
2. Bật **Tạo danh sách danh mục theo template** nếu cần cây mẫu chung. Tên, mã và cấu trúc mẫu còn hiệu lực được dùng, chi phí đề nghị ban đầu bằng 0. Không bật thì không nạp cây mẫu bằng luồng này. Khi sửa thông tin chung, không có ô nạp lại template.
3. Muốn lấy cấu trúc của kỳ trước, mở chi tiết ngân sách nguồn và bấm **Sao chép** nếu được phép. Nhập thông tin kỳ mới, bấm **Cập nhật**. Đây là lối lập ngân sách mới từ cây hạng mục nguồn, không sửa nguồn. Tên/mã/cấp bậc và chi phí hiện tại của nguồn được dùng làm đề nghị ở bản mới; không sao chép bản đề nghị chưa duyệt hoặc nhật ký, chứng từ, tài liệu theo lối này. Đối chiếu lại số tiền được giao và cột Hiện tại/Thay đổi trước khi duyệt.

## Điều chỉnh danh mục

- Trong chi tiết mở **Đề nghị thay đổi**. Thêm danh mục tạo mục cấp gốc, dấu cộng ở dòng tạo mục con. Mục mới có tên/mã trống và số tiền ban đầu bằng 0. Nhập đủ tên/mã cho mọi dòng, kể cả nhánh thu gọn.
- Cột chi phí hiện tại không nhập trực tiếp trong chế độ này. Nếu Thay đổi bằng 0 nhưng có mức hiện tại, màn gợi ý mức hiện tại cho bản đề nghị. Dòng có đề nghị khác 0 giữ giá trị đó.
- Giá trị Thay đổi của dòng có con tính từ tổng các con trực tiếp; con có nhánh được tính từ dưới lên. Không nhập chi phí riêng trên mục cha.
- Xóa một dòng cha khỏi bản đang sửa làm mất cả nhánh trên bản đề nghị. So kỹ các mục và liên kết chứng từ trước khi bấm **Hoàn thành**. Nút **Hủy** ở chế độ sửa bỏ bản sửa chưa lưu và trở về cây đã tải, không xóa ngân sách hoặc hoàn tác lần lưu đã thành công.

## Đối soát

Sau khi lưu, mở lại chi tiết, so mã hạng mục, số tiền đề nghị và mức hiện tại; đề nghị không thay cho duyệt. Người đủ quyền cần kiểm tra tổng dự kiến không vượt số tiền ngân sách trước khi duyệt. Đối soát giá trị thực hiện và chứng từ liên quan theo đúng kỳ; không coi sao chép mẫu là sao chép phát sinh. Chưa kiểm thử tenant thực, chưa xác minh toàn bộ hành vi lưu lịch sử khi xóa nhánh.
