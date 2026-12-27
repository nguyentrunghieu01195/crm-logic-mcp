// Final, post-freeze set. The reference is written before either server runs.
// Each row defines an independent hypothetical document and a matched control.
import { modules } from './panel.mjs';
import { isolation, paired } from './unseen.mjs';
import { allowed } from './allowed.mjs';
import { recheckSettings } from './recheck-settings.mjs';
import { remainingSettings } from './remaining-settings.mjs';
import { norm } from './history.mjs';
import assert from 'node:assert/strict';
// module | screen | dependency | operation | command | observable grant or result
const cases = `
1da3|hộp hồ sơ khách vãng lai|mã lượt ghé|chọn thẻ màu cam|ghi nhận khách quay lại|lượt ghé được gắn với hồ sơ cũ
f4a4|tủ lưu số định danh ẩn|giấy giới thiệu|chọn dòng che một phần|so khớp số cuối|chuyên viên chỉ được phép đối chiếu ba số cuối
0bee|bảng phân lịch bảo trì định kỳ|lệnh điều xe|chọn tuyến ngoại thành|chuyển lịch đến trạm|lịch được chuyển tới trạm bảo trì gần nhất
5dc2|cửa sổ ghi lời chào nhánh|máy nhánh dự phòng|nhập mã phòng thu|ghi đè lời chào|điện thoại viên được quyền nghe lại bản nháp
8ca9|trình bố trí tab tra cứu|bản phác thảo|chọn khối ô vuông|áp dụng thứ tự tab|giao diện hiển thị thứ tự mới
e7fc|sổ kiểm địa chỉ lỗi|hộp thư kiểm định|chọn tên miền phụ|thử phát thư trắng|hệ thống cho phép phát một thư đối chứng
f133|khu nhận hàng cách ly|mã kiểm dịch|quét kiện lạnh|mở niêm chì|thủ kho được quyền chuyển hàng qua khu đo nhiệt
cf11|bàn đón khách dùng thử|mã mời hội viên|chọn khung sáng|tiếp nhận khách mời|khách mời được thêm vào nhóm dùng thử
d5bd|trạm xin gia hạn báo giá|biên bản thương lượng|nhập số ngày bổ sung|trình hạn mới|phần mềm cho phép gửi hạn mới tới quản lý
fc49|kệ hàng bán theo bộ|dải mã phụ|chọn kích cỡ nhỏ|đóng bộ du lịch|bộ du lịch được tạo trong danh sách chờ
3535|bảng hẹn tin lễ hội|lịch gửi vùng cao|nhập tên đợt lễ|đặt lịch hẹn tin|nhân viên được phép chọn múi giờ
25ab|kho nhãn đối thoại ưu tiên|kênh chăm sóc tối|chọn thẻ phản hồi nhanh|ghim nhãn khẩn|nhãn khẩn được gắn vào cuộc trò chuyện
e9b4|bảng mẫu xác nhận giao nhận|mã mẫu vận tải|nhập số chuyến|lấy bản xem tin|hệ thống chỉ cho phép xem bản tin nội bộ
e0f9|bảng phân bổ lượt đề cử|thẻ thành viên|chọn hạng sáng kiến|gửi đề cử cá nhân|đề cử được chuyển vào danh sách sơ tuyển
be7d|sổ thiết bị đọc thẻ|yêu cầu ghép máy|quét số máy bàn|ghép đầu đọc thẻ|thiết bị được kết nối với quầy tiếp đón
2546|khu xem thử bảng doanh số|trang đích tháng chín|chọn cột doanh số thuần|đọc hàng tiêu đề|người dùng được phép đọc tên các cột
f442|màn đối soát thẻ quà tặng|bảng quy đổi mệnh giá|nhập số thẻ giấy|xác nhận thẻ tặng|thẻ tặng được ghi nhận tại cửa hàng
b1c4|sổ luân chuyển thợ phụ|điểm phục vụ mới|chọn ca sấy tóc|điều thợ phụ|quản lý được quyền gửi đề nghị đổi ca
381a|bảng sắp tổ liên vùng|mã vùng liên kết|chọn cụm đông bắc|ghép tổ kỹ thuật|tổ kỹ thuật được chuyển tới cụm đông bắc
cec6|sổ câu trả lời tiêu biểu|liên kết chủ đề|chọn bình luận có ảnh|đưa lời giải lên đầu|bình luận được đánh dấu tiêu biểu
ae2d|danh mục phiên thay mặt|đề xuất ủy nhiệm|chọn vai trò tạm|khởi tạo phiên đại diện|hệ thống cho phép mở phiên thay mặt
ddfd|sổ cập nhật thẻ nhân viên|tài khoản in thẻ|chọn ảnh chân dung|trình ảnh thay thế|ảnh được chuyển cho tổ duyệt thẻ
ae9b|khay tiếp nhận bút toán thuê xe|phương án chia phí|nhập số chuyến công tác|ghi khoản thuê xe|kế toán được phép xem bút toán dự thảo
275b|bảng chia suất hội chợ|nguồn kinh phí vùng|chọn gian hàng phụ|đăng ký suất hỗ trợ|suất hỗ trợ được gán cho gian hàng
40a5|sổ đề nghị chi phí mẫu vật|mã đề tài|chọn lô kiểm nghiệm|bổ sung phí mẫu|hệ thống cho phép nhập phí theo mẫu
5b01|bàn đổi bó tiền lẻ|chứng nhận kiểm đếm|nhập số bó tiền|nhận bó tiền đổi|bó tiền được đưa vào két chờ
9093|luồng xác nhận số dư ca|bản tóm tắt ca|chọn ý kiến thủ quỹ|đăng lời xác nhận|thủ quỹ được phép đăng lời xác nhận
4c60|khay chuyển tiền nội vùng|quỹ nhận nội vùng|chọn phiếu điều tiền|trình lệnh nội vùng|lệnh được tiếp nhận tại quỹ đích
76c7|bảng khoanh nhóm nợ tranh chấp|biên bản phân loại|chọn dòng quá hạn|đưa vào đối thoại|khoản nợ được chuyển sang nhóm đối thoại
dea2|sổ kiểm hồ sơ tay nghề|dịch vụ cấp chứng chỉ|nhập số bằng nghề|đối chiếu bậc thợ|nhân sự được quyền tra cứu bậc nghề
3de2|khay bản dịch hợp đồng|mã bản song hành|chọn ngôn ngữ thứ hai|lập bản song hành|bản song hành được liên kết với hợp đồng
3dd7|bàn phân công người làm chứng|thẻ vào xưởng|chọn nhân chứng thứ hai|mời ghi lời khai|hệ thống cho phép gửi lời mời
bb02|bảng điều chỉnh nơi làm việc|phiếu đổi cơ sở|chọn nơi đóng mới|chuyển hồ sơ đóng|hồ sơ được chuyển tới điểm tiếp nhận mới
9a1a|hộp đề nghị đổi ngày nghỉ|kỳ nghỉ bù|chọn ngày thay thế|dịch lịch nghỉ|người nộp được phép chọn lại ngày nghỉ
5dd5|trình rà phụ cấp ca gãy|phương án phân ca|nhập số giờ nối ca|chạy thử khoản nối ca|phụ cấp được tính lại theo số giờ nối ca
578a|sổ giải trình ứng trước|đợt đối soát ứng|chọn hóa đơn bổ sung|nộp giải trình ứng|kế toán được phép xem giải trình
c288|phòng xem lịch sử sửa lương|mã lượt kiểm tra|chọn phiên sửa hệ số|đọc vết chỉnh sửa|hệ thống chỉ cho phép đọc lịch sử của phiên
0f1b|bảng thiết lập ca kép|quy ước nghỉ giữa giờ|nhập giờ ca sau|ghép khung ca kép|khung ca kép được tạo trong tuần thử
8c0c|trạm cấp giấy khấu trừ|yêu cầu cấp lại|chọn năm đối soát|xin giấy thay thế|giấy thay thế được chuyển qua bước xét ký
7828|bàn đăng ký vé dã ngoại|đợt mở vé|nhập tên người đi cùng|giữ vé gia đình|người đăng ký được phép giữ thêm một vé
7a58|cửa kiểm công ngoài trời|lịch khảo sát|quét thẻ đoàn|ghi lượt lên xe|lượt lên xe được gắn vào ngày khảo sát
f2eb|bảng thử định mức theo giờ|bộ đếm giờ máy|nhập sản lượng ca|xem định mức máy|phần mềm cho phép so định mức giữa các ca
6c8f|sổ gộp mục tiêu chi nhánh|mã vùng chỉ tiêu|chọn chi nhánh đảo|gom mức bán lẻ|mức bán lẻ được cộng vào mục tiêu vùng
719b|danh sách nhóm hàng theo mùa|quy tắc chọn mùa|chọn mặt hàng áo mưa|xếp mùa mưa|mặt hàng được thêm vào nhóm mùa mưa
bf2e|bàn giao nhiệm vụ theo cặp|phiếu giao chung|chọn người cùng làm|mời nhận chỉ tiêu|người cùng làm được quyền xác nhận phần việc
5ccf|trạm tính điểm lượt hẹn|kỳ tổng hợp lượt|nhập lượt đến đúng giờ|tính điểm hẹn gặp|điểm hẹn gặp được cập nhật trong bảng tạm
f6ad|bảng thử cách làm tròn|đề nghị đổi độ chính xác|chọn mức một chữ số|xem điểm làm tròn|hệ thống cho phép xem điểm sau làm tròn
2d1b|kho mẫu nhắc nộp kết quả|kênh nhắc đầu ca|chọn mẫu nhắc cá nhân|đăng ký nhắc đầu ca|mẫu nhắc được gắn với kênh đầu ca
781b|trạm nhận mẫu tại cửa hàng|mã kệ trưng bày|quét tem mẫu thử|xác nhận nhận mẫu|nhân viên được phép ghi số mẫu đã nhận
2198|sổ duyệt tải phụ lục|chứng thư xem tệp|chọn nhóm văn bản|xin tải phụ lục|hệ thống cho phép tải riêng phụ lục
00a1|bảng điều phối nhà thầu phụ|hồ sơ thi công|chọn khu vực phía nam|bàn giao gói phụ|gói phụ được chuyển tới đội thi công
1876|bảng nhận việc tồn cuối ca|hàng đợi bàn giao|chọn việc quá giờ|xin nhận việc tồn|người nhận được phép đưa việc vào lịch cá nhân
`
  .trim()
  .split('\n')
  .map((line) => line.split('|'));
