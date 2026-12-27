# Kiểm tra ý nghĩa câu trả lời

1. Kiểm tra quyền trên câu hỏi và lịch sử. Nếu từ chối, không trả bằng chứng, hướng dẫn hay dữ kiện đã tìm.
2. Xác định phạm vi trước khi phân loại điều kiện. Trạng thái đã xuất một phần và chưa xuất có kết luận khác nhau. Mốc quỹ theo ngày và mốc theo thời điểm cần các ví dụ riêng.
3. Đối chiếu từng yêu cầu với dữ kiện và đầu ra. Nếu yêu cầu ba ca nhưng chỉ có căn cứ cho hai, giữ hai ca và khai báo số thiếu. Không lặp ca để đủ số.
4. Đối chiếu điều kiện tiên quyết, hành động và kết quả quan sát được. Một điều kiện có thể thỏa mà thao tác vẫn bị chặn bởi điều kiện khác. Ca sinh tự động luôn có trạng thái chưa chạy.
5. Kiểm tra nguồn của nhận định, liên kết quy tắc, cột, điều kiện, quan hệ và ca thử. Kiểm tra độ dài dòng, mã ca, dữ liệu đầu vào, trạng thái, phần còn thiếu và sự đồng nhất của JSON.

## Giới hạn kiểm chứng

`validateStructuredOutput` phát hiện trường thiếu, mâu thuẫn nội bộ và liên kết không tồn tại. Việc xác minh một mệnh đề đúng trong sản phẩm cần nguồn độc lập. `tests/intelligence/semantics.mjs` thay đổi dữ liệu có chủ đích để kiểm tra bộ phát hiện lỗi. Bộ chấm tách tiêu chí chưa xác minh khỏi tiêu chí sai. Không cộng điểm cho phần chưa có căn cứ và không bỏ phần đó khỏi mẫu số.

Chạy `npm run test:intelligence` sau khi tạo bản dựng. Kiểm tra thay đổi bằng `npm run benchmark:universal`. Sau khi dùng một lỗi trong tập độc lập để sửa mã, cần đưa lỗi vào hồi quy và thay nhóm độc lập cho lần đánh giá tiếp theo.

## Tính nhất quán của ca kiểm thử và UAT

Với quy tắc có dữ liệu thử, mỗi phần tử của `inputs` gắn với phần tử cùng vị trí trong `expected_results`. Kiểm tra cặp này ở cả ca QA và tiêu chí đạt UAT. Đổi kết quả của hai điểm biên phải bị từ chối dù cả hai kết quả đều có trong nguồn. Một ca sinh ra chỉ mô tả điều cần thử. Trạng thái thực thi vẫn là `NOT_EXECUTED`.

Bộ 88 ca cũ nằm trong `tests/universal-eval/previous.mjs`. Chạy lại bằng `node tests/universal-eval/regression.mjs /tmp/retired.json`. Bộ này và 1.280 ca phát triển được so từng câu, nguồn, vai trò và điểm trên cùng phiên bản kho. Dữ liệu đóng băng trong `tests/intelligence/iteration-baseline.json.gz` dùng để phát hiện suy giảm. Tập mới có mã tài liệu và nội dung riêng, được đo trên cả hai bản sau khi dừng sửa máy chủ. Kết quả của bản trước lưu ở `tests/universal-eval/holdout-reference.json.gz`. Khi thay tập mới, đo lại bản đối chứng bằng cùng bộ chấm, cập nhật bản ghi đối chứng và ghi nhận lý do.
