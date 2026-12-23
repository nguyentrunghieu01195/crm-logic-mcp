# Đối soát cuộc gọi theo nhà cung cấp tổng đài

Kiểm tra riêng **kết nối của công ty**, **máy lẻ của nhân viên**, **dòng nhật ký** và **tệp ghi âm**. Một mục đúng không chứng minh ba mục còn lại đã có.

## Bắt đầu từ đúng nhà cung cấp

1. Vào **Cài đặt → Tích hợp → Tích hợp tổng đài**. Chọn đúng ô **CLOUDFONE**, **Stringee**, **MIPBX** (tên ô của MITEK), **OnCall CX** hoặc **OmiCall**. Màn này cho phép nhiều hãng cùng hoạt động. Khi lưu lại cấu hình, kiểm tra công tắc **Kết nối** của đúng hãng, vì lưu có thể bật lại cấu hình đó.
2. Nếu cần gán người nghe hoặc gọi, kiểm tra mục cấu hình máy lẻ theo hãng trong phần sửa người dùng. Máy lẻ của một hãng không tự dùng cho hãng khác. Quyền sửa tích hợp khác quyền xem nhật ký.
3. Sau khi có cuộc gọi cần đối soát, mở **Nhật ký tổng đài**. Ghi lại thời điểm, chiều gọi, máy lẻ, số bên còn lại, trạng thái và việc có bản ghi. Đối chiếu từng thông tin với cùng cuộc bên nhà cung cấp. Thông báo lúc đổ chuông không thay cho dòng tổng kết cuộc gọi.

## Cách đọc theo từng hãng

| Hãng | Cần đối chiếu |
| --- | --- |
| **Stringee** | Nhánh lịch sử đã kiểm tra dựa vào trạng thái ghi âm để phân nhóm nghe máy. Cuộc có ghi âm tính từ lúc nghe đến lúc kết thúc, không tính chờ. Nếu không phát được bản ghi, kiểm tra hãng còn kết nối và bản ghi còn ở nguồn. |
| **CloudFone** | Kết quả trả lời và tệp ghi âm là hai thông tin riêng; đã nghe không đồng nghĩa có tệp. Thiếu chiều gọi có thể làm một dòng không được nhập. Tách số đầu đài, số của bên còn lại và máy lẻ khi tìm. |
| **MITEK / MIPBX** | Dùng cột số giây đàm thoại của hãng để so thời lượng, không dùng tổng giờ chờ cộng giờ nói. Thông báo gọi đến và lịch sử tra khách từ các vị trí lưu số khác nhau; kiểm cả số trên hồ sơ và số người liên hệ nếu tên bị lệch. |
| **OnCall CX** | Giờ bắt đầu được đổi sang giờ Việt Nam. Mốc nghe máy quyết định trạng thái và bắt đầu tính thời lượng nói chuyện. Khi hãng gửi lại cùng một phiên, kiểm tra dòng cũ trước vì nhánh đồng bộ có thể cập nhật dòng đó. |
| **OmiCall** | Trong nhánh nhận kết quả đã kiểm tra, trạng thái nghe máy cần có kết quả trả lời và thông tin bản ghi. Khi chưa gắn khách, kiểm số điện thoại văn phòng trên hồ sơ trước. |

## Khi cần lấy bù nhật ký

- Với tài khoản có quyền tạo bản ghi tổng đài, mở **Cài đặt → Công cụ → Reset log cuộc gọi**. Chọn hãng có trong danh sách và đúng giờ bắt đầu/kết thúc. CloudFone và MITEK có trong danh mục công cụ đã kiểm tra nếu có cấu hình tương ứng; Stringee có màn tích hợp nhưng không có trong danh mục công cụ trên giao diện này.
- Nếu chỉ lấy bổ sung, để **Xóa logs cũ** tắt. Tùy chọn này có thể thay thế những bản ghi cũ tương ứng với dữ liệu tải về, không dùng làm bước mặc định để chẩn đoán.
- Sau khi hoàn tất, mở nhật ký và lọc lại đúng khoảng giờ. Thông báo thành công không phải số dòng đã thêm; nếu lượt lấy bù gián đoạn, một phần cuộc có thể đã lưu. Đối chiếu trước khi chạy lại. Với một hãng không xuất hiện trong công cụ hoặc bản ghi không có ở nguồn, chuyển cho quản trị hoặc bộ phận hỗ trợ để kiểm tra đúng kết nối.

Không suy ra thời gian cập nhật, thời hạn lưu ghi âm hay quy tắc trạng thái của một hãng từ hãng khác. Các bước này không xác nhận dịch vụ đang hoạt động trên tài khoản cụ thể.

Xem thêm [Đa kênh, tổng đài, tích hợp, đi tuyến và bảo mật tài khoản](14-da-kenh-tong-dai-tich-hop-di-tuyen-bao-mat.md) cho quyền và cách đọc số liệu tổng quan.