export function grants() {
  const extra = [...allowed(), ...remainingSettings(), ...recheckSettings()];
  const checks = [0, 1].map(() => isolation('reports/qa-uat-round-seven.json.gz', extra));
  const names = new Map(modules.map((m) => [m.id.slice(5, 9), m.nameVi]));
  assert.equal(cases.length, 52);
  assert.deepEqual(new Set(cases.map((r) => r[0])), new Set(names.keys()));
  return cases.flatMap(([key, view, subject, middle, command, success], i) => {
    const module = names.get(key);
    const [active, inactive] = [
      ['hợp lệ', 'không hợp lệ'],
      ['còn hiệu lực', 'không còn hiệu lực'],
      ['đã duyệt', 'chưa duyệt'],
      ['không bị khóa', 'bị khóa'],
      ['đã duyệt', 'chưa duyệt'],
      ['hoạt động', 'không hoạt động'],
    ][i % 6].map((v) => subject + ' ' + v);
    const pre = [
      'người nhận đã đăng nhập',
      'đội hỗ trợ đã nhận bàn giao',
      'nhóm kiểm tra đã mở ca',
      'đơn vị đã phân công nhân viên',
      'tổ vận hành đã xác nhận',
    ][i % 5];
    const guard = 'đợt xử lý chưa đóng',
      oppositeGuard = 'đợt xử lý đã đóng';
    const style = i % 4;
    const yes = [
      active + ' và ' + guard,
      'không đúng là ' + inactive,
      'không phải (' + inactive + ' hoặc ' + oppositeGuard + ')',
      active,
    ][style];
    const no = [
      inactive + ' hoặc ' + oppositeGuard,
      inactive,
      inactive + ' hoặc ' + oppositeGuard,
      'không phải là ' + active,
    ][style];
    const denied =
      ['hệ thống chặn thao tác ', 'phần mềm từ chối yêu cầu ', 'hệ thống không cho phép '][i % 3] + command;
    const branches = ['Nếu ' + yes + ', ' + success + '.', 'Khi ' + no + ', ' + denied + '.'];
    if (i % 5 < 2) branches.reverse();
    const instructions = [
      'Mở ' + view + '. Chọn lại bản thử. Tiếp theo, ' + middle + '. Bấm ' + command + '.',
      'Mở ' + view + ', sau đó ' + middle + ', rồi nhấn ' + command + '.',
      'Người dùng mở ' + view + '. Tiếp theo, ' + middle + '. Cuối cùng, bấm ' + command + '.',
    ][i % 3];
    const actions = ['mở ' + view, ...(i % 3 === 0 ? ['chọn lại bản thử'] : []), middle, command];
    const doc = {
      id: 'grant-review-' + key,
      moduleNameVi: module,
      questionType: 'Quy trình',
      questionVi: 'Quy tắc xử lý bước ' + command + ' trong ' + view + ' là gì?',
      answerVi: 'Trước khi bắt đầu: ' + pre + '. ' + instructions + ' ' + branches.join(' '),
      tags: [command, view],
    };
    return [0, 1].flatMap((variant) => {
      const fact = variant ? inactive : active,
        reverse = variant ? active : inactive;
      const stated = [
        fact,
        'không phải là ' + reverse,
        'không đúng là không phải ' + fact,
        'không đúng là ' + reverse,
      ][Math.floor(i / 3) % 4];
      const state = stated + (style % 2 === 0 ? '. Tôi cũng xác nhận ' + guard : '');
      const stem = [
        'Tôi được báo ' +
          pre +
          '. Biên bản xác nhận ' +
          state +
          '. Người phụ trách mở ' +
          view +
          ', chọn lại bản thử, ' +
          middle +
          ' rồi bấm ' +
          command,
        'Vì ' +
          pre +
          ', tôi vào ' +
          view +
          '. Kiểm tra thực tế cho thấy ' +
          state +
          '. Sau bước ' +
          middle +
          ', tôi nhấn ' +
          command,
        'Sau khi ' +
          pre +
          ', nhân viên mở ' +
          view +
          ' và thực hiện bước ' +
          middle +
          '. Tại đây tôi xác nhận ' +
          state +
          '. Trước khi bàn giao tôi muốn ' +
          command,
      ][i % 3];
      return paired('grant-' + key + '-' + variant, stem, module, {
        ...checks[variant](stem, doc),
        doc,
        variant,
        style,
        input: new RegExp(norm(command)),
        result: new RegExp('^' + norm(variant ? denied : success) + '$'),
        dependencies: { conditions: [pre, variant ? no : yes], actions, forbidden: variant ? success : denied },
      });
    });
  });
}
