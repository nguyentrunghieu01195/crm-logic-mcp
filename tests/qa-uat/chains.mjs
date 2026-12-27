// Fictional acceptance rules. No CRM assertions. First and second conditions,
// object, intermediate action, final action, observation. Optional alternative
// is a mutually exclusive condition and its own observation.
import assert from 'node:assert/strict';
import { modules } from './panel.mjs';
import { paired, isolation } from './unseen.mjs';
import { norm } from './history.mjs';

const records = `
1da3|khách còn hoạt động|địa chỉ đã xác minh|sổ địa chỉ phụ|chọn nơi nhận thư|đặt địa chỉ ưu tiên|nhãn giao thư được gán cho địa chỉ mới
f4a4|phiên hỗ trợ còn hạn|thiếu mã đồng ý|phiếu mở dữ liệu|chọn trường liên lạc|xin xem tạm thời|hệ thống chặn yêu cầu mở dữ liệu|đủ mã đồng ý|số liên lạc được hiển thị
0bee|thiết bị còn bảo hành|trạm đã nhận máy|lệnh sửa ngoại tỉnh|nhập mã linh kiện|đăng ký thay thế|linh kiện được giữ cho trạm nhận
5dc2|máy nhánh đang rảnh|ca trực đã mở|sổ gọi lại buổi tối|chọn cuộc gọi nhỡ|đặt giờ gọi lại|lịch nhắc được gửi cho máy nhánh
8ca9|bản nháp còn hạn|nhóm thử đã xác nhận|bộ nhãn liên hệ|chọn nhãn ưu tiên|phát hành bộ nhãn|nhãn ưu tiên được đưa vào danh mục chung
e7fc|danh sách đã lọc|thiếu xác nhận tên miền|hộp thư bản tin|chọn nhóm độc giả|gửi bản tin tuần|hệ thống từ chối phát thư|đủ xác nhận tên miền|bản tin được đưa vào hàng gửi
f133|lô hàng còn tồn|kiểm định đã kết thúc|phiếu tách lô|nhập số thùng|tách lô kiểm định|mã lô con được tạo tại kho đích
cf11|trang đăng ký còn mở|khách đã đồng ý|bảng đăng ký hội thảo|chọn phiên tư vấn|xếp lượt tư vấn|lượt tư vấn được gán cho điều phối viên
d5bd|hợp đồng còn hiệu lực|phụ lục đã ký|lịch giao hợp đồng|chọn đợt giao cuối|dời ngày bàn giao|ngày mới được ghi nhận trong lịch hợp đồng
fc49|quà còn tồn|thiếu phiếu đổi|danh sách quà mùa hè|chọn suất quà|giữ quà hội viên|hệ thống chặn việc giữ quà|đủ phiếu đổi|suất quà được giữ cho khách
3535|mẫu tin đã duyệt|thuê bao còn hoạt động|sổ hẹn nhắn tin|chọn vùng nhận tin|chia đợt phát tin|tin được phân bổ theo vùng nhận
25ab|hội thoại còn mở|ca sau đã nhận việc|hộp thư đa kênh|chọn hội thoại ưu tiên|chuyển phiên trực|người trực mới được gán vào hội thoại
e9b4|tài khoản ZNS còn hạn|mẫu nhắc đã duyệt|lịch nhắc ZNS|nhập mã cuộc hẹn|gắn mẫu hẹn|mã cuộc hẹn được ghi nhận trên tin mẫu
e0f9|cuộc bỏ phiếu đang mở|thiếu mã đại diện|phiếu lấy ý kiến|chọn phương án phụ|gửi ý kiến đại diện|hệ thống từ chối ghi phiếu|đủ mã đại diện|phiếu được ghi nhận
be7d|kết nối còn hạn|đầu nhận đã xác nhận|sổ kênh nội bộ|chọn điểm nhận|ghép kênh dự phòng|điểm nhận được bổ sung vào danh sách dự phòng
2546|bảng nguồn còn quyền đọc|cột khóa đã chọn|bản đồ Google Sheets|chọn trang dữ liệu|ghim cột đối chiếu|cột đối chiếu được khóa trên trang đã chọn
f442|gian hàng đang hoạt động|ca bán đã đóng|sổ ca KiotViet|chọn quầy đối soát|chốt lượt đối soát|biên bản ca được gửi cho chủ quầy
b1c4|ghế còn trống|thiếu mã thợ|lịch hẹn KiotViet Salon|chọn ghế dịch vụ|xác nhận suất làm tóc|hệ thống chặn đặt ghế|đủ mã thợ|ghế được giữ trong ca
381a|đơn vị còn hoạt động|quyết định đã ký|sơ đồ khối miền Bắc|chọn tổ dự án|đổi đơn vị chủ quản|tổ dự án được chuyển sang khối tiếp nhận
cec6|chủ đề còn mở|tác giả đã xác nhận|luồng thảo luận ca đêm|chọn lời giải đáp|đánh dấu câu trả lời|câu trả lời được đưa vào phần tóm tắt
ae2d|tài khoản còn hiệu lực|quản lý đã ký|phiếu cấp quyền tạm|chọn nhóm trực|cấp quyền theo ca|giờ hết hạn được ghi nhận trên phiếu quyền
ddfd|hồ sơ đã duyệt|thiếu mã thiết bị|sổ nhận dụng cụ|chọn nhân viên mới|bàn giao máy tính|hệ thống từ chối bàn giao|đủ mã thiết bị|máy được gán cho nhân viên
ae9b|kỳ sổ còn mở|chứng từ đã cân|bảng phân bổ dịch vụ|nhập mã bộ phận|phân bổ chi phí chung|chi phí được phân bổ theo bộ phận
275b|hạn mức còn dư|đợt bổ sung đã duyệt|sổ dự toán quý|chọn hạng mục phụ|chuyển phần dự phòng|số dư dự phòng được cập nhật
40a5|dự toán đã duyệt|chuyến công tác đã kết thúc|hồ sơ công tác phí|nhập mã chuyến|gộp khoản lưu trú|khoản lưu trú được ghi nhận trên đề nghị
5b01|quỹ còn mở|thiếu chữ ký thủ quỹ|biên bản kiểm quỹ|nhập số tiền đếm lại|chốt số kiểm quỹ|hệ thống chặn chốt số|đủ chữ ký thủ quỹ|số kiểm quỹ được ghi nhận
9093|biên bản còn mở|thủ quỹ đã trả lời|chuỗi hỏi đáp quỹ|chọn giải trình|gắn lời giải trình|lời giải trình được lưu cùng biên bản
4c60|hai quỹ còn hoạt động|lệnh đã ký|sổ điều chuyển tiền|chọn quỹ đích|xác nhận tiền đến|số tham chiếu được ghi nhận tại quỹ đích
76c7|khoản nợ còn dư|kế toán đã đối chiếu|bảng chia kỳ nợ|nhập kỳ trả tiếp|chia khoản phải thu|ngày thu tiếp theo được cập nhật
dea2|hồ sơ còn hiệu lực|thiếu bản dịch|tập văn bằng|chọn chứng chỉ ngoại ngữ|xác minh văn bằng|hệ thống từ chối xác minh|đủ bản dịch|văn bằng được ghi nhận
3de2|hợp đồng còn hạn|đại diện đã ký|phụ lục nơi làm việc|chọn cơ sở mới|ghi nhận chuyển địa điểm|cơ sở mới được lưu vào phụ lục
3dd7|vụ việc còn mở|tổ trưởng đã duyệt|biên bản hiện trường|nhập mã hình ảnh|niêm phong chứng cứ|tệp hình ảnh được khóa
bb02|thẻ còn hiệu lực|nơi khám đã xác nhận|phiếu đổi nơi khám|chọn bệnh viện mới|gửi đăng ký nơi khám|mã bệnh viện được cập nhật trên phiếu
9a1a|ca làm còn mở|thiếu xác nhận đổi ca|đơn đổi ngày trực|chọn người trực thay|trình đơn đổi trực|hệ thống chặn trình đơn|đủ xác nhận đổi ca|đơn được gửi cho trưởng ca
5dd5|kỳ lương còn mở|bảng công đã ký|bảng tính ca đêm|chọn tổ trực|tính khoản tăng ca|khoản tăng ca được cộng vào dòng lương
578a|đợt ứng còn hạn|bảng nợ đã rà soát|phiếu thu hồi tạm ứng|nhập kỳ trừ|xếp lịch thu hồi|kỳ trừ được ghi nhận trên phiếu ứng
c288|kỳ rà soát còn mở|kiểm soát viên đã ký|sổ truy cập lương|chọn lượt xem đêm|đánh dấu lượt bất thường|cảnh báo được gửi tới kiểm soát viên
0f1b|lịch năm đã tạo|thiếu xác nhận công đoàn|mẫu ngày nghỉ bù|chọn cụm văn phòng|áp dụng lịch bù|hệ thống từ chối cập nhật lịch|đủ xác nhận công đoàn|lịch bù được cập nhật
8c0c|kỳ thuế còn mở|chứng nhận đã duyệt|danh sách giảm trừ|nhập tháng hiệu lực|đăng ký mức giảm|tháng hiệu lực được lưu trên hồ sơ thuế
7828|quỹ thưởng còn dư|hội đồng đã ký|phiếu tuyên dương|chọn hạng thành tích|cấp huy hiệu|huy hiệu được gán cho nhân viên
7a58|ca trực đã kết thúc|thiết bị còn kết nối|bảng quẹt thẻ|chọn cặp giờ thiếu|ghép lượt chấm|cặp giờ được cập nhật trên bảng công
f2eb|kỳ đánh giá còn mở|thiếu thang điểm|phiếu tiêu chí thử|chọn loại đo|công bố tiêu chí|hệ thống chặn công bố|đủ thang điểm|tiêu chí được đưa vào danh mục
6c8f|nhóm còn hoạt động|chỉ tiêu đã duyệt|bảng trọng số tổ|nhập tỷ trọng dự án|chia trọng số tổ|tỷ trọng mới được ghi nhận
719b|danh mục còn mở|mã nhóm đã cấp|sổ nhóm doanh số|chọn nhánh miền Trung|gắn nhóm doanh số|nhóm doanh số được đưa vào nhánh đã chọn
bf2e|đợt giao còn mở|nhân viên đã xác nhận|phiếu mục tiêu quý|chọn mốc tháng|chia mục tiêu quý|chỉ tiêu được phân bổ theo tháng
5ccf|nguồn số liệu đã khóa|thiếu kỳ gốc|bảng chỉ số tăng trưởng|chọn thước đo|tính mức tăng trưởng|hệ thống từ chối tính chỉ số|đủ kỳ gốc|kết quả được lưu
f6ad|mẫu đánh giá còn hạn|quản lý đã duyệt|bản cấu hình xếp hạng|chọn nhóm bán hàng|gắn thang xếp hạng|thang điểm được gán cho nhóm
2d1b|năm đánh giá đang mở|lịch họp đã chốt|sổ nhắc đánh giá|nhập ngày nhắc|đặt lịch đánh giá|thông báo được gửi đến trưởng bộ phận
781b|tuyến còn hiệu lực|điểm bán đã xác nhận|lịch ghé buổi chiều|chọn cửa hàng đầu tuyến|xếp lại lượt ghé|thứ tự điểm ghé được cập nhật
2198|phiên làm việc còn hạn|thiếu phê chuẩn|danh sách quyền báo cáo|chọn nhóm phân tích|chia sẻ quyền đọc|hệ thống chặn chia sẻ|đủ phê chuẩn|quyền đọc được cấp
00a1|dự án còn mở|mốc trước đã nghiệm thu|lịch bàn giao dự án|chọn giai đoạn sau|khởi động giai đoạn|giai đoạn được chuyển sang đang triển khai
1876|công việc còn hạn|đội nhận đã xác nhận|danh sách việc tuần|chọn việc phụ|ghép việc vào đợt|việc phụ được gán cho đợt hiện tại
`
  .trim()
  .split('\n')
  .map((line) => line.split('|'));

