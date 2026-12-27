// Independent synthetic procedures. One document per module with paired
// counterfactuals. The expected branch is annotated before either MCP run.
import { modules } from './panel.mjs';
import { paired, isolation } from './unseen.mjs';
import { norm } from './history.mjs';
import { settingValidation } from './setting-validation.mjs';
import assert from 'node:assert/strict';
// Module | screen | fixed prerequisite | subject | state pair | action | command | positive observation
const records = `
1da3|danh sách nhà tài trợ|đợt vận động đã mở|địa chỉ nhận|còn hiệu lực|không còn hiệu lực|chọn nhà tài trợ|gửi thư cảm ơn|thư được đưa vào hàng đợi
f4a4|sổ cấp bản che|chủ dữ liệu đã ký|yêu cầu|không bị khóa|bị khóa|chọn vùng che|xuất bản che|bản che được tạo cho bộ phận kiểm tra
0bee|lịch kỹ thuật lưu động|kỹ thuật viên đã xác nhận|khu vực|có xe trống|không có xe trống|chọn điểm gặp|điều xe hỗ trợ|xe được gán cho lượt sửa chữa
5dc2|kho ghi âm tư vấn|giám sát đã đăng ký|cuộc gọi|đã kết thúc|chưa kết thúc|nhập mã máy|trích đoạn ghi âm|đoạn âm thanh được lưu vào hồ sơ đào tạo
8ca9|bộ mẫu trang chủ|bố cục đã lưu|mẫu|hợp lệ|không hợp lệ|chọn chi nhánh thử|áp dụng bố cục|bố cục được cập nhật tại chi nhánh
e7fc|thư viện chữ ký|tên miền đã xác minh|chữ ký|đã duyệt|chưa duyệt|chọn hộp thư|gắn chữ ký chung|chữ ký được bổ sung vào cuối thư
f133|phiếu cân hàng|cân đã hiệu chuẩn|kiện hàng|không bị giữ|bị giữ|quét tem cân|ghi trọng lượng|khối lượng được ghi nhận trên phiếu
cf11|danh sách khách dự triển lãm|gian trưng bày đã mở|khách mời|có thẻ vào|không có thẻ vào|chọn khu đón|cấp mã tham quan|mã tham quan được gửi cho khách
d5bd|bảng chia lô giao|kho đã xác nhận|đơn vận chuyển|còn chỗ|không còn chỗ|nhập số kiện|xếp lô giao|lô giao được tạo tại bến
fc49|bảng giá thành viên|bảng giá đã công bố|hạng thẻ|không bị khóa|bị khóa|chọn nhóm hàng|tra giá ưu đãi|giá ưu đãi được hiển thị
3535|hộp tin nhắc khám|lịch khám đã lập|người nhận|có mã hẹn|không có mã hẹn|chọn khung giờ|đặt tin nhắc khám|tin nhắc được lưu vào lịch phát
25ab|trung tâm phân luồng|nhóm tư vấn đang trực|khách|đã đồng ý|chưa đồng ý|chọn nhánh hỗ trợ|chuyển cuộc trò chuyện|hội thoại được chuyển sang nhóm tư vấn
e9b4|bảng mẫu ZNS giao nhận|đơn giao đã đóng gói|mẫu vận chuyển|hợp lệ|không hợp lệ|nhập mã bưu gửi|thông báo lịch giao|mã bưu gửi được bổ sung vào tin
e0f9|hòm đề cử nội bộ|đợt đề cử đang mở|ứng viên|đã xác nhận|chưa xác nhận|chọn tổ chuyên môn|gửi đề cử|tên ứng viên được đưa vào danh sách xem xét
be7d|trình kết nối lịch|lịch nguồn đã chia sẻ|tài khoản nhận|không bị khóa|bị khóa|chọn lịch cá nhân|nhận sự kiện|sự kiện được tạo trên lịch cá nhân
2546|bảng lỗi Google Sheets|dòng lỗi đã sửa|trang đích|có cột khóa|không có cột khóa|nhập số dòng|đọc lại dòng lỗi|giá trị được cập nhật trong bản xem thử
f442|bảng quà KiotViet|hóa đơn đã thanh toán|mã quà|còn hạn|không còn hạn|quét phiếu tặng|đổi quà tại quầy|quà được ghi nhận trên biên lai
b1c4|lịch nghỉ KiotViet Salon|ca chiều đã mở|ghế chờ|không bị khóa|bị khóa|chọn ghế chờ|xếp lượt chờ|số thứ tự được gửi cho khách
381a|sổ vị trí trống|định biên đã duyệt|tổ tiếp nhận|có suất trống|không có suất trống|nhập mã ứng viên|giữ vị trí|vị trí được giữ cho ứng viên
cec6|hộp câu hỏi họp tuần|cuộc họp đã lên lịch|người hỏi|đã đăng ký|chưa đăng ký|nhập nội dung hỏi|gửi câu hỏi trước|câu hỏi được đưa vào chương trình họp
ae2d|sổ bàn giao tài khoản|quản lý đã xác nhận|mã bàn giao|hợp lệ|không hợp lệ|nhập số biên bản|xác nhận bàn giao|mốc bàn giao được ghi nhận
ddfd|sổ đăng ký tủ đồ|nhân viên đang làm việc|phiếu nhận|đã ký|chưa ký|chọn tầng làm việc|cấp tủ cá nhân|mã tủ được gán cho nhân viên
ae9b|bảng đối chiếu ngân hàng|sao kê đã nhập|bút toán|không bị khóa|bị khóa|chọn dòng sao kê|ghép bút toán|dòng sao kê được đánh dấu đã ghép
275b|kế hoạch hội nghị|dự toán đã ký|đợt chi|có nguồn vốn|không có nguồn vốn|chọn địa điểm họp|giữ kinh phí hội trường|kinh phí được giữ theo địa điểm
40a5|phiếu thanh toán đào tạo|khóa học đã kết thúc|chứng chỉ|còn giá trị|không còn giá trị|nhập mã lớp|trình học phí|phiếu được gửi tới phòng nhân sự
5b01|sổ tiền gửi kỳ hạn|ngân hàng đã xác nhận|tài khoản quỹ|không bị phong tỏa|bị phong tỏa|chọn khoản gửi|tái tục khoản gửi|kỳ hạn mới được lưu
9093|hộp góp ý thu chi|thủ quỹ đang trực|người gửi|có mã giao dịch|không có mã giao dịch|nhập nội dung góp ý|chuyển góp ý|góp ý được gửi tới thủ quỹ
4c60|danh sách thu hộ|bảng kê đã duyệt|đại lý|đã đối chiếu|chưa đối chiếu|chọn đợt thu hộ|tạo phiếu gộp|phiếu gộp được tạo theo đại lý
76c7|biên bản bù trừ|hai bên đã ký|cặp công nợ|hợp lệ|không hợp lệ|nhập số tham chiếu|bù trừ chéo|số dư hai bên được cập nhật
dea2|thẻ ra vào nhà máy|hồ sơ đã xác minh|ảnh thẻ|đã duyệt|chưa duyệt|chọn cổng chính|in thẻ nhân sự|thẻ được tạo theo cổng
3de2|phiếu thay đổi chức danh|điều động đã ký|phụ lục|không bị khóa|bị khóa|nhập ngày bổ nhiệm|đổi chức danh|chức danh được cập nhật trên phụ lục
3dd7|sổ tái khám tai nạn|bác sĩ đã hẹn|nhân viên|có giấy chuyển viện|không có giấy chuyển viện|chọn ngày tái khám|đặt xe tái khám|lịch xe được gửi tới nhân viên
bb02|hồ sơ cấp lại thẻ|đơn cấp lại đã ký|mã đơn vị|còn hiệu lực|không còn hiệu lực|chọn lý do cấp lại|nộp đơn cấp lại|số tiếp nhận được tạo mới
9a1a|sổ xin nghỉ học|lớp học đã xếp lịch|ngày đăng ký|không bị khóa|bị khóa|chọn buổi học|nộp đơn nghỉ học|đơn được chuyển sang chờ duyệt
5dd5|bảng phụ cấp xăng xe|quãng đường đã xác minh|nhân viên|có định mức|không có định mức|nhập mã tuyến|tính tiền xăng|tiền xăng được cộng vào khoản phụ cấp
578a|đơn ứng theo chuyến|lệnh đi đã ký|trưởng đoàn|đã nhận lịch|chưa nhận lịch|chọn chuyến đi|trình khoản ứng|khoản ứng được gửi đến kế toán
c288|sổ xuất dữ liệu nhân sự|kiểm tra viên đã đăng nhập|mã phiên|hợp lệ|không hợp lệ|nhập mã máy tính|truy vết lượt tải|danh sách lượt tải được hiển thị
0f1b|thư viện nội quy|bản gốc đã lưu|phiên bản áp dụng|đã ký|chưa ký|chọn nhóm thử việc|công bố nội quy|nội quy được gửi đến nhóm thử việc
8c0c|phiếu ủy quyền thuế|người nộp đã kê khai|mã số thuế|không bị khóa|bị khóa|chọn đơn vị nhận|gửi giấy ủy quyền|giấy ủy quyền được lưu tại đơn vị nhận
7828|sổ trợ cấp nhà trẻ|nhân viên đã đăng ký|hồ sơ con|có giấy xác nhận|không có giấy xác nhận|nhập tháng học|xin trợ cấp học phí|học phí được ghi nhận trong đợt trợ cấp
7a58|sổ công ngoại tỉnh|lệnh điều động đã duyệt|đợt công tác|còn hạn|không còn hạn|chọn trạm làm việc|chấm công lưu động|giờ đến được lưu theo trạm
f2eb|bảng tiêu chí kiểm định|mẫu đánh giá đã lập|thang phân loại|không bị khóa|bị khóa|nhập số bậc|chia bậc đánh giá|bậc mới được tạo trong thang phân loại
6c8f|sổ góp mục tiêu|đợt góp đã mở|nhóm thành viên|có người đại diện|không có người đại diện|chọn mục tiêu chung|đăng ký đóng góp|mức đóng góp được ghi nhận
719b|danh mục chỉ số vùng|khung vùng đã duyệt|khu vực|đã phân tuyến|chưa phân tuyến|chọn loại địa bàn|gắn chỉ số vùng|chỉ số được gán cho địa bàn
bf2e|phiếu mục tiêu dự phòng|quản lý đã đăng ký|mã nhiệm vụ|hợp lệ|không hợp lệ|nhập tỷ lệ thay thế|giao mục tiêu thay thế|mục tiêu được gửi tới người nhận
5ccf|bảng xếp hạng tuần|dữ liệu đã tổng hợp|ban điều hành|đã xác nhận|chưa xác nhận|chọn tuần báo cáo|xếp hạng tổ|thứ hạng được hiển thị theo tổ
f6ad|bộ quy tắc làm tròn|mức chuẩn đã nhập|hồ sơ tính điểm|không bị khóa|bị khóa|chọn số lẻ|làm tròn điểm|điểm được cập nhật theo độ chính xác
2d1b|sổ phân công phản biện|đợt rà soát đã mở|phòng chuyên môn|có phản biện viên|không có phản biện viên|chọn tổ kiểm tra|mời phản biện|lời mời được gửi cho phản biện viên
781b|lịch giao tờ rơi|bộ mẫu đã in|đợt quảng bá|còn hiệu lực|không còn hiệu lực|quét biển cửa hàng|xác nhận phát mẫu|lượt phát mẫu được ghi nhận
2198|sổ cấp quyền in|tổ trưởng đã ký|máy in|không bị khóa|bị khóa|chọn nhóm chứng từ|cho phép in thử|quyền in được cấp cho nhóm
00a1|phiếu thử tải dự án|đợt chạy đã lên lịch|nhóm hạ tầng|có máy thử|không có máy thử|chọn cụm máy|đặt lịch thử tải|lịch thử được gửi cho nhóm hạ tầng
1876|sổ phân việc cuối tuần|đầu việc đã lập|người trực|đã nhận ca|chưa nhận ca|nhập thời lượng|phân việc đột xuất|nhiệm vụ được gán cho người trực
`
  .trim()
  .split('\n')
  .map((r) => r.split('|'));
