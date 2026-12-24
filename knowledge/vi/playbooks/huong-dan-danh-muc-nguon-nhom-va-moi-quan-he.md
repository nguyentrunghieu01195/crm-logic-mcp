# Đối soát danh mục CRM: nguồn, nhóm và mối quan hệ

## Nguồn khách hàng và nhóm khách

Trong Cấu hình hệ thống → CRM → Khách hàng, sử dụng thẻ danh mục Nhóm khách hàng và Nguồn khách hàng. Tên và mã cần được kiểm tra trước khi lưu. Ô mã tự sinh không nhập riêng; Nguồn khách hàng chuyển tên về chữ thường khi tạo mã.

Danh sách nguồn và nhóm có cây lồng nhau. Khi tìm một nguồn con, nếu cha không có trong kết quả, cây có thể hiện nguồn con ở cấp ngoài cùng. Đây chưa phải thay đổi cấu trúc thật. Xóa từ khóa và nhấn Enter để kiểm tra toàn bộ cây hoặc mở form xem nguồn cha. Từ khóa cũ có thể vẫn được áp dụng khi chuyển giữa Đang dùng và Đã xóa.

Kéo dòng cấp ngoài cùng để đổi thứ tự nhánh; các con vẫn gắn với cha. Muốn đổi nguồn cha, dùng form sửa. Trước khi kéo, xóa bộ lọc tìm và kiểm tra các nhánh con. Đối với nhóm khách, thu/mở cha đặt lại trạng thái mở của các tầng con; xem tiếp bằng cách mở từng nhóm, không phải khôi phục dữ liệu. Bảng nguồn khách có cột định danh nguồn, không phải số thứ tự dòng.

## Nguồn đơn hàng

Trong cấu hình CRM → Đơn hàng, danh mục nguồn đơn là bảng phẳng với tên, mã tự sinh và thứ tự. Không có ô chọn nguồn cha như nguồn khách. Mã tự sinh trên form nguồn đơn không có bước chuyển chữ thường như nguồn khách. Kiểm tra mã trước khi lưu; không suy ra quy tắc so trùng giữa các danh mục giống nhau.

## Mối quan hệ khách hàng

Form thêm mới điền sẵn 30 ngày ưu tiên chăm sóc. Điều chỉnh theo nghiệp vụ, không dùng mặc định làm quy tắc chung. Bộ lọc nhắc chăm sóc theo mối quan hệ chỉ dùng quan hệ đang có hiệu lực với số ngày >0, so với lần hoạt động cuối của khách thuộc quan hệ đó. Khách không có mối quan hệ phù hợp không tự lọt nhắc theo cách này. Không khẳng định đây là toàn bộ cơ chế email/thông báo nhắc việc.

Ở bảng danh mục Đang dùng, có thể sửa màu trực tiếp, không cần sửa toàn bộ form; nhóm Đã xóa không cho chỉnh màu trên bảng. Kéo thả thay thứ tự danh sách và tự gửi cập nhật khi thả hợp lệ. Xóa từ khóa trước khi sắp xếp và tải lại để kiểm tra kết quả. Sắp thứ tự danh mục không tự đổi mối quan hệ hồ sơ.

Các màn phụ thuộc phân hệ và quyền được cấp. Không thực hiện thao tác lên dữ liệu thật trong rà soát này.
