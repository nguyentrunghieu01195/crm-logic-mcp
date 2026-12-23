# Hướng dẫn kết nối và đối soát KiotViet Salon

KiotViet Salon là kết nối riêng với KiotViet bán lẻ, lấy khách hàng và đơn từ hệ thống Salon.

## Cài đặt từ đầu

1. Người có quyền quản trị vào **Cài đặt → Tích hợp → Tích hợp phần mềm khác → KiotViet Salon**.
2. Chuẩn bị thông tin do nhà cung cấp cấp. Điền trực tiếp vào ba trường bắt buộc **Tên cửa hàng**, **Mã bảo mật**, **ClientId**, không chia sẻ thông tin kết nối trong chat.
3. Nhấn **Kết nối**. Xác nhận trạng thái đã kết nối sau khi tải lại cấu hình; trạng thái này không chứng minh một hóa đơn đã vào CRM.
4. Khi đã kết nối, trường cấu hình được khóa. Muốn thay đổi cửa hàng, lên kế hoạch đối soát rồi ngắt và kết nối lại. Ngắt kết nối không phải lệnh xóa dữ liệu đã tạo.

## Luồng dữ liệu và thời gian

Lịch lấy hóa đơn mặc định là 23:59 theo giờ hệ thống cho ngày hiện tại. Luồng xử lý riêng chạy theo lịch ba phút, tối đa 50 yêu cầu chưa xử lý mỗi lượt. Đây là lịch cấu hình chứ không phải cam kết thời gian hoàn tất hay bảo đảm nhập toàn bộ hóa đơn lịch sử.

- Nguồn khách hàng và nguồn đơn KiotVietSalon được tìm hoặc tạo lúc có dữ liệu xử lý.
- Mã khách đã có: dùng hồ sơ hiện hữu. Khách mới có thể nhận tên, điện thoại, địa chỉ, email, ghi chú, mã số thuế, ngày sinh và loại khách lấy từ nhóm Salon; tạo liên hệ kèm theo khi lập hồ sơ mới.
- Mã sản phẩm đã có: dùng sản phẩm hiện hữu. Mã chưa có: tạo sản phẩm từ mã, tên và giá của dòng hóa đơn.
- Mã đơn đã có: không lập thêm hoặc sửa đơn trong nhánh nhập này. Không giả định sửa hóa đơn bên Salon sẽ sửa đơn đã tạo.
- Dòng giảm giá: tiền giảm = mức giảm một đơn vị × số lượng; tỷ lệ giảm = mức giảm một đơn vị / đơn giá dương × 100; thành tiền = số lượng × đơn giá − tiền giảm. Dòng có tỷ lệ giảm trên 100% dừng luồng tạo đơn.
- Cấp hóa đơn: giá trị gốc chuyển từ tổng tiền hóa đơn cộng khoản giảm cấp hóa đơn. Kiểm tra riêng chi tiết tiền và không tự suy về thuế, phí.

## Kiểm tra kết quả

Chọn một hóa đơn hợp lệ bên Salon, so mã và ngày đơn trên Getfly, đối chiếu nguồn, hồ sơ khách, sản phẩm, số lượng và giá trị. Với dữ liệu theo lô, đối chiếu danh sách mã thay vì chỉ đếm kết nối hoặc tổng yêu cầu. Kiểm tra mã đã tồn tại và các dòng có mức giảm bất thường nếu thiếu đơn; chưa có căn cứ hứa xử lý lại tự động.

Phần chọn trạng thái vận đơn chưa xuất hiện trên màn Salon đã rà; không hướng dẫn theo màn KiotViet thường. Kho chưa xác minh toàn bộ xử lý hủy, trả hàng, thanh toán, tồn kho, chuyển cấu hình, lịch sử nhập hoặc hành vi trên môi trường thực tế.
