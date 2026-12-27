// Final independent panel authored after the second freeze. These fictitious
// operating procedures never enter the production knowledge directory.
import assert from 'node:assert/strict';
import { modules } from './panel.mjs';
import { paired, isolation } from './unseen.mjs';
import { chains } from './chains.mjs';
import { settings } from './settings.mjs';
import { norm } from './history.mjs';

// Area, object, initial state, dependent state, preparation, decision, observation.
const records = `
1da3|hồ sơ gia đình|chủ hộ đã xác thực|thành viên còn liên kết|nhập ngày sinh|lập danh sách sinh nhật|ngày sinh được bổ sung vào lịch gia đình
f4a4|bản trích xuất hỗ trợ|tệp đã mã hóa|thời hạn còn hiệu lực|chọn nhóm pháp chế|cấp bản sao giới hạn|đường dẫn được gửi đến nhóm pháp chế
0bee|sổ máy cho mượn|máy đã sát khuẩn|thẻ còn hạn|quét thẻ mượn|xuất máy dự phòng|máy dự phòng được gán cho người mượn
5dc2|danh bạ trực tuyến|người gọi đã xác thực|đường truyền còn ổn định|nhập mã phòng|kết nối phiên họp|cuộc gọi được chuyển sang phòng họp
8ca9|gói ngôn ngữ|bản dịch đã duyệt|gói còn hiệu lực|chọn vùng áp dụng|đổi ngôn ngữ mặc định|giao diện được cập nhật theo vùng
e7fc|danh sách thư trả lại|địa chỉ đã sửa|sự đồng ý còn hiệu lực|chọn thư lỗi|phục hồi địa chỉ nhận|địa chỉ được đưa vào danh sách hợp lệ
f133|khu hàng cách ly|mẫu đã đạt chuẩn|niêm phong còn nguyên|quét nhãn kiện|giải phóng kiện hàng|kiện hàng được chuyển sang khu khả dụng
cf11|bảng phân nhóm sự kiện|khách đã tham dự|mã mời còn hạn|chọn buổi giới thiệu|ghi danh khách mời|lượt tham dự được ghi nhận
d5bd|hồ sơ gia hạn|khách đã ký|bảo lãnh còn hạn|nhập ngày đáo hạn|kéo dài thời hạn|mốc đáo hạn được cập nhật
fc49|danh mục hàng thay thế|mẫu gốc đã ngừng kinh doanh|mẫu mới còn bán|chọn mã tương đương|liên kết mẫu thay thế|mã tương đương được hiển thị tại mẫu gốc
3535|bảng mã phản hồi|đầu số đã đăng ký|từ khóa còn hiệu lực|nhập cú pháp|kích hoạt phản hồi nhanh|tin trả lời được gửi cho thuê bao
25ab|thư viện trả lời nhanh|nội dung đã duyệt|kênh còn kết nối|chọn ngôn ngữ|đăng mẫu hội thoại|mẫu hội thoại được đưa vào thư viện
e9b4|bảng hạn mức ZNS|nhãn hiệu đã xác thực|gói tin còn dư|nhập số lượt|dành lượt gửi ưu tiên|hạn mức chung được giảm tương ứng
e0f9|bảng góp ý ẩn danh|kỳ khảo sát đã đóng|khóa đọc còn hạn|chọn nhóm phản hồi|tổng hợp góp ý|bảng đếm được tạo theo nhóm
be7d|hồ sơ đối tác|đối tác đã đăng ký|chứng thư còn hạn|chọn miền tin cậy|đăng ký miền nhận|miền nhận được bổ sung vào hồ sơ
2546|sổ nhập Google Sheets|trang tính đã chia sẻ|liên kết còn hoạt động|chọn vùng nguồn|đọc thử tiêu đề|tên cột được hiển thị trong bản xem trước
f442|nhật ký trả hàng KiotViet|hàng đã kiểm đếm|mã đổi còn hạn|quét mã trả|ghép phiếu hoàn|mã trả được ghi nhận trên phiếu gốc
b1c4|sổ liệu trình KiotViet Salon|khách đã thanh toán|thẻ còn lượt|chọn buổi chăm sóc|trừ lượt sử dụng|số buổi còn lại được cập nhật
381a|bảng ủy nhiệm|giám đốc đã ký|nhiệm kỳ còn hạn|chọn cấp phó|giao quyền điều hành|cấp phó được gán vào vị trí tạm quyền
cec6|bảng tin nội bộ|bài viết đã duyệt|đợt truyền thông còn mở|chọn bình luận nổi bật|ghim lời nhắn|lời nhắn được đưa vào đầu bảng tin
ae2d|trang thiết bị tin cậy|chủ máy đã xác nhận|mã đăng ký còn hạn|quét mã đăng ký|ghi danh thiết bị|thiết bị được bổ sung vào danh sách tin cậy
ddfd|danh sách cố vấn|nhân viên đã qua đào tạo|chương trình còn chỗ|chọn người hướng dẫn|ghép cặp cố vấn|tên cố vấn được ghi nhận trên hồ sơ
ae9b|bảng chênh lệch ngoại tệ|tỷ giá đã nhập|niên độ còn mở|chọn loại tiền|đánh giá lại số dư|chênh lệch được ghi nhận theo loại tiền
275b|dự toán mua thiết bị|kế hoạch đã duyệt|nguồn cấp còn dư|nhập mã yêu cầu|giữ ngân sách mua sắm|khoản dự kiến được giữ cho yêu cầu
40a5|tập hóa đơn tiếp khách|buổi họp đã kết thúc|suất chi còn dư|chọn khách mời|nộp bảng kê|bảng kê được gửi tới kế toán
5b01|sổ giao ca thủ quỹ|ca trước đã đóng|két còn niêm phong|quét mã két|nhận tiền đầu ca|số đầu ca được ghi nhận
9093|hòm thư chứng từ|biên lai đã quét|hạn giải đáp còn hiệu lực|chọn người nhận|chuyển thắc mắc|người nhận được gửi bản chụp biên lai
4c60|bộ phiếu in liên tục|máy in đã kết nối|dải số còn trống|nhập số liên|cấp số phiếu|số mới được gán cho từng liên
76c7|hộp thư nhắc nợ|dư nợ đã xác nhận|địa chỉ còn hợp lệ|chọn mẫu lịch sự|lập thư nhắc|thư nhắc được lưu vào bản nháp
dea2|sổ người thân|nhân viên đã khai báo|giấy tờ còn hạn|nhập mối quan hệ|đặt liên hệ khẩn cấp|tên liên hệ được hiển thị trên thẻ nhân viên
3de2|sổ lưu hợp đồng|văn bản đã ký|hộp lưu còn chỗ|quét nhãn hộp|xếp bản giấy|vị trí được lưu trong mục tra cứu
3dd7|sổ bồi hoàn|thiệt hại đã xác định|quyết định còn hiệu lực|nhập giá trị|phát hành thông báo bồi hoàn|thông báo được gửi tới người liên quan
bb02|bảng thu bảo hiểm|kỳ thu đã mở|thẻ còn hiệu lực|chọn địa bàn|kết xuất danh sách thu|danh sách được tạo theo địa bàn
9a1a|sổ xin làm từ xa|máy tính đã đăng ký|tuần làm việc còn mở|nhập địa điểm|xin làm từ xa|đơn được gửi đến trưởng bộ phận
5dd5|danh sách trả lương|lương đã duyệt|tài khoản còn hoạt động|chọn ngân hàng|lập lệnh chi lương|lệnh được tạo cho ngân hàng nhận
578a|sổ giải ngân ứng lương|phiếu ứng đã duyệt|quỹ còn đủ tiền|quét thẻ nhân viên|xác nhận nhận tiền|ngày giải ngân được ghi nhận
c288|báo cáo truy cập hồ sơ|kiểm toán đã ký|phạm vi còn hiệu lực|nhập mã đợt|lập bản sao nhật ký|bản sao được tạo theo mã đợt
0f1b|thư viện ca linh hoạt|lịch tuần đã công bố|tổ thử còn hoạt động|chọn khoảng giờ|đặt giờ nghỉ giữa ca|khoảng nghỉ được bổ sung vào ca
8c0c|sổ quyết toán năm|tờ khai đã duyệt|chữ ký còn hạn|nhập mã cá nhân|cấp chứng từ khấu trừ|chứng từ được gửi cho cá nhân
7828|danh sách nghỉ dưỡng|nhân viên đã đăng ký|chuyến đi còn chỗ|chọn tuyến xe|giữ chỗ nghỉ dưỡng|số ghế được gán cho người đi
7a58|sổ làm thêm|ca chính đã chốt|hạn mức giờ còn dư|nhập giờ ra|xác nhận tăng giờ|giờ bổ sung được cộng vào sổ
f2eb|thư viện bằng chứng|tiêu chí đã công bố|kỳ nhận còn mở|chọn loại tệp|gắn mẫu minh chứng|mẫu được lưu theo tiêu chí
6c8f|bảng kế thừa chỉ tiêu|nhóm gốc đã duyệt|nhóm nhận còn mở|chọn nguồn sao chép|nhân bản nhóm|nhóm mới được tạo tại đơn vị nhận
719b|cây danh mục năng lực|thang đo đã duyệt|danh mục còn hiệu lực|nhập ký hiệu|tạo nhánh năng lực|ký hiệu được gán cho nhánh mới
bf2e|sổ phản hồi mục tiêu|phiếu đã phát hành|hạn góp ý còn mở|nhập lý do|đề nghị thương lượng|lý do được gửi đến người giao
5ccf|bảng tỷ lệ chuyển đổi|mẫu số đã xác minh|kỳ so sánh còn mở|chọn kênh bán|tính độ lệch|độ lệch được hiển thị theo kênh
f6ad|hồ sơ mẫu đánh giá|mẫu đã ký|chu kỳ còn mở|chọn cấp đánh giá|ấn định người chấm|người chấm được gán theo cấp
2d1b|danh sách kỳ đo|chu kỳ đã đăng ký|năm tài chính còn mở|nhập mốc chốt|đặt kỳ đánh giá|mốc chốt được lưu vào lịch
781b|sổ vật phẩm đi tuyến|điểm ghé đã xác minh|vật phẩm còn tồn|quét mã mẫu|bàn giao mẫu thử|số mẫu được trừ khỏi túi hàng
2198|sổ quyền tải tệp|cấp trên đã ký|mã ủy nhiệm còn hạn|chọn thư mục|cấp quyền tải bản sao|quyền tải được gán theo thư mục
00a1|bảng nguồn lực dự án|kế hoạch đã ký|nhóm kỹ thuật còn người|chọn vai trò|điều động kỹ sư|kỹ sư được bổ sung vào nhóm dự án
1876|danh sách việc định kỳ|mẫu việc đã duyệt|lịch còn hiệu lực|nhập chu kỳ|lên lịch lặp|việc kế tiếp được tạo theo chu kỳ
`
  .trim()
  .split('\n')
  .map((line) => line.split('|'));

