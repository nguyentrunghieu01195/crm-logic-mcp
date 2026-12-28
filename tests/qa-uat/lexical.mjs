// Holdout written after freezing the candidate. These rules are hypothetical.
// Each record supplies a separate action, subject, and observable result.
import assert from 'node:assert/strict';
import { modules } from './panel.mjs';
import { paired, isolation } from './unseen.mjs';
import { norm } from './history.mjs';

const policies = `
1da3|danh bạ hộ kinh doanh|phiếu tách đại diện|chọn những hộ chung số|tách người đại diện|người đại diện được chuyển sang hộ riêng
f4a4|kho ảnh định danh|lệnh mở ảnh|chọn thẻ cư trú|đọc ảnh mặt sau|hệ thống chỉ cho phép đọc ảnh mặt sau
0bee|bàn đổi lõi lọc|đề xuất thay lõi|chọn máy lọc không khí|đổi lõi tại nhà|phiếu thay lõi được chuyển cho thợ trực
5dc2|lịch điều máy nhánh|phiếu chuyển máy|chọn nhóm tư vấn khí đốt|chia máy theo vùng|nhóm khí đốt được phép nhận cuộc gọi
8ca9|sổ nhãn tuyến hàng|phiếu tạo nhãn|nhập tên những tuyến phụ|gắn nhãn tuyến đêm|nhãn ca đêm được gắn với tuyến phụ
e7fc|bàn thư báo giá mùa vụ|kịch bản báo giá|chọn những hộ trồng hoa|hẹn thư mùa hoa|thư báo giá được chuyển vào lịch hẹn
f133|sổ cân hàng rời|phiếu đóng bao|nhập số cân thực tế|chốt mẻ đóng bao|nhóm cân được quyền in tem kiện
cf11|bảng thu khách hội chợ|kế hoạch nhận khách|chọn gian khí cụ|phân khách theo gian|khách mới được chuyển về gian khí cụ
d5bd|bàn giao thiết bị thuê|lệnh giao bộ quay|chọn chân máy dự phòng|bổ sung bộ quay|chân máy được gắn với đơn thuê
fc49|danh sách linh kiện rời|phiếu thay phụ kiện|chọn cảm biến nhiệt|ghép bộ đo nhiệt|mã cảm biến được gắn với bộ đo
3535|lịch nhắc nhận bình|danh sách giao bình|chọn tuyến khí y tế|lên lịch báo đổi bình|tin báo được chuyển vào lịch ngày mai
25ab|hộp thư phiên chợ|phiếu trực chợ|chọn những đoạn chat mới|chia hội thoại phiên chiều|nhóm trực chiều được phép nhận hội thoại
e9b4|sổ mẫu nhắc bảo dưỡng|mẫu nhắc thay dầu|nhập mã máy nén khí|ghép mẫu thay dầu|mẫu tin được gắn với máy nén khí
e0f9|bảng chọn vị trí ngồi|phương án đổi chỗ|chọn những bàn trống|mở đợt chọn chỗ|nhân viên được quyền chọn chỗ ngồi
be7d|bàn nối đầu đọc|yêu cầu nối thiết bị|nhập mã cân điện tử|nối đầu đọc cân|đầu đọc được kết nối với cân điện tử
2546|bảng nhập sổ trực|phiếu nối trang tính|chọn cột ghi chú ca|đẩy ghi chú cuối tuần|ghi chú được chuyển sang cột cuối tuần
f442|sổ nối hàng theo kiện|phiếu đối mã hàng|chọn những mã chai mới|ghép chai theo kiện|mã chai được gắn với kiện tương ứng
b1c4|lịch mượn ghế gội|lệnh chuyển ghế|chọn ghế sát cửa|đổi cụm ghế trống|ghế gội được chuyển sang cụm mới
381a|sơ đồ xưởng miền núi|quyết định chia xưởng|chọn đội khí nén|tách đội bảo dưỡng|đội khí nén được chuyển sang xưởng phụ
cec6|bảng tin khu đóng hàng|phiếu mở chủ đề|chọn tổ cân hàng|ghim lời nhắc đóng kiện|tổ cân được phép ghim lời nhắc
ae2d|két mã bàn giao ca|yêu cầu đổi mã|chọn thẻ ca khuya|đổi mã cuối ca|thẻ ca khuya được gắn với mã mới
ddfd|danh sách thay người trực|đơn thế ca|chọn nhân viên trạm khí|nhận lượt trực đêm|nhân viên trạm khí được phép nhận lượt trực
ae9b|sổ phân bổ công cụ|chứng từ phân bổ|chọn những máy đã bàn giao|ghi phần hao mòn|giá trị hao mòn được chuyển vào sổ kỳ sau
275b|sổ dự trù phân xưởng|kế hoạch sửa lò|chọn hạng mục khí thải|giữ phần sửa lò|hạn mức được chuyển sang hạng mục khí thải
40a5|bảng tiền thuê thiết bị|đề xuất thuê máy|nhập phí thuê máy bơm|chia phí thuê theo đội|khoản thuê được chuyển về đội sử dụng
5b01|sổ tiền bán vé|lệnh bàn giao tiền|chọn những quầy vừa đóng|gom tiền phiên tối|tiền vé được chuyển vào két trung tâm
9093|hộp trao đổi két phụ|phiếu mời kiểm kê|chọn nhóm kiểm đếm|mời người làm chứng|người làm chứng được phép xem nội dung kiểm kê
4c60|sổ hoàn phí giao dụng cụ|lệnh trả phí|chọn phiếu giao chân đèn|hoàn phí vận chuyển|khoản hoàn được chuyển sang sổ chi
76c7|bảng khất nợ đại lý|đề nghị lùi hạn|chọn đại lý khí hóa lỏng|dời hạn đợt cuối|hạn mới được gắn với đợt cuối
dea2|sổ chứng chỉ vận hành|phiếu đổi chứng chỉ|nhập mã thợ hàn|gia hạn chứng chỉ hàn|chứng chỉ được chuyển sang kỳ mới
3de2|sổ phụ lục đi công trình|phụ lục lưu trú|chọn thợ lắp đường khí|ghi kỳ lưu trú|phụ lục được gắn với kỳ công trình
3dd7|sổ ghi nhận sự cố xưởng|biên bản rò khí|chọn vùng van áp suất|chuyển tổ giám định|biên bản được chuyển tới tổ an toàn
bb02|bàn cấp thẻ thay thế|đơn đổi thẻ viện|nhập cơ sở y tế|cấp thẻ khám mới|thẻ mới được gắn với nơi khám
9a1a|sổ đăng ký ca bù|đề nghị bù giờ|chọn những ngày thấp điểm|ghép ca nghỉ bù|ca nghỉ được gắn với lịch bù giờ
5dd5|bảng phụ cấp độc hại|phiếu xét phụ cấp|chọn tổ xử lý khí|ghi khoản độc hại|tiền phụ cấp được chuyển sang bảng tháng sau
578a|sổ tạm ứng đi biển|đơn ứng chuyến tàu|nhập ngày tàu chạy|chia tiền theo chuyến|khoản ứng được gắn với chuyến tàu
c288|nhật trình mở phiếu lương|lệnh trích nhật trình|chọn những lần in lại|tách lượt in lại|hệ thống chỉ cho phép đọc giờ in
0f1b|bảng định mức trang phục|quyết định cấp áo|chọn đội bảo trì|gán hạn mức áo|hạn mức được gắn với đội bảo trì
8c0c|sổ giảm trừ theo quý|hồ sơ nuôi dưỡng|chọn tháng phát sinh|dịch kỳ giảm trừ|kỳ giảm trừ được chuyển sang quý sau
7828|bảng tuyên dương sáng kiến|đề cử cải tiến|chọn nhóm tiết kiệm khí|trao huy hiệu xanh|nhóm tiết kiệm khí được phép nhận huy hiệu
7a58|bàn ghi giờ lưu động|phiếu xác minh giờ|chọn máy quét thẻ|ghép giờ ra cổng|giờ ra được gắn với ca lưu động
f2eb|sổ chuẩn đo xưởng|đề xuất chuẩn đo|chọn mức hao khí|gắn chuẩn tiêu hao|chuẩn mới được gắn với mức hao khí
6c8f|bảng mục tiêu giao nhanh|phương án tách nhóm|chọn những tuyến liên tỉnh|chia nhóm theo tuyến|chỉ tiêu được chuyển về nhóm liên tỉnh
719b|danh mục điểm trưng bày|đề xuất phân kệ|chọn chân kệ thấp|phân loại điểm kệ|chân kệ được gắn với nhóm thấp
bf2e|bàn giao chỉ số an toàn|phiếu phân bổ điểm|chọn trạm xử lý khí|giao điểm bảo hộ|trạm xử lý khí được quyền nhận điểm
5ccf|bảng đo tỷ lệ hỏng|lệnh lấy mẫu|nhập số mẫu theo ca|tính điểm mẫu lỗi|điểm mẫu lỗi được chuyển tới bảng ca
f6ad|bảng trọng số theo miền|đề nghị tách miền|chọn những tỉnh ven biển|đặt trọng số duyên hải|trọng số được gắn với vùng duyên hải
2d1b|lịch khóa chỉ tiêu tháng|quyết định dời kỳ|nhập ngày rà soát|đổi lịch khóa điểm|lịch khóa được chuyển sang ngày mới
781b|bản đồ điểm giao bình|lệnh đổi tuyến xe|chọn trạm nạp khí|thêm điểm nạp bình|trạm nạp khí được gắn với tuyến xe
2198|sổ quyền khu giám sát|đơn mở dữ liệu|chọn nhóm vận hành cân|tra nhật ký cân|nhóm cân được phép xem giờ cân
00a1|bảng tiến độ nhà kho|biên bản lắp đặt|chọn đường cấp khí|bàn giao tuyến ống|hồ sơ được chuyển tới đội nghiệm thu
1876|sổ việc cuối tuần|phiếu đổi người làm|chọn những việc ngoài trời|chia việc theo khu|việc ngoài trời được chuyển sang tổ sân vườn
`
  .trim()
  .split('\n')
  .map((line) => line.split('|'));

