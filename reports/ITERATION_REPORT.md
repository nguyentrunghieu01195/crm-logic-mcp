# Cải thiện kiểm thử và nghiệm thu

> Đây là kết quả của vòng trước. Xem [kết quả QA và UAT mới nhất trên 52 phân hệ](QA_UAT_ROUND_10.md). Bộ 88 câu độc lập của vòng này đã chuyển thành bộ hồi quy.

So với bản đã đo ngay trước vòng này, 254 trong 1.280 ca tăng điểm, từ 38.5 lên 42.24/100. Bộ 88 ca đã xem ở vòng trước tăng từ 24.65 lên 66.07/100, với 79 ca tăng điểm. Không ca nào giảm điểm hoặc mất kiểm tra bắt buộc trên hai tập này. Không so sánh trực tiếp điểm hai bộ 88 ca vì câu hỏi khác nhau.

Đo cả hai bản trên cùng 88 ca mới sau khi cố định mã máy chủ. Điểm từ 18.86 lên 19.82/100, có 7 ca tăng điểm và 0 ca giảm điểm. Tìm thấy nguồn trong 88 ca, đủ ý hiển thị trong 47 ca và trạng thái phù hợp trong 6 ca. QA đạt 0/100 và triển khai đạt 3.75/100. Các câu mới còn thiếu dữ liệu thử và kết quả quan sát được.

Có 6 ca bị bộ chấm đánh dấu mâu thuẫn về trợ cấp. Khi kiểm tra trực tiếp, phần tóm tắt nói hai lựa chọn độc lập, nhưng tiêu đề nguồn chứa câu hỏi “có tự bật Nhận trợ cấp không?”. Bộ chấm bắt cụm từ trong tiêu đề. Giữ nguyên các ca FAIL và điểm gốc. Cần tách tiêu đề khỏi phần kết luận, đồng thời tránh lấy nguyên câu hỏi làm tên thao tác.

| Bộ | Số ca | PASS | PARTIAL | FAIL | Điểm |
| --- | --- | --- | --- | --- | --- |
| Hồi quy 88 ca cũ | 88 | 8 | 80 | 0 | 66.07 |
| Độc lập 88 ca mới | 88 | 0 | 82 | 6 | 19.82 |

| Vai trò | 1.280 trước | 1.280 sau | 88 cũ trước | 88 cũ sau | 88 mới trước | 88 mới sau |
| --- | --- | --- | --- | --- | --- | --- |
| End User | 51.4 | 52.26 | 25 | 61.25 | 18.75 | 18.75 |
| Support | 56.95 | 60.82 | 23.75 | 71.25 | 22.5 | 30 |
| BA | 60.91 | 62.13 | 25 | 66.25 | 20 | 20 |
| QA | 22.3 | 29.65 | 0 | 92.5 | 0 | 0 |
| Dev | 58 | 58.26 | 43.12 | 69.37 | 29.37 | 29.37 |
| PO | 20.39 | 36.82 | 21.87 | 66.25 | 19.37 | 21.25 |
| Admin | 31.86 | 32.13 | 35.62 | 43.12 | 24.37 | 24.37 |
| Presales | 32.82 | 37.95 | 24.37 | 71.87 | 15 | 15 |
| Training | 13.39 | 17.95 | 4.37 | 69.37 | 3.75 | 3.75 |
| CEO | 21.52 | 23.04 | 23.12 | 53.75 | 13.12 | 14.37 |
| AI Agent | 52.73 | 52.73 | 45 | 61.87 | 41.25 | 41.25 |

Các điểm là trung bình của từng vai trò trong từng tập. Tập mới được tách theo mã tài liệu và nội dung câu trả lời. Mức độc lập chỉ áp dụng với các nguồn và câu hỏi đã kiểm tra trong kho. Không có kiểm định bên ngoài hoặc xác minh giao dịch thực tế.

## Nguyên nhân và cách kiểm tra

