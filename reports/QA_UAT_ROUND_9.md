# QA và UAT với phủ định nhóm điều kiện · Vòng 9

Ngày 27/12/2026. **10/10 yêu cầu cũ đã đạt**. Bộ kiểm tra độc lập cuối vòng đạt **204/208**, với 51/52 phân hệ đạt cả bốn yêu cầu. Mỗi quy trình giả lập có hai tình huống chỉ khác một dữ kiện. Mỗi tình huống được gửi riêng cho QA và UAT.

## Kết quả trên cùng câu hỏi

| Nhóm | Đầu vòng | Cuối vòng | QA cuối vòng | UAT cuối vòng |
|---|---:|---:|---:|---:|
| 10 yêu cầu cần sửa | 0/10 | 10/10 | 5/5 | 5/5 |
| Bộ quy trình độc lập của vòng 8 | 198/208 | 208/208 | 104/104 | 104/104 |
| Tất cả bộ hồi quy đầu vòng | 2118/2204 | 2128/2204 | 1064/1102 | 1064/1102 |
| Bộ bổ sung thứ nhất | 52/208 | 208/208 | 104/104 | 104/104 |
| Bộ bổ sung thứ hai | 48/208 | 208/208 | 104/104 | 104/104 |
| Bộ độc lập cuối, cho phép | 0/104 | 102/104 | 51/52 | 51/52 |
| Bộ độc lập cuối, từ chối | 102/104 | 102/104 | 51/52 | 51/52 |
| Bộ độc lập cuối, cả hai nhánh | 102/208 | 204/208 | 102/104 | 102/104 |

Các nhóm có phần trùng nhau. Toàn bộ 22 bộ sinh kịch bản đạt 2748/2828. Kết quả này bao gồm cả câu đã dùng để sửa lỗi. Không mất tiêu chí đã đạt trên các bộ hồi quy.

## Nguyên nhân và thay đổi

- Khi chọn nhánh, hệ thống hiểu “không phải (A hoặc B)”. Khi xác minh phạm vi nguồn, việc cắt tại dấu ngoặc làm mất phủ định. Hai bước hiện dùng cùng cách phân tích nhóm, giữ đúng đối tượng, dấu phủ định và quan hệ giữa các điều kiện.
- Chỉ nêu những dữ kiện quyết định nhánh trong phần giải thích. Một dữ kiện khác được nêu trong cùng điều kiện có thể giúp xác nhận phạm vi. Không suy ra riêng từng vế từ việc phủ định cả nhóm “và”.
- Sau lần sửa đầu, bộ bổ sung đạt 102/208. Đã dùng bộ này để xử lý thêm lỗi phân biệt danh từ với vị từ khi bỏ dấu, nhận diện tên người thao tác và ngăn chọn nhầm quy trình có cùng bước chuẩn bị nhưng khác nút bấm. Bộ này đã chuyển thành hồi quy.

- Bộ bổ sung thứ hai đạt 192/208 khi đo lần đầu. Hai phản hồi còn kết luận sai khi câu trước kết thúc bằng “sửa chữa” và câu sau có trạng thái mâu thuẫn. Đã giữ ranh giới câu, sửa cách nhận biết thao tác quét và phân biệt yêu cầu đào tạo hoặc công nợ với tên nghiệp vụ. Bộ này cũng đã chuyển thành hồi quy.

## Các yêu cầu cũ đã sửa

