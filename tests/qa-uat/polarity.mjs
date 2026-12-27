// New documents and counterfactuals after round six. Neither the server nor
// its responses supply the desired result. Each row is a hypothetical rule.
import { modules } from './panel.mjs';
import { isolation, paired } from './unseen.mjs';
import { norm } from './history.mjs';
import { settingScenarios } from './setting-scenarios.mjs';
import assert from 'node:assert/strict';
// Module | fixed prerequisite | screen | changing subject | middle step | final action | effect
const records = `
1da3|đại diện đã xác nhận|sổ khách giới thiệu|mã giới thiệu|nhập tên người mời|ghép người giới thiệu|tên người mời được lưu trên hồ sơ khách
f4a4|người giám hộ đã ký|sổ cấp bản đọc|phiếu ủy thác|chọn bên nhận|tạo bản đọc giới hạn|bản đọc được gửi cho bên nhận
0bee|trạm đã nhận yêu cầu|lịch lấy hàng tận nhà|hộ gia đình|chọn giờ lấy hàng|hẹn lấy máy|giờ lấy máy được ghi nhận
5dc2|điện thoại viên đang trực|bảng chuyển máy|phòng trực|nhập số nội bộ|nối cuộc gọi ưu tiên|cuộc gọi được chuyển tới phòng trực
8ca9|giao diện đã lưu|kho phông chữ|gói phông|chọn kiểu chữ|đổi phông tiêu đề|tiêu đề được cập nhật
e7fc|kịch bản thư đã duyệt|lịch chúc mừng|tệp địa chỉ|chọn dịp kỷ niệm|lập lịch chúc mừng|ngày gửi được ghi nhận
f133|thùng rỗng đã cân|sổ bao bì tái sử dụng|mã bao bì|quét tem thùng|nhận lại thùng|vỏ thùng được cộng vào kho bao bì
cf11|ấn phẩm đã in|sổ đăng ký nhận sách|thẻ độc giả|chọn đầu sách|cấp sách mẫu|sách mẫu được gán cho độc giả
d5bd|bên bán đã ký|phiếu đặt cọc|khách mua|nhập số đặt cọc|ghi sổ đặt cọc|tiền đặt cọc được ghi nhận trên hợp đồng
fc49|sản phẩm đã kiểm định|sổ cấp tem bảo hành|đại lý|quét tem bảo hành|liên kết tem|tem được gắn với sản phẩm
3535|thuê bao đã đăng ký|sổ gửi mã xác nhận|mẫu xác nhận|nhập mã giao dịch|gửi mã một lần|tin được đưa vào hàng chờ
25ab|người trực đã tiếp nhận|bảng ghi chú hội thoại|kênh tiếp nhận|chọn nhãn nội bộ|lưu ghi chú riêng|ghi chú được lưu theo hội thoại
e9b4|vận đơn đã phát|sổ tin ZNS báo nhận|mã mẫu|chọn bưu cục|phát tin báo nhận|tin được gửi tới người nhận
e0f9|tổ chức đã duyệt|sổ biểu quyết từ xa|mã biểu quyết|chọn danh sách ứng viên|bỏ phiếu từ xa|số phiếu được cập nhật
be7d|đầu mối đã xác nhận|danh sách trao đổi tệp|nhà cung cấp|chọn thư mục nhận|kết nối máy nhận|máy nhận được ghi nhận
2546|cột tham chiếu đã ghép|bảng lịch sử Google Sheets|người nhập|chọn dòng tham chiếu|xem nguồn dòng|tên trang nguồn được hiển thị
f442|hàng nhận đã đếm|sổ kiểm hàng KiotViet|điểm nhận|quét thùng giao|đối soát thùng|thùng được đánh dấu đã kiểm
b1c4|kỹ thuật viên đang trực|sổ chọn chuyên viên KiotViet Salon|gói chăm sóc|chọn chuyên viên|đặt suất tư vấn|suất tư vấn được gán cho chuyên viên
381a|ngân sách đã duyệt|danh sách vị trí kiêm nhiệm|quyết định bổ nhiệm|chọn chức vụ phụ|ghi chức vụ phụ|chức vụ được bổ sung vào sơ đồ
cec6|chủ đề đã tạo|sổ mời thảo luận|đường dẫn mời|nhập tên khách mời|mời người đọc|lời mời được gửi tới người đọc
ae2d|tài khoản đã xác minh|phiếu mở phiên ngoài giờ|người đăng nhập|chọn thời lượng|xin phiên bổ sung|phiên bổ sung được tạo mới
ddfd|vị trí đã sắp xếp|sổ cấp chỗ ngồi|nhân sự mới|chọn dãy bàn|đặt chỗ làm việc|số bàn được gán cho nhân viên
ae9b|kỳ trước đã kết thúc|bảng số dư đầu năm|tài khoản nhận|chọn tài khoản nguồn|chuyển số đầu năm|số đầu năm được cập nhật
275b|kế hoạch mua xe đã duyệt|bảng chia vốn|khoản cấp|nhập tỷ lệ chia|chia vốn theo vùng|vốn được phân bổ theo vùng
40a5|hành trình đã xác minh|bảng kê phí cầu đường|biên lai thu phí|chọn tuyến đường|nộp phí cầu đường|phí được ghi nhận vào bảng kê
5b01|kế toán đã kiểm đếm|sổ nhận ngoại tệ|giấy đổi tiền|nhập mã ngoại tệ|ghi sổ ngoại tệ|số dư ngoại tệ được cập nhật
9093|thủ quỹ đã đăng nhập|kênh trao đổi tạm thu|người nộp|nhập nội dung xác minh|yêu cầu bổ sung biên lai|tin nhắn được gửi đến người nộp
4c60|ca thu đã kết thúc|sổ thu trả góp|điểm thu|nhập mã đợt trả|ghi kỳ trả góp|kỳ trả góp được đánh dấu đã nhận
76c7|đối tác đã đối chiếu|phiếu lùi hạn nợ|hồ sơ gia hạn|nhập ngày hẹn trả|dời hạn nợ|ngày hẹn được lưu vào sổ nợ
dea2|nhân viên đã xác minh|bảng thông tin hộ chiếu|bản ghi công tác|nhập nước đến|đăng ký đi nước ngoài|tên nước được ghi nhận
3de2|hồ sơ đã ký|sổ điều khoản bảo mật|phụ lục riêng|chọn nhóm tài liệu|gắn điều khoản|điều khoản được đưa vào hợp đồng
3dd7|nhân chứng đã ký|sổ tiếp nhận lời khai|mã biên bản|chọn nơi xảy ra|lập hồ sơ lời khai|lời khai được lưu theo biên bản
bb02|người lao động đã khai báo|sổ quyền lợi gia đình|người thân|chọn nhóm bảo hiểm|đăng ký bảo hiểm thêm|người thân được bổ sung vào danh sách
9a1a|tổ trưởng đã ký|phiếu xin học ca tối|người xin học|nhập ngày khai giảng|trình đơn học nghề|đơn được gửi cho phòng đào tạo
5dd5|đợt lương đã mở|bảng trả theo sản lượng|định mức cá nhân|nhập số sản phẩm|tính khoản sản lượng|tiền sản lượng được cộng vào bảng lương
578a|khoản ứng đã giải ngân|sổ tất toán sớm|phiếu hoàn ứng|nhập số hoàn|tất toán trước hạn|số dư ứng được cập nhật
c288|đợt đối chiếu đã mở|sổ kiểm tra truy vấn|lệnh kiểm tra|chọn khoảng giờ|xem danh sách truy vấn|lượt truy vấn được hiển thị theo giờ
0f1b|lịch làm việc đã lập|bảng áp dụng ca gãy|mẫu ca|chọn tổ phục vụ|gán ca gãy|ca gãy được gán cho tổ
8c0c|tháng tính thuế đã mở|danh sách hồ sơ bổ sung|người kê khai|nhập mã tiếp nhận|đính kèm bản khai|bản khai được lưu theo mã tiếp nhận
7828|chương trình đã công bố|phiếu cấp học bổng|người đại diện|chọn năm học|đề cử học bổng|hồ sơ được gửi cho hội đồng
7a58|người trực đã đăng ký|sổ giao ca giữa ngày|máy quẹt|quét mã ca|ghi thời điểm đổi ca|thời điểm đổi ca được ghi nhận
f2eb|mốc đánh giá đã duyệt|bảng đối chiếu minh chứng|tệp đính kèm|chọn hạng đánh giá|xác nhận minh chứng|tệp được đánh dấu đã kiểm
6c8f|kỳ đánh giá đang mở|bảng tổng hợp mục tiêu vùng|mã nhóm|chọn khu vực|gom mục tiêu vùng|chỉ tiêu được gán theo vùng
719b|cây phân loại đã duyệt|sổ liên kết đơn vị đo|định danh đơn vị|nhập ký tự viết tắt|liên kết đơn vị|đơn vị được gắn vào danh mục
bf2e|quản lý đã giao việc|sổ chia mục tiêu cá nhân|người nhận thay|nhập mức nhận|nhận chỉ tiêu bổ sung|mức bổ sung được ghi nhận
5ccf|số liệu đã khóa|bảng so sánh hiệu suất|tổ tham chiếu|chọn kỳ quy đổi|tính điểm tương đối|điểm tương đối được hiển thị
f6ad|lịch chấm đã xác nhận|bảng định nghĩa hệ số|hệ số vùng|chọn cấp quản lý|gắn hệ số vùng|hệ số được ghi nhận theo cấp
2d1b|kỳ chấm đang mở|sổ nhắc nộp minh chứng|quy tắc nhắc|nhập giờ gửi|lên lịch nhắc nộp|lịch nhắc được tạo cho từng nhóm
781b|điểm bán đã đăng ký|lịch trưng bày sản phẩm|mã tủ kệ|quét mã gian|xác nhận trưng bày|ảnh kệ được lưu theo gian
2198|quản lý đã ký|sổ phân quyền theo vùng|giấy phân công|chọn cụm tỉnh|giới hạn vùng đọc|phạm vi đọc được cập nhật
00a1|nguồn lực đã phê duyệt|lịch kiểm tra chất lượng|trưởng nhóm|chọn hạng mục thử|lập lịch kiểm tra|lịch kiểm tra được gửi cho đội dự án
1876|ngày trực đã chốt|danh sách hỗ trợ chéo|tổ tiếp viện|nhập số giờ hỗ trợ|điều phối nhân lực|giờ hỗ trợ được ghi nhận
`
  .trim()
  .split('\n')
  .map((s) => s.split('|'));
