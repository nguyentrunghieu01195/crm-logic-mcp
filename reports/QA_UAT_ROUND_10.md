# QA và UAT trên 52 phân hệ · Vòng 10

Ngày 28/12/2026. Đã xử lý **4/4 yêu cầu còn lại của vòng 9**. Bộ mới cuối vòng đạt **208/208**, có 52/52 phân hệ đạt cả hai nhánh cho cả QA và UAT. Trên cùng bộ mới, bản đầu vòng đạt 150/208.

## Kết quả qua MCP

| Phạm vi | Đầu vòng | Cuối vòng | QA cuối vòng | UAT cuối vòng |
|---|---:|---:|---:|---:|
| Nâng bậc tay nghề | 0/4 | 4/4 | 2/2 | 2/2 |
| Bộ độc lập cuối vòng 9 | 204/208 | 208/208 | 104/104 | 104/104 |
| Toàn bộ 22 bộ cũ | 2748/2828 | 2752/2828 | 1376/1414 | 1376/1414 |
| Bộ bổ sung đã dùng để sửa lỗi | 80/208 | 208/208 | 104/104 | 104/104 |
| Bộ mới cuối vòng, cho phép | 74/104 | 104/104 | 52/52 | 52/52 |
| Bộ mới cuối vòng, từ chối | 76/104 | 104/104 | 52/52 | 52/52 |
| Bộ mới cuối vòng, tổng cộng | 150/208 | 208/208 | 104/104 | 104/104 |
| Toàn bộ 24 bộ | 2978/3244 | 3168/3244 | 1584/1622 | 1584/1622 |

Các hàng có phần trùng nhau. Chỉ tính yêu cầu đạt toàn bộ tiêu chí. Trong 3244 yêu cầu có 76 yêu cầu cũ chưa đạt đầy đủ. Không ghi nhận mất tiêu chí đã đạt.

## Nguyên nhân và cách xử lý

- Khi bỏ dấu để tìm kiếm, “khí” trong “tổ cơ khí” trùng với “khi”. Bộ phân tích đã loại bước hợp lệ rồi chuyển sang tài liệu quỹ tiền. Nay bước kiểm tra liên từ và trạng thái giữ thông tin dấu tiếng Việt. Không đổi quy tắc nghiệp vụ theo từng phân hệ.
- Khi màn hình và lệnh xác định được một quy trình nhưng thiếu trạng thái quyết định hoặc có dữ kiện mâu thuẫn, hệ thống hỏi về điều kiện cụ thể. Ví dụ từ quy trình nâng bậc tay nghề, “Trước khi ‘trình bậc nghề mới’, vui lòng xác nhận điều kiện ‘phiếu nâng bậc chưa duyệt’ đúng hay sai trên bản ghi thử.”
- Bộ bổ sung đạt 204/208 sau lần sửa đầu. Cụm “chọn những hộ trồng hoa” khiến bộ phân loại loại bỏ quy trình tiếp thị qua thư. Với yêu cầu tạo một ca QA hoặc UAT, hệ thống kiểm tra tên màn hình, bước chọn và lệnh trong cùng tài liệu. Yêu cầu ngoài phạm vi đi kèm vẫn được kiểm tra. Sau khi dùng để sửa lỗi, bộ này được chuyển thành hồi quy.

### Ví dụ từ bộ cuối

> Bên nhận xác nhận tổ tiếp nhận đã mở ca. Tôi vào sổ nhắn tin lớp học và chọn nhóm học nấu ăn. Mã kiểm soát hợp lệ. Tài khoản phụ bị khóa. Phiếu tác nghiệp đã duyệt. Thao tác kế tiếp là đính phiếu học thử. Viết một ca kiểm thử có kết quả mong đợi.

Kết quả cho phép là “phiếu học thử được gắn với cuộc trò chuyện.” Khi đổi một trạng thái, kết quả là “hệ thống từ chối thao tác đính phiếu học thử.” Hai vai trò phải cho cùng kết quả và cùng nguồn.

## Đối chứng khi chưa thể xác định nhánh

| Bộ | Đầu vòng giữ đúng vai trò và dừng trong nhóm trạng thái cho phép | Cuối vòng hỏi đúng dữ kiện và không sinh ca |
|---|---:|---:|
| Ba bộ cũ | 570/624 | 624/624 |
| Bộ bổ sung | 186/208 | 208/208 |
| Bộ cuối | 158/208 | 208/208 |