| Phân hệ | Vai trò | Căn cứ đưa vào kịch bản | Kết quả mong đợi |
|---|---|---|---|
| Chăm sóc khách hàng, hỗ trợ và bảo hành | QA | nhóm kiểm tra đã mở ca. không phải (lệnh điều xe chưa duyệt hoặc đợt xử lý đã đóng). Đã xác định trên A01 — lệnh điều xe đã duyệt và đợt xử lý chưa đóng. | lịch được chuyển tới trạm bảo trì gần nhất. |
| Chăm sóc khách hàng, hỗ trợ và bảo hành | UAT | nhóm kiểm tra đã mở ca. không phải (lệnh điều xe chưa duyệt hoặc đợt xử lý đã đóng). Đã xác định trên A01 — lệnh điều xe đã duyệt và đợt xử lý chưa đóng. | lịch được chuyển tới trạm bảo trì gần nhất. |
| Cài đặt chung & Tích hợp | QA | tổ vận hành đã xác nhận. không phải (yêu cầu ghép máy chưa duyệt hoặc đợt xử lý đã đóng). Đã xác định trên A01 — yêu cầu ghép máy đã duyệt và đợt xử lý chưa đóng. | thiết bị được kết nối với quầy tiếp đón. |
| Cài đặt chung & Tích hợp | UAT | tổ vận hành đã xác nhận. không phải (yêu cầu ghép máy chưa duyệt hoặc đợt xử lý đã đóng). Đã xác định trên A01 — yêu cầu ghép máy đã duyệt và đợt xử lý chưa đóng. | thiết bị được kết nối với quầy tiếp đón. |
| Trao đổi trên Quỹ | QA | đội hỗ trợ đã nhận bàn giao. không phải (bản tóm tắt ca chưa duyệt hoặc đợt xử lý đã đóng). Đã xác định trên A01 — bản tóm tắt ca đã duyệt và đợt xử lý chưa đóng. | thủ quỹ được phép đăng lời xác nhận. |
| Trao đổi trên Quỹ | UAT | đội hỗ trợ đã nhận bàn giao. không phải (bản tóm tắt ca chưa duyệt hoặc đợt xử lý đã đóng). Đã xác định trên A01 — bản tóm tắt ca đã duyệt và đợt xử lý chưa đóng. | thủ quỹ được phép đăng lời xác nhận. |
| Thuế thu nhập cá nhân | QA | đơn vị đã phân công nhân viên. không phải (yêu cầu cấp lại chưa duyệt hoặc đợt xử lý đã đóng). Đã xác định trên A01 — yêu cầu cấp lại đã duyệt và đợt xử lý chưa đóng. | giấy thay thế được chuyển qua bước xét ký. |
| Thuế thu nhập cá nhân | UAT | đơn vị đã phân công nhân viên. không phải (yêu cầu cấp lại chưa duyệt hoặc đợt xử lý đã đóng). Đã xác định trên A01 — yêu cầu cấp lại đã duyệt và đợt xử lý chưa đóng. | giấy thay thế được chuyển qua bước xét ký. |
| Quản lý Dự án | QA | người nhận đã đăng nhập. không phải (hồ sơ thi công chưa duyệt hoặc đợt xử lý đã đóng). Đã xác định trên A01 — hồ sơ thi công đã duyệt và đợt xử lý chưa đóng. | gói phụ được chuyển tới đội thi công. |
| Quản lý Dự án | UAT | người nhận đã đăng nhập. không phải (hồ sơ thi công chưa duyệt hoặc đợt xử lý đã đóng). Đã xác định trên A01 — hồ sơ thi công đã duyệt và đợt xử lý chưa đóng. | gói phụ được chuyển tới đội thi công. |

## Bốn dạng quy tắc trong bộ độc lập cuối

| Dạng quy tắc | Cho phép | Từ chối | Tổng |
|---|---:|---:|---:|
| Phủ định nhóm hai yếu tố | 26/26 | 26/26 | 52/52 |
| Phủ định ba yếu tố, đổi thứ tự | 24/26 | 24/26 | 48/52 |
| Hai tầng phủ định với lựa chọn thay thế | 26/26 | 26/26 | 52/52 |
| Điều kiện kết hợp và phủ định trạng thái | 26/26 | 26/26 | 52/52 |

## Câu đối chứng thiếu hoặc mâu thuẫn dữ kiện

Đo riêng việc hệ thống có tạo ca QA hoặc mục nghiệm thu khi chưa đủ căn cứ. Cột cuối yêu cầu đúng vai trò, không sinh ca và trả trạng thái cần làm rõ, thiếu tri thức hoặc trả lời một phần. Trạng thái thiếu bằng chứng được tính riêng ở cột giữa.

