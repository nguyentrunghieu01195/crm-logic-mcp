# Đối soát tích hợp Subiz, Insider và BlueSea

## Chọn đúng nơi cấu hình

| Nhu cầu | Nơi bắt đầu | Kiểm tra gì sau khi lưu |
| --- | --- | --- |
| Nhận thông tin khách từ Subiz | Cài đặt → Tích hợp → Tích hợp phần mềm khác → Subiz | Đối chiếu Mối quan hệ, Người phụ trách và mã khách từ nguồn; mở chính hồ sơ đã tạo hoặc cập nhật. |
| Nhận thông tin khách hoặc gửi thay đổi mối quan hệ cho Insider | Cài đặt → Tích hợp → Tích hợp phần mềm khác → Insider | Kiểm tra đúng chiều, trạng thái kích hoạt và hồ sơ ở bên nhận. Với chiều ra, đối chiếu cả Tên sự kiện. |
| Gửi SMS qua BlueSea | Cài đặt → Tích hợp → Tích hợp SMS Marketing → BlueSea | Kiểm tra đúng nhà cung cấp SMS và kết quả gửi của tin được phép kiểm tra. |
| Quản trị cuộc gọi BlueSea V2 | Xác nhận lối vào và cấu hình gọi của môi trường với quản trị viên | Không suy từ thẻ SMS BlueSea hay từ sự hiện diện của một màn hình ở phiên bản khác. |

Xem hoặc lưu cấu hình Subiz, Insider và cấu hình cuộc gọi BlueSea V2 được kiểm tra quyền Truy cập quản trị. Quyền làm việc với khách hàng, Marketing hoặc Tổng đài không thay quyền này. Không chép thông tin xác thực, số điện thoại khách thật hay nội dung cuộc gọi vào phiếu hỗ trợ.

## Subiz: đối chiếu giai đoạn, người phụ trách và hồ sơ

1. Ở bảng **Mối quan hệ**, ánh xạ nhãn giai đoạn Subiz đang dùng sang Mối quan hệ Getfly. Sáu nhãn có căn cứ trong luồng đã rà: Đã theo dõi, Tiềm năng, Dùng thử, Chất lượng, Cơ hội và Khách hàng. Không coi hai nhãn trông gần giống là tự khớp.
2. Ở bảng **Người phụ trách**, ghép mã nhân viên Subiz với tài khoản Getfly. Tên hiển thị không dùng thay mã. Nếu không ghép được người sở hữu, luồng thử người đầu tiên trong danh sách phụ trách khách tiềm năng mà Subiz gửi; người này cũng phải được khai báo đối chiếu.
3. Khi kiểm tra khách chưa về, rà thông tin của lần thay đổi ở nguồn: tên, số điện thoại, thư điện tử, mã nhận diện khách, giai đoạn và người phụ trách. Hai mục cuối phải chuyển được thành giá trị Getfly. Kiểm tra đúng dòng còn hiệu lực; bỏ dòng trống chưa dùng khỏi bảng thay vì để thiếu một vế.
4. Hồ sơ Getfly còn hiệu lực, được nhận ra theo mã định danh khách của nguồn Subiz, đi qua nhánh cập nhật. Nếu chưa có hồ sơ phù hợp, hệ thống thử tạo mới. So mã nguồn, số hồ sơ và các trường đã ghi; không coi tên trùng là đã khớp.
5. Nút Cập nhật lưu cấu hình. Kết quả lưu không chứng minh đã nhận, tạo hoặc cập nhật hồ sơ. Cách đối soát an toàn là kiểm tra một tình huống thử được cấp phép ở nguồn và xem chính hồ sơ đích, không gửi đi gửi lại khách thật để thử.
6. Luồng thông báo tạo hoặc cập nhật đơn Subiz được rà có bước chuẩn bị thông tin, nhưng chưa có bước lưu đơn bán Getfly. Không tìm đơn theo tên khách rồi kết luận đã đồng bộ; phải có mã đơn bán Getfly để xác nhận.

## Insider: tách chiều nhận và chiều gửi

