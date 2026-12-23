# Ecount: gửi khách hàng, sản phẩm và đơn bán từ Getfly

## Đơn không sang Ecount
Kiểm tra kết nối đang hoạt động, mã đơn, hồ sơ khách đã liên kết và trạng thái gửi đã chọn. Chờ duyệt và Đã duyệt là hai điều kiện gửi khác nhau. Gửi khách đi trước khi gửi đơn nếu lấy được hồ sơ khách; việc có khách ở Ecount chưa chứng minh đơn đã xuất hiện. Luồng kiểm tra mã mặt hàng tại Ecount và có thể thử gửi danh mục nếu chưa tìm thấy. Việc sửa đơn cũ không tự xác nhận một lượt đồng bộ lại.

## Kho, nhân viên và trường ghép
Kho lấy từ giá trị được chọn trong trường tùy chỉnh của đơn đã đặt cho Ecount, không lấy từ phiếu xuất. Nhân viên lấy theo người phụ trách và bảng ghép mã người dùng với Ecount. Tỷ giá cần một trường nhập văn bản hoặc số thuộc đơn hàng; loại tiền cần danh sách chọn một giá trị thuộc đơn hàng. Nếu chưa đặt trường loại tiền mà có tỷ giá dương, luồng dự phòng dùng USD. Đã đặt trường loại tiền mà chọn VNĐ hoặc chưa chọn mục hợp lệ thì không mặc định gửi USD.

## Giá, thuế và chiết khấu
Bảng ghép dòng mới được ưu tiên; chỉ khi chưa có bảng mới mới dùng các mục chiết khấu đã ghép trước đó. Luồng phân biệt giá trước giảm, sau giảm, có thuế và chưa thuế. Thuế ưu tiên lựa chọn trên đơn, sau đó mới dùng thuế mặc định dương khi không có lựa chọn phù hợp. Tách giá đã thuế bằng phép chia cho (100 + thuế suất) rồi nhân 100. Không xem một cột đã ghép là bảo đảm mọi cột Ecount dùng chung cách tính.

## Xem kết quả và tránh gửi lại khi chưa đối chiếu
Mở phần trao đổi trên đơn khi Ecount đã phản hồi. Nếu có kết quả, đối chiếu số phiếu và trạng thái từng dòng; lượt có cả dòng thành công và thất bại không phải thành công toàn phần. Không thấy bình luận chưa đủ để nói đơn chưa được gửi. Kiểm tra chứng từ ở cả hai bên trước khi xử lý lại; không chia sẻ thông tin xác thực khi nhờ hỗ trợ.