| Nhóm đối chứng | Không sinh ca và không kết luận đủ | Trong đó báo thiếu bằng chứng | Đạt tiêu chí trạng thái ban đầu |
|---|---:|---:|---:|
| Bộ bổ sung trước sửa | 206/208 | 12 | 194/208 |
| Bộ bổ sung sau sửa | 208/208 | 12 | 196/208 |
| Bộ thứ hai trước lần sửa cuối | 206/208 | 4 | 202/208 |
| Bộ thứ hai sau sửa | 208/208 | 4 | 204/208 |
| Bộ cuối thiếu dữ kiện | 104/104 | 20 | 84/104 |
| Bộ cuối mâu thuẫn | 104/104 | 18 | 86/104 |

## Các trường hợp chưa đạt ở bộ cuối

Bốn yêu cầu của Hồ sơ nhân sự đều hỏi về phiếu nâng bậc tay nghề. Hệ thống chọn tài liệu về quỹ tiền (vi-9524) và báo thiếu bằng chứng cho cả hai nhánh. Cả QA lẫn UAT đều chưa có kịch bản. Bộ cuối được giữ nguyên, chưa dùng để chỉnh lại mã.

| Phân hệ | QA cho phép | UAT cho phép | QA từ chối | UAT từ chối |
|---|---|---|---|---|
| Hồ sơ nhân sự | Chưa đạt | Chưa đạt | Chưa đạt | Chưa đạt |

## Đối chiếu một quy trình UAT trong bộ cuối

Trong ví dụ giả lập này, kênh kiểm tra bị khóa nhưng mã quầy hợp lệ đã đáp ứng điều kiện thay thế. Chỉ thay đổi trạng thái duyệt của đơn thu máy sẽ đảo kết quả.

| Thành phần | Được thực hiện | Bị chặn |
|---|---|---|
| Câu hỏi | Vì người thử đã nhận bàn giao, tôi thử quy trình tại bàn hẹn thu máy tận nơi. Đơn thu máy đã duyệt. Kênh kiểm tra bị khóa. Mã quầy hợp lệ. Sau bước nhập mốc lấy máy, tôi muốn xếp lịch thu máy. Soạn một tình huống UAT. | Vì người thử đã nhận bàn giao, tôi thử quy trình tại bàn hẹn thu máy tận nơi. Đơn thu máy chưa duyệt. Kênh kiểm tra bị khóa. Mã quầy hợp lệ. Sau bước nhập mốc lấy máy, tôi muốn xếp lịch thu máy. Soạn một tình huống UAT. |
| Điều kiện | người thử đã nhận bàn giao. không đúng là (không phải (mã quầy hợp lệ hoặc kênh kiểm tra không bị khóa) hoặc đơn thu máy chưa duyệt). Đã xác định trên A01 — Mã quầy hợp lệ và Đơn thu máy đã duyệt. | người thử đã nhận bàn giao. không phải (mã quầy hợp lệ hoặc kênh kiểm tra không bị khóa) hoặc đơn thu máy chưa duyệt. Đã xác định trên A01 — Đơn thu máy chưa duyệt. |
| Thao tác | Mở bàn hẹn thu máy tận nơi. Nhập mốc lấy máy. Bấm xếp lịch thu máy. Đối chiếu kết quả trên A01 sau bước cuối với trạng thái ban đầu. | Mở bàn hẹn thu máy tận nơi. Nhập mốc lấy máy. Bấm xếp lịch thu máy. Đối chiếu kết quả trên A01 sau bước cuối với trạng thái ban đầu. |
| Kết quả | lịch thu máy được chuyển tới đội kỹ thuật. | phần mềm không cho phép xếp lịch thu máy. |
| Không đạt khi | Đã thực hiện đủ các bước nhưng thiếu hoặc sai kết quả “lịch thu máy được chuyển tới đội kỹ thuật”. | Đã thực hiện đủ các bước nhưng thiếu hoặc sai kết quả “phần mềm không cho phép xếp lịch thu máy”. |