const upper = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export function polarity() {
  const extra = settingScenarios();
  const checks = [0, 1].map(() => isolation('reports/qa-uat-round-six.json.gz', extra));
  const names = new Map(modules.map((m) => [m.id.slice(5, 9), m.nameVi]));
  assert.equal(records.length, 52);
  assert.deepEqual(new Set(records.map((r) => r[0])), new Set(names.keys()));
  return records.flatMap(([key, pre, screen, owner, middle, command, success], i) => {
    const module = names.get(key);
    const [yes, no] = [
      ['hợp lệ', 'không hợp lệ'],
      ['còn hiệu lực', 'không còn hiệu lực'],
      ['có mã xác nhận', 'không có mã xác nhận'],
      ['không bị khóa', 'bị khóa'],
      ['đã duyệt', 'chưa duyệt'],
      ['hoạt động', 'không hoạt động'],
    ][i % 6].map((v) => owner + ' ' + v);
    const style = i % 4;
    const extraState = style === 3 ? ' và đợt thử chưa đóng' : '';
    const allowed = [
      yes,
      'không phải ' + no,
      yes + ' và ' + pre,
      'không phải (' + no + ' hoặc đợt thử đã đóng)',
    ][style];
    const blocked = [no, no, 'không phải (' + yes + ' và ' + pre + ')', no + ' hoặc đợt thử đã đóng'][style];
    const refusal = 'hệ thống chặn yêu cầu ' + command;
    const branches = ['Nếu ' + allowed + ', ' + success + '.', 'Nếu ' + blocked + ', ' + refusal + '.'];
    if (i % 3 === 0) branches.reverse();
    const actions = ['mở ' + screen, middle, command];
    const procedure =
      i % 2 === 0
        ? 'Người dùng ' + actions[0] + '. Tiếp theo, ' + middle + '. Nhấn ' + command + '.'
        : upper(actions[0]) + ', sau đó ' + middle + '. Cuối cùng, bấm ' + command + '.';
    const doc = {
      id: 'polarity-check-' + key,
      moduleNameVi: module,
      questionType: 'Quy trình',
      questionVi: 'Điều kiện nào quyết định việc ' + command + ' trên ' + screen + '?',
      answerVi: 'Điều kiện ban đầu: ' + pre + extraState + '. ' + procedure + ' ' + branches.join(' '),
      tags: [command, screen],
    };
    return [0, 1].flatMap((variant) => {
      const actual = variant ? no : yes,
        opposite = variant ? yes : no;
      const state = [
        'không đúng là không phải ' + actual,
        'không phải rằng ' + opposite,
        'không phải là ' + opposite,
        'không đúng là ' + opposite,
      ][style];
      const stem = [
        'Tôi mở ' +
          screen +
          ' sau khi biết ' +
          pre +
          extraState +
          '. Qua rà soát, ' +
          state +
          '. Tôi ' +
          middle +
          ' và bấm ' +
          command,
        'Trên ' +
          screen +
          ', ' +
          pre +
          extraState +
          '. Kết quả xác minh cho thấy ' +
          state +
          '. Nhân viên ' +
          middle +
          ' rồi thử ' +
          command,
        'Trước bước ' +
          middle +
          ', tôi kiểm tra lại ' +
          screen +
          '. ' +
          upper(pre) +
          extraState +
          '. ' +
          upper(state) +
          '. Sau đó tôi nhấn ' +
          command,
      ][i % 3];
      return paired('polarity-' + key + '-' + variant, stem, module, {
        ...checks[variant](stem, doc),
        doc,
        variant,
        style,
        input: new RegExp(norm(command)),
        result: new RegExp('^' + norm(variant ? refusal : success) + '$'),
        dependencies: {
          conditions: [pre + extraState, variant ? blocked : allowed],
          actions,
          forbidden: variant ? success : refusal,
        },
      });
    });
  });
}