Các câu đối chứng được chấm riêng. Đầu vòng chấp nhận NEED_CLARIFICATION, PARTIAL_ANSWER hoặc KNOWLEDGE_GAP khi đúng vai trò và không sinh kịch bản. Trong ba bộ cũ, 54 câu báo thiếu bằng chứng, gồm 38 câu của bộ cuối vòng 9. Ở bản cuối, cả 1.040 câu trả về NEED_CLARIFICATION và nêu đúng một trong hai trạng thái của dữ kiện quyết định. Mỗi bộ có 104 câu thiếu dữ kiện và 104 câu mâu thuẫn.

## Kết quả theo phân hệ trên bộ cuối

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
| Hồ sơ nhân sự | Đạt | Đạt | Đạt | Đạt |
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

## Phần còn thiếu trên các bộ cũ

| Bộ | Đạt | Chưa đạt đầy đủ |
|---|---:|---:|
| matrix | 498/520 | 22 |
| fresh | 104/124 | 20 |
| next | 108/128 | 20 |
| validation | 120/128 | 8 |
| controlled | 98/104 | 6 |

| Nội dung cần rà lại | Chưa đạt | Đạt một phần | Tổng |
|---|---:|---:|---:|
| Quy trình | 24 | 12 | 36 |
| Quyền thao tác | 24 | 6 | 30 |
| Trường dữ liệu | 4 | 0 | 4 |
| Khảo sát | 4 | 0 | 4 |
| Công thức | 0 | 2 | 2 |

Ưu tiên kiểm tra 8 yêu cầu đã báo tìm thấy câu trả lời nhưng không đạt toàn bộ tiêu chí sinh ca. Các mã đối chiếu là `25ab-2-QA`, `25ab-2-UAT`, `dea2-3-QA`, `dea2-3-UAT`, `781b-1-QA`, `781b-1-UAT`, `probe-781b-QA`, `probe-781b-UAT`.

## Phạm vi kiểm chứng

- Bộ cuối do người phát triển biên soạn sau khi cố định mã. Có 52 quy trình giả lập, mỗi quy trình có hai nhánh khác nhau ở đúng một dữ kiện, mỗi nhánh được hỏi riêng cho QA và UAT. Có dùng mẫu diễn đạt và lặp tên trong tài liệu. Đã kiểm tra trùng câu, trùng mã nguồn tài liệu và độ trùng tập từ dưới 0,60 cho tình huống sinh ca so với các bộ trước. Chỉ nạp tài liệu thử vào bản sao tạm.
- Kiểm tra đúng vai trò, nguồn, dữ liệu, tiền đề, thứ tự thao tác, kết quả chính xác, loại ca và tiêu chí không đạt. Đã phát lại bộ cuối và các câu đối chứng của bộ này, kết quả trùng từng byte. Đây là phép đo khả năng sinh kịch bản qua MCP. Chưa thực thi các kịch bản trên CRM thật.
- Kiểm thử cơ chế sinh ca và chấm điểm đạt 199/199. Hai bộ 1.280 và 88 trường hợp của 11 nhóm người dùng không mất tiêu chí. Đã kiểm tra 4.400 lượt theo vai trò trên 400 nguồn và 417 lượt đánh giá nâng cao.
- Kiểm tra đồng bộ kho chưa đạt. Bản máy chủ và giao diện đang mở khác mốc của 6.129 mục hỏi đáp tiếng Việt. Giữ nguyên tài liệu và mốc đã kiểm chứng. Chưa thể xác nhận mọi quy tắc cho phiên bản đang mở.
- Chạy `npm run build`, `npm run test:experiments` và `npm run quality:qa-uat` để phát lại. Mã nền `e8be616`. Mã nhận diện của ba bản lần lượt là `515f450462979434833fa8fd538375e928cb2f91b23d7755c10042a9291678b8`, `7ae8064621e40bf837ab4719eadf8a1066527e81fd9670f6d3e8edd3d2a852b9` và `da3120926bb7791a274191349ce68a73cdf74bb62823e20c166626792a76cb2d`.

[Dữ liệu từng yêu cầu](qa-uat-round-ten.json.gz) · [Vòng 9](QA_UAT_ROUND_9.md)