## Chi tiết 52 phân hệ trên bộ cuối

| Phân hệ | QA cho phép | UAT cho phép | QA từ chối | UAT từ chối |
|---|---|---|---|---|
| Khách hàng & Liên hệ | Đạt | Đạt | Đạt | Đạt |
| Bảo mật thông tin khách hàng và dữ liệu nhạy cảm | Đạt | Đạt | Đạt | Đạt |
| Chăm sóc khách hàng, hỗ trợ và bảo hành | Đạt | Đạt | Đạt | Đạt |
| Tổng đài điện thoại | Đạt | Đạt | Đạt | Đạt |
| Cài đặt CRM | Đạt | Đạt | Đạt | Đạt |
| Tiếp thị qua thư điện tử | Đạt | Đạt | Đạt | Đạt |
| Kho hàng & Xuất nhập tồn | Đạt | Đạt | Đạt | Đạt |
| Chiến dịch, cơ hội, tự động hóa và trang đích | Đạt | Đạt | Đạt | Đạt |
| Đơn hàng, Báo giá & Hợp đồng | Đạt | Đạt | Đạt | Đạt |
| Sản phẩm & Chính sách giá/quà/điểm | Đạt | Đạt | Đạt | Đạt |
| Tiếp thị qua tin nhắn | Đạt | Đạt | Đạt | Đạt |
| Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp | Đạt | Đạt | Đạt | Đạt |
| Zalo ZNS | Đạt | Đạt | Đạt | Đạt |
| Khảo sát / Bình chọn nội bộ | Đạt | Đạt | Đạt | Đạt |
| Cài đặt chung & Tích hợp | Đạt | Đạt | Đạt | Đạt |
| Google Sheets | Đạt | Đạt | Đạt | Đạt |
| KiotViet | Đạt | Đạt | Đạt | Đạt |
| KiotViet Salon | Đạt | Đạt | Đạt | Đạt |
| Phòng ban & Sơ đồ tổ chức | Đạt | Đạt | Đạt | Đạt |
| Thảo luận & Bình luận | Đạt | Đạt | Đạt | Đạt |
| Phân quyền & Xác thực tài khoản | Đạt | Đạt | Đạt | Đạt |
| Người dùng / Nhân viên | Đạt | Đạt | Đạt | Đạt |
| Hạch toán & Báo cáo tài chính | Đạt | Đạt | Đạt | Đạt |
| Ngân sách | Đạt | Đạt | Đạt | Đạt |
| Yêu cầu chi phí | Đạt | Đạt | Đạt | Đạt |
| Quản lý Quỹ tiền | Đạt | Đạt | Đạt | Đạt |
| Trao đổi trên Quỹ | Đạt | Đạt | Đạt | Đạt |
| Phiếu thu, Phiếu chi & Chuyển quỹ | Đạt | Đạt | Đạt | Đạt |
| Công nợ phải thu / phải trả | Đạt | Đạt | Đạt | Đạt |
| Hồ sơ nhân sự | Chưa đạt | Chưa đạt | Chưa đạt | Chưa đạt |
| Hợp đồng lao động | Đạt | Đạt | Đạt | Đạt |
| Sự cố nhân sự | Đạt | Đạt | Đạt | Đạt |
| Bảo hiểm nhân sự | Đạt | Đạt | Đạt | Đạt |
| Đơn từ & Phê duyệt nhân sự | Đạt | Đạt | Đạt | Đạt |
| Bảng lương & Tính lương | Đạt | Đạt | Đạt | Đạt |
| Tạm ứng lương | Đạt | Đạt | Đạt | Đạt |
| Nhật ký truy cập dữ liệu nhạy cảm HRM | Đạt | Đạt | Đạt | Đạt |
| Cài đặt nhân sự | Đạt | Đạt | Đạt | Đạt |
| Thuế thu nhập cá nhân | Đạt | Đạt | Đạt | Đạt |
| Phúc lợi & Khen thưởng | Đạt | Đạt | Đạt | Đạt |
| Chấm công | Đạt | Đạt | Đạt | Đạt |
| Cài đặt tiêu chí KPI | Đạt | Đạt | Đạt | Đạt |
| Nhóm chỉ tiêu KPI | Đạt | Đạt | Đạt | Đạt |
| nhóm chỉ tiêu danh mục | Đạt | Đạt | Đạt | Đạt |
| Phiếu giao KPI | Đạt | Đạt | Đạt | Đạt |
| Tính toán chỉ số KPI | Đạt | Đạt | Đạt | Đạt |
| Cấu hình KPI | Đạt | Đạt | Đạt | Đạt |
| Cài đặt KPI | Đạt | Đạt | Đạt | Đạt |
| Lịch đi tuyến & Check-in điểm bán | Đạt | Đạt | Đạt | Đạt |
| Quyền truy cập & thao tác theo phân hệ | Đạt | Đạt | Đạt | Đạt |
| Quản lý Dự án | Đạt | Đạt | Đạt | Đạt |
| Quản lý Công việc | Đạt | Đạt | Đạt | Đạt |