| Vấn đề | Thay đổi | Cách xác minh |
| --- | --- | --- |
| Tài liệu đúng nhưng thiếu ca kiểm thử | Tách điều kiện, kết quả quan sát được, quyền và giới hạn số lượng. Không đảo chiều điều kiện cần thành bảo đảm lưu thành công. | Thử quyền thiếu và đủ, kiểm tra đúng ngưỡng và vượt ngưỡng, loại lời khuyên và câu chưa xác minh. |
| QA và triển khai có thể ghép nhầm kết quả | Dùng chung dữ liệu mẫu, bước thực hiện và kết quả. Tách tiêu chí không đạt, xử lý sai khác và ký nhận. | Đổi kết quả giữa hai đầu vào, kiểm tra cả JSON của QA và UAT đều bị từ chối. |
| Bảng xuất thiếu ngữ cảnh | Đặt căn cứ áp dụng riêng với kết quả mong đợi của quy tắc rút từ tài liệu ngắn. | Kiểm tra quyền tích điểm, kiểm tra 400 tài liệu qua 11 vai trò. |
| So sánh che mất hướng dẫn | Ưu tiên các bước khi người dùng yêu cầu hướng dẫn, giữ bảng so sánh cho BA. | Đối chiếu đơn hàng và báo giá giữa hai lượt đi tuyến của cùng khách. |
| Giả thuyết thay đổi bị lẫn với thiệt hại thật | Tách đánh giá rủi ro giả định với kết quả thực tế cần thêm chứng từ. | Vẫn giữ câu hỏi về hậu quả hủy đơn đã xuất kho ở trạng thái thiếu thông tin. |

Với chốt công, quy tắc theo ngày của ca và thông báo xác thực tháng thuộc hai ngữ cảnh. Một nhóm cũ lấy thông báo lỗi làm đáp án cho mọi kỳ hiện tại. Giữ nguyên cách chấm để thấy sai khác. Câu trả lời chung tách riêng thông báo, yêu cầu kiểm tra cấu hình và quyền, không tự xác nhận đủ điều kiện.

| Chủ đề cũ đã chuyển sang hồi quy | Điểm | PASS | PARTIAL | FAIL |
| --- | --- | --- | --- | --- |
| Giờ ra quản lý khi có đơn về sớm | 73.18 | 1 | 10 | 0 |
| Khôi phục ca và danh sách nhân viên | 70 | 1 | 10 | 0 |
| Biên tháng chốt công | 17.27 | 0 | 11 | 0 |
| Đổi chế độ phân công theo ca khi duyệt | 70.9 | 1 | 10 | 0 |
| Chốt công và dữ liệu lương đã sửa | 77.72 | 2 | 9 | 0 |
| Chênh lệch hai nhóm trên báo cáo bảo hiểm | 68.63 | 1 | 10 | 0 |
| Quay lại làm nhưng chỉ có thử việc | 75.9 | 1 | 10 | 0 |
| Liên kết chứng từ của lượt tuyến | 75 | 1 | 10 | 0 |

## Cách tái lập

Bản đầu vòng có mã máy chủ `c1ed8546ac6b666750a4bb6a12d4c2a9b6553d2754afdda9e897486e7332643c`. Bản đo sau chỉnh sửa có mã `0423eeb8f206710566b0859f1a08d957452f89877452f300acd3ad09bba55619`. Kết quả cũ được giữ trong tests/intelligence/iteration-baseline.json.gz. Bộ chấm, kho hỏi đáp và câu hỏi hồi quy được kiểm tra trước khi so sánh. Chạy npm run benchmark:universal để đo lại. Không tính điểm bộ cũ là khả năng trả lời câu hỏi chưa dùng khi sửa.

Mọi ca QA và UAT ở đây là kịch bản sinh ra từ tài liệu, chưa được thực thi trên CRM. Tên nguồn trong kho và mã sản phẩm đang lệch phiên bản. Không dùng kết quả làm xác nhận phát hành.