const upper = (s) => s[0].toUpperCase() + s.slice(1);
export function transfer() {
  const check = isolation('reports/qa-uat-round-four.json.gz', [...chains(), ...settings()]);
  const names = new Map(modules.map((m) => [m.id.slice(5, 9), m.nameVi]));
  assert.equal(records.length, names.size);
  assert.deepEqual(new Set(records.map((r) => r[0])), new Set(names.keys()));
  return records.flatMap(([key, object, a, b, prep, decision, yes], i) => {
    const module = names.get(key),
      entry = 'vào ' + object;
    const actions = [entry, prep, decision];
    const opposite = b.replace(' còn ', ' không còn ');
    assert.notEqual(opposite, b);
    const no = 'hệ thống chặn thao tác ' + decision;
    const variant = i % 6,
      negative = variant === 2;
    const state = negative ? opposite : b,
      effect = negative ? no : yes;
    const procedure = upper(entry) + '. ' + upper(prep) + '. Nhấn ' + decision + '.';
    const answerVi = [
      'Điều kiện tiên quyết: ' + a + '. Chuẩn bị: ' + b + '. ' + procedure + ' Kết quả mong đợi: ' + yes + '.',
      'Chỉ khi ' +
        a +
        ' và ' +
        b +
        ', ' +
        entry +
        '. Tiếp đó, ' +
        prep +
        '. Sau đó, nhấn ' +
        decision +
        '. ' +
        upper(yes) +
        '.',
      'Điều kiện: ' + a + '. ' + procedure + ' Nếu ' + b + ', ' + yes + '. Nếu ' + opposite + ', ' + no + '.',
      upper(a) +
        '. ' +
        upper(b) +
        '. Người phụ trách ' +
        entry +
        '. Tiếp đến, ' +
        prep +
        '. Cuối cùng, bấm ' +
        decision +
        '. ' +
        upper(yes) +
        '.',
      'Trước khi bắt đầu: ' +
        a +
        ' và ' +
        b +
        '. ' +
        upper(entry) +
        ', rồi ' +
        prep +
        '. Nhấn ' +
        decision +
        '. Khi đó, ' +
        yes +
        '.',
      'Điều kiện: ' + a + '. ' + procedure + ' Nếu ' + opposite + ', ' + no + '. Nếu ' + b + ', ' + yes + '.',
    ][variant];
    const stem = [
      upper(a) + '. Tôi thấy ' + state + ' nên ' + entry + ', ' + prep + ' rồi thử ' + decision,
      'Tôi được giao rà lại ' +
        object +
        '. ' +
        upper(a) +
        ' và ' +
        state +
        '. Tôi đã thực hiện bước ' +
        prep +
        ' rồi mới ' +
        decision,
      'Ở ' +
        object +
        ', ' +
        a +
        ' nhưng ' +
        state +
        '. Tôi ' +
        prep +
        '. Muốn biết kết quả khi nhấn ' +
        decision,
      'Bên tôi ghi nhận ' +
        a +
        '. ' +
        upper(state) +
        '. Lúc thao tác trên ' +
        object +
        ' tôi ' +
        prep +
        ' rồi ' +
        decision,
    ][i % 4];
    const doc = {
      id: 'independent-flow-' + key,
      moduleNameVi: module,
      questionType: 'Nghiệp vụ',
      questionVi: 'Muốn ' + decision + ' tại ' + object + ' cần qua những bước nào?',
      answerVi,
      tags: [object, decision],
    };
    return paired('flow-' + key, stem, module, {
      ...check(stem, doc),
      doc,
      input: new RegExp(norm(decision)),
      result: new RegExp(norm(effect)),
      dependencies: { conditions: [a, state], actions, forbidden: negative ? yes : no },
      variant,
    });
  });
}