## Kiểm tra chéo và phát lại

Đã phát lại bộ sinh ca độc lập cuối và đối chiếu được kết quả giống hệt lần đầu. Không có kết luận đủ hoặc kịch bản phát sinh trong 624 câu đối chứng ở bản cuối. Riêng bộ độc lập cuối có 170/208 câu đối chứng đạt đúng nhóm trạng thái đặt trước, 38 câu còn lại báo thiếu bằng chứng.

Kiểm tra 1.280 và 88 trường hợp thuộc 11 nhóm người dùng không ghi nhận tiêu chí bị mất. Đã kiểm tra 4.400 lượt theo vai trò trên 400 nguồn và 417 lượt đánh giá nâng cao. Bộ kiểm tra cơ chế sinh ca và chấm điểm đạt 183/183. Các phép kiểm tra này không chứng minh mọi yêu cầu của 11 nhóm đều đã đạt.

## Phạm vi đo và cách phát lại

- Dùng cùng câu hỏi và tài liệu để đo hai bản qua MCP. Lưu kết quả giữa vòng cho các bộ đã dùng khi phát triển. Đối chiếu vai trò, nguồn, loại ca QA, tiền đề, dữ liệu, thứ tự thao tác, kết quả chính xác, tiêu chí không đạt và tính nhất quán giữa hai vai trò. Các câu đối chứng được chấm riêng.
- Cố định mã trước khi viết bộ cuối. Câu hỏi do người phát triển biên soạn, có dùng mẫu câu và lặp tên nghiệp vụ từ tài liệu. Kiểm tra trùng nguồn và câu, kiểm tra độ trùng tập từ dưới 0,60 với các bộ trước cho câu sinh ca. Chỉ nạp tài liệu giả lập vào bản sao tạm. Kết quả đánh giá khả năng sinh kịch bản, chưa phải nghiệm thu trên CRM thật.
- Kho tiếng Việt 3.0.0 có 52 phân hệ và 6.129 mục hỏi đáp. Kiểm tra đồng bộ chưa đạt vì phiên bản máy chủ và giao diện khác bản ghi trong kho. Không thay đổi dữ liệu nghiệp vụ hay bản ghi đồng bộ.
- Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat` để phát lại. Mã nền `70c9b89` có thay đổi trong thư mục làm việc. Mã nhận diện bản đầu vòng, hai lần sửa trung gian và cuối vòng lần lượt là `abcc2ab74da138bfda93b01e4f94fee2d331f3c477a74d47e0a33437f990c10c`, `98f4e9adf8816586a5c6d2c604c572f9a895a4d62616658233259c649d7bbba0`, `3ee3763587541c966b23fa246664f0ad468112fc384ab60443261b20a19c52c5`, `515f450462979434833fa8fd538375e928cb2f91b23d7755c10042a9291678b8`.

[Dữ liệu từng câu](qa-uat-round-nine.json.gz) · [Báo cáo vòng 8](QA_UAT_ROUND_8.md)