**Chiều nhận từ Insider.** Bảng đối chiếu thông thường nối tên trường bên Insider với trường Khách hàng Getfly. Nộp đủ hai vế của từng dòng và dùng đúng bảng. Khi chưa kích hoạt, luồng không xử lý dữ liệu khách. Khi kích hoạt, phải có cả điện thoại và thư điện tử sau ánh xạ. Hệ thống tìm hồ sơ khách còn hiệu lực khớp cả hai thông tin; nếu không có hồ sơ như vậy thì thử tạo mới, không mặc định ghi đè khi chỉ trùng một thông tin. Hồ sơ tạo mới qua nhánh này được bổ sung nguồn Insider. Trường không có ở dữ liệu nhận vào không được lấy để điền qua bảng ánh xạ đó.

**Chiều gửi từ Getfly.** Luồng đã xác minh gắn với thay đổi Mối quan hệ khách hàng. Tên sự kiện, trạng thái kết nối/kích hoạt và ít nhất một dòng đối chiếu chiều gửi là các điều kiện riêng; lưu thông tin ở bảng chiều nhận không thay được cho chúng. Nếu đối chiếu trường Mối quan hệ và nhận ra mục danh mục, hệ thống dùng tên Mối quan hệ. Không mặc định mọi sửa đổi hồ sơ đều gửi một sự kiện ra ngoài.

Khi điều tra không thấy sự kiện, ưu tiên kiểm tra đúng hồ sơ, Đã kích hoạt, Tên sự kiện, ánh xạ chiều gửi và thông tin nhận diện của khách. So thời điểm đổi Mối quan hệ với sự kiện hiển thị phía đích. Không coi việc lưu hồ sơ thành công là xác nhận rằng hệ thống kia đã nhận. Chưa có đủ bằng chứng để coi hai chiều là đồng bộ đầy đủ mọi trường, hoặc khẳng định thời gian cập nhật và cơ chế gửi lại giống nhau trong mọi môi trường.

## BlueSea: tách SMS, cuộc gọi ra và phòng nội bộ

- BlueSea được liệt kê ở SMS Marketing. Cấu hình cuộc gọi BlueSea V2 có mục người nhận, lựa chọn ghi âm và trạng thái kết nối riêng. Danh sách Tích hợp phần mềm khác đã rà không hiển thị thẻ cuộc gọi BlueSea. Vì vậy, nếu chỉ thấy BlueSea ở SMS, cần hỏi quản trị hoặc hỗ trợ về tính năng gọi đang bật tại môi trường; không dùng một đường dẫn kỹ thuật thay cho menu và quyền.
- Với cuộc gọi ra, kiểm tra đúng số trên hồ sơ Khách hàng hoặc Liên hệ được chọn. Có số ở hồ sơ cha không chứng minh liên hệ có số. Lựa chọn ghi âm của luồng gọi ra là cài đặt riêng, không suy sang phòng gọi nội bộ. Chỉ kiểm tra ghi âm nếu việc ghi âm và truy cập bản ghi được phép.
- Lịch sử cá nhân BlueSea V2 trong luồng đã rà dùng để đối chiếu cuộc gọi nhỡ hoặc đã kết thúc. Một cuộc gọi đang chờ hoặc đang nói không nhất thiết hiện ở danh sách này. Đối chiếu đúng tài khoản và thời điểm sau khi kết thúc.
- Gửi SMS cũng là luồng riêng. Kiểm tra trạng thái của đúng tin đã gửi và nhà cung cấp được chọn; không dùng nhật ký cuộc gọi để xác minh tin nhắn.

## Khi nên yêu cầu hỗ trợ

Gửi mốc thời gian, hướng dữ liệu, tên tính năng, trạng thái quan sát được và mã hồ sơ hoặc mã chứng từ được phép chia sẻ. Không gửi dữ liệu nhận diện thật ngoài phạm vi cần thiết. Các trường hợp đáng rà tiếp: thông báo đơn Subiz đã tới nhưng không có đơn bán, phía Insider không thấy sự kiện đổi mối quan hệ mặc dù đã cấu hình chiều gửi, hoặc môi trường hiển thị SMS BlueSea nhưng cần bật riêng chức năng cuộc gọi.