const upper = (s) => s[0].toUpperCase() + s.slice(1);
export function nested() {
  const names = new Map(modules.map((m) => [m.id.slice(5, 9), m.nameVi]));
  assert.equal(records.length, 52);
  assert.deepEqual(new Set(records.map((r) => r[0])), new Set(names.keys()));
  const extra = settingValidation();
  const checks = [0, 1].map(() => isolation('reports/qa-uat-round-five.json.gz', extra));
  return records.flatMap(([key, screen, pre, owner, good, bad, prep, decision, yes], i) => {
    const module = names.get(key);
    const positive = owner + ' ' + good,
      negative = owner + ' ' + bad;
    const no = 'hệ thống từ chối thao tác ' + decision;
    const actions = ['mở ' + screen, prep, decision];
    const seq = upper(actions[0]) + '. ' + upper(prep) + '. Nhấn ' + decision + '.';
    const style = i % 5;
    // Two literal branches, a negated conjunction, a negated disjunction,
    // a negation of a negative property, or a direct rule read from a nested request.
    const allowed = [
      positive,
      positive + ' và ' + pre,
      'không phải (' + negative + ' hoặc phiên bị khóa)',
      'không phải là ' + negative,
      positive,
    ][style];
    const blocked = [
      negative,
      'không phải (' + positive + ' và ' + pre + ')',
      negative + ' hoặc phiên bị khóa',
      negative,
      negative,
    ][style];
    const header = style === 2 ? 'Điều kiện: ' + pre + ' và phiên không bị khóa. ' : 'Điều kiện: ' + pre + '. ';
    const branches = ['Nếu ' + allowed + ', ' + yes + '.', 'Nếu ' + blocked + ', ' + no + '.'];
    if (i % 2 === 0) branches.reverse();
    const doc = {
      id: 'decision-trial-' + key,
      moduleNameVi: module,
      questionType: 'Kiểm soát nghiệp vụ',
      questionVi: 'Trong ' + screen + ', việc ' + decision + ' phụ thuộc điều kiện nào?',
      answerVi: header + seq + ' ' + branches.join(' '),
      tags: [screen, decision],
    };
    return [0, 1].flatMap((variant) => {
      const fact = variant ? negative : positive,
        reverse = variant ? positive : negative;
      const state = [
        'không phải là ' + reverse,
        fact,
        'phiên không bị khóa và ' + fact,
        fact,
        'không đúng là không phải ' + fact,
      ][style];
      const stem = [
        upper(pre) +
          '. Tôi xác nhận ' +
          state +
          '. Trong ' +
          screen +
          ', tôi ' +
          prep +
          ' rồi nhấn ' +
          decision,
        'Nhóm trực đã kiểm tra, ' +
          pre +
          '. ' +
          upper(state) +
          '. Tôi mở ' +
          screen +
          ', ' +
          prep +
          ' và thử ' +
          decision,
        'Tôi đang ở ' +
          screen +
          '. ' +
          upper(pre) +
          ', ' +
          state +
          '. Sau bước ' +
          prep +
          ', tôi muốn ' +
          decision,
        'Khi ' +
          pre +
          ', tôi rà lại và biết ' +
          state +
          '. Tôi vào ' +
          screen +
          ' để ' +
          prep +
          '. Bước tiếp theo là ' +
          decision,
      ][i % 4];
      const effect = variant ? no : yes;
      return paired('nested-' + key + '-' + variant, stem, module, {
        ...checks[variant](stem, doc),
        variant,
        style,
        doc,
        input: new RegExp(norm(decision)),
        result: new RegExp('^' + norm(effect) + '$'),
        dependencies: {
          conditions: [pre, variant ? blocked : allowed],
          actions,
          forbidden: variant ? yes : no,
        },
      });
    });
  });
}
