# Xử lý yêu cầu nghiệp vụ

Mục tiêu là giữ nguyên bằng chứng khi đổi người đọc hoặc định dạng và chỉ kết luận trong phạm vi nguồn đã xác minh. Máy chủ Node và TypeScript dùng kho tiếng Việt hiện có. Không chuyển mã nguồn CRM sang máy chủ MCP.

## Các bước đã thực hiện trên máy cục bộ

- [x] 01–03. Đóng băng bản gốc bằng git archive, đo qua MCP, tái hiện lỗi bằng tests/intelligence/regression.mjs. Đối chiếu bản chụp với mã sản phẩm và tài liệu.
- [x] 04–06. Phân giải phiên bản, kênh, vai trò và các yêu cầu trong request-plan. Chọn nguồn ở lớp truy xuất, kiểm tra phạm vi một lần nữa trước khi tạo câu trả lời. Kiểm thử đổi phiên bản giữa hai lượt và kênh chưa có nguồn.
- [x] 07–10. Chuẩn hóa điều kiện, nguồn, kết quả quan sát được và quan hệ giữa các đối tượng. Dùng cùng dữ kiện cho bảng, ca thử, nghiệm thu và phân tích tác động. Kiểm thử giá trị biên và số lượng, ô thiếu bằng chứng và tiêu chí nghiệm thu.
- [x] 11–13. Rà soát toàn kho, đối chiếu tích hợp với nguồn, đánh dấu phần chưa xác minh. Kiểm tra tính nhất quán trước khi phát hành kết quả văn bản và JSON.
- [x] 14–18. Chạy lại hồi quy, các nhóm nghiệp vụ chung, đo hiệu năng và chạy tập độc lập sau khi ngừng điều chỉnh. Tách phép đo trên máy chủ khỏi đánh giá câu trả lời của ứng dụng AI.

## Ranh giới

Dữ liệu người dùng gửi chỉ dùng để xác định yêu cầu. Quyền truy cập do máy chủ quyết định trước khi tách câu. Các truy vấn bổ sung có giới hạn. Khi không xác định được đối tượng, không tự chọn một nhánh. Khi có bằng chứng một phần, giữ phần đó và chỉ ra phần còn thiếu. Giữ hợp đồng v1 và bổ sung trường thay vì đổi kiểu. Không cấp quyền kỹ thuật qua tham số vai trò.

## Luồng thực thi

1. `server.ts` kiểm tra quyền trên toàn bộ lịch sử trước khi cho tìm kiếm. `request-plan.ts` tách yêu cầu trình bày, nhận lại ngữ cảnh nếu người dùng hỏi tiếp và thay phạm vi được sửa ở lượt mới.
2. `requirements.ts` nhận diện đối tượng, màn hình, chỉ số và phiên bản. `semantic.ts` tra tài liệu theo tên phân hệ và câu hỏi đầy đủ. Bộ lọc hỏi lại chỉ áp dụng khi chưa tìm được câu hỏi đã biết.
3. `scoped-knowledge.ts`, `fact-catalog.ts` và trình tìm kiếm chung chọn dữ kiện. Kiểm tra độ phù hợp, quyền, điều kiện, tài liệu liên quan và tính đầy đủ trước khi tạo câu trả lời.
4. `canonical` tạo dữ kiện chung. `deliver` dựng bản nháp. `subgoals` và `assess` kiểm tra số mục, kết quả, phạm vi và từng bước. Thiếu kết quả có thể hạ trạng thái dù đã tìm được đúng tài liệu.
5. Trả văn bản hoặc JSON có cùng nguồn. Kiểm tra hợp đồng ở đầu ra. Xem [mô hình](BUSINESS_FACT_MODEL.md), [truy xuất](RETRIEVAL_ENGINE.md), [vai trò](AUDIENCE_ENGINE.md), [kiểm tra](SEMANTIC_VALIDATION.md) và [giao diện](MCP_OUTPUT_CONTRACT.md).

## Vòng cập nhật

Sau khi tạo bản dựng, chạy `node tests/advanced/measure.mjs > /tmp/getfly-measure.jsonl` và `node evaluation/inventory-universal.mjs --measure /tmp/getfly-measure.jsonl --baseline reports/coverage-universal.json --out /tmp/getfly-review --regression`. Đặt GETFLY_BE và GETFLY_FE nếu bản mã sản phẩm được phép đọc nằm ngoài thư mục mặc định. Dùng `--check --gate` khi cần chặn phát hành trên máy có đủ hai bản mã. Hệ thống kiểm tra sự thay đổi của dữ liệu và tín hiệu từ mã, liệt kê phân hệ, tài liệu, quyền, nhóm sử dụng và ca cần chạy lại. Tín hiệu mới cần người có thẩm quyền xác minh trước khi sửa kho.

Khi cần khôi phục, chạy `node evaluation/inventory-universal.mjs --restore HEAD --out /tmp/getfly-restore` với mã phiên bản phù hợp và thư mục mới. Kiểm tra bản ứng viên, đối chiếu manifest, xây dựng lại và chạy hồi quy trước khi chuyển kho đang phục vụ. Lệnh chỉ tạo bản ứng viên. Không ghi đè kho đang hoạt động. Chỉ mục trong bộ nhớ được thay theo đối tượng kho khi nạp lại. Báo cáo kiểm kê mới phục vụ xét duyệt ngoại tuyến.

## Giới hạn

Các bước trên ghi nhận những gì đã thực thi. Mức đạt nằm trong [bảng điểm](../../reports/FINAL_SCORECARD.md). Kiểm thử cục bộ chưa xác nhận ứng dụng AI bên ngoài, nguồn kỹ thuật riêng của tổ chức hoặc hệ thống đang phục vụ trên Vercel.