export function lexical() {
  const checks = [0, 1].map(() => isolation('reports/qa-uat-round-nine.json.gz'));
  const names = new Map(modules.map((m) => [m.id.slice(5, 9), m.nameVi]));
  assert.equal(policies.length, 52);
  assert.deepEqual(new Set(policies.map((r) => r[0])), new Set(names.keys()));
  return policies.flatMap(([key, screen, subject, middle, command, success], i) => {
    const module = names.get(key);
    const pre = [
      'ca thử đã mở',
      'người phụ trách đã nhận việc',
      'bản sao đã sẵn sàng',
      'sổ trực đã mở',
      'nhân viên đã vào phiên',
    ][i % 5];
    const token = ['số đối chiếu', 'thẻ xác nhận', 'mã biên nhận', 'mã bàn giao'][i % 4];
    const gate = ['hàng đợi', 'phiên ghi sổ', 'cổng nội bộ'][i % 3];
    const a = subject + ' chưa duyệt',
      approved = subject + ' đã duyệt';
    const b = token + ' không hợp lệ',
      valid = token + ' hợp lệ';
    const c = gate + ' bị khóa',
      open = gate + ' không bị khóa';
    // In every row the other facts are fixed so that approval alone flips the branch.
    const style = i % 4;
    const [blocked, other, proof] = [
      [b + ' hoặc ' + a, [valid], [valid, approved]],
      [a + ' hoặc (' + b + ' và ' + c + ')', [valid, c], [approved, valid]],
      ['(' + c + ' hoặc ' + a + ') hoặc ' + b, [valid, open], [approved, valid, open]],
      [a + ' hoặc không phải (' + open + ' hoặc ' + valid + ')', [open, b], [approved, open]],
    ][style];
    const permit = ['không phải là', 'không đúng là', 'không phải rằng'][i % 3] + ' (' + blocked + ')';
    const denial = ['hệ thống từ chối thao tác ', 'phần mềm không cho phép '][i % 2] + command;
    const choices = ['Khi ' + permit + ', ' + success + '.', 'Nếu ' + blocked + ', ' + denial + '.'];
    if (i % 2) choices.reverse();
    const steps = [
      'Mở ' + screen + '. Sau đó, ' + middle + '. Bấm ' + command + '.',
      'Mở ' + screen + ', sau đó ' + middle + '. Nhấn ' + command + '.',
    ][i % 2];
    const doc = {
      id: 'lexical-check-' + key,
      moduleNameVi: module,
      questionType: 'Quy trình',
      questionVi: 'Thao tác ' + command + ' trên ' + screen + ' được xử lý ra sao?',
      answerVi: 'Điều kiện: ' + pre + '. ' + steps + ' ' + choices.join(' '),
      tags: [screen, command],
    };
    const ask = (facts) => {
      const state = (i % 2 ? [...facts].reverse() : facts)
        .map((x) => x[0].toUpperCase() + x.slice(1))
        .join('. ');
      return [
        'Tôi đang ở ' + screen + ' sau khi ' + pre + '. ' + state + '. Tôi ' + middle + ' rồi nhấn ' + command,
        'Lúc ' +
          pre +
          ', bên tôi mở ' +
          screen +
          ' và ' +
          middle +
          '. ' +
          state +
          '. Bước cuối tôi bấm ' +
          command,
        'Tại ' +
          screen +
          ', ' +
          pre +
          '. ' +
          state +
          '. Tôi đã thực hiện bước ' +
          middle +
          '. Giờ tôi thử ' +
          command,
      ][i % 3];
    };
    return [0, 1].flatMap((variant) => {
      const stem = ask([...other, variant ? a : approved]);
      return paired('lexical-' + key + '-' + variant, stem, module, {
        ...checks[variant](stem, doc),
        doc,
        variant,
        style,
        subject,
        controls: [ask(other), ask([a, ...other, approved])],
        input: new RegExp(norm(command)),
        result: new RegExp('^' + norm(variant ? denial : success) + '$'),
        dependencies: {
          conditions: [pre, variant ? blocked : permit, ...(variant ? [] : proof)],
          actions: ['mở ' + screen, middle, command],
          forbidden: variant ? success : denial,
        },
      });
    });
  });
}