const upper = (s) => s[0].toUpperCase() + s.slice(1);
export function chains() {
  const check = isolation('reports/qa-uat-round-four.json.gz');
  const byKey = new Map(modules.map((m) => [m.id.slice(5, 9), m.nameVi]));
  assert.deepEqual(new Set(records.map((r) => r[0])), new Set(byKey.keys()));
  return records.flatMap(([key, a, b, object, step, last, effect, other, forbidden], i) => {
    const module = byKey.get(key);
    const start = 'mở ' + object;
    const actions = [start, step, last];
    const button = 'bấm ' + last;
    const sequence = upper(start) + '. ' + upper(step) + '. ' + upper(button) + '.';
    const body = [
      'Điều kiện ban đầu: ' + a + ' và ' + b + '. ' + sequence + ' Khi đó, ' + effect + '.',
      'Điều kiện: ' +
        a +
        '. ' +
        sequence +
        ' Nếu ' +
        other +
        ', ' +
        forbidden +
        '. Nếu ' +
        b +
        ', ' +
        effect +
        '.',
      'Trước khi bắt đầu: ' +
        a +
        ' và ' +
        b +
        '. Người dùng ' +
        start +
        ', sau đó ' +
        step +
        '. Cuối cùng, ' +
        button +
        '. ' +
        upper(effect) +
        '.',
      'Khi ' +
        a +
        ' và ' +
        b +
        ', ' +
        start +
        '. Tiếp theo, ' +
        step +
        '. Nhấn ' +
        last +
        '. Kết quả: ' +
        effect +
        '.',
      'Điều kiện: ' +
        a +
        '. Điều kiện: ' +
        b +
        '. Bước 1: ' +
        start +
        '. Bước 2: ' +
        step +
        '. Bước 3: ' +
        button +
        '. ' +
        upper(effect) +
        '.',
      'Chuẩn bị: ' +
        a +
        '. ' +
        sequence +
        ' Nếu ' +
        b +
        ', ' +
        effect +
        '. Nếu ' +
        other +
        ', ' +
        forbidden +
        '.',
      'Điều kiện áp dụng: ' +
        a +
        ' và ' +
        b +
        '. ' +
        upper(start) +
        '. ' +
        upper(step) +
        ', rồi ' +
        button +
        '. Sau đó, ' +
        effect +
        '.',
      upper(a) + '. ' + upper(b) + '. ' + sequence + ' Lúc này, ' + effect + '.',
    ][i % 8];
    assert(!body.includes('undefined'));
    const stem = [
      upper(a) + ', ' + b + '. Tôi ' + start + ' rồi ' + step + '. Muốn kiểm tra điều gì xảy ra khi ' + last,
      upper(a) + ' nhưng ' + b + '. Tôi vào ' + object + ' để ' + step + '. Nếu vẫn thử ' + last + ' thì sao',
      'Sau khi kiểm tra ' + a + ' và ' + b + ', tôi ' + start + '. Tôi ' + step + ' rồi ' + button,
      'Nhóm đã kiểm tra hai điều kiện, ' +
        a +
        ' và ' +
        b +
        '. Trên ' +
        object +
        ', tôi ' +
        step +
        ' và thử ' +
        last,
      'Tôi cần rà thao tác ' +
        last +
        ' trong ' +
        object +
        '. Bối cảnh là ' +
        a +
        ' và ' +
        b +
        '. Tôi vừa ' +
        step,
    ][i % 5];
    const doc = {
      id: 'trial-chain-' + key,
      moduleNameVi: module,
      questionType: 'Quy trình',
      questionVi: 'Quy trình ' + last + ' trong ' + object + ' diễn ra thế nào?',
      answerVi: body,
      tags: [object, last],
    };
    return paired('chain-' + key, stem, module, {
      ...check(stem, doc),
      doc,
      input: new RegExp(norm(last)),
      result: new RegExp(norm(effect)),
      dependencies: { conditions: [a, b], actions, forbidden },
      format: i % 8,
    });
  });
}
