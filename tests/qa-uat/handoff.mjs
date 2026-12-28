// Final holdout. New documents and new business vocabulary, with different
// deciding facts. No knowledge or generated examples from the candidate.
import { modules } from './panel.mjs';
import { paired, isolation } from './unseen.mjs';
import { norm } from './history.mjs';
import { lexical } from './lexical.mjs';
import assert from 'node:assert/strict';

const records = `
1da3|bảng khách đoàn hội nghị|chọn đoàn du lịch tự túc|đặt đầu mối đoàn|trưởng đoàn được gắn với hồ sơ chính
f4a4|sổ đồng ý tiếp thị|chọn kênh nhận ưu đãi|xem phạm vi đồng ý|hệ thống chỉ cho phép đọc tên kênh
0bee|lịch mượn đồ thay thế|chọn máy hút khí ẩm|giữ thiết bị thay thế|máy hút khí được chuyển sang danh sách giữ chỗ
5dc2|hộp thoại sau giờ làm|chọn nhánh báo mất thẻ|chuyển lời nhắn khẩn|lời nhắn được chuyển đến người trực
8ca9|bảng quy ước xưng hô|chọn nhóm khách cao tuổi|đặt danh xưng mặc định|danh xưng được gắn với nhóm cao tuổi
e7fc|lịch phát bản tin ngành|chọn nhóm đại lý xe|gửi số chuyên đề|bản tin được chuyển vào hộp chờ phát
f133|khu nhận nguyên liệu lẻ|chọn lô bột bánh mì|xếp bột vào ô khô|lô bột được chuyển vào ô khô
cf11|bảng đầu mối triển lãm|chọn khách gian nội thất|đặt lượt giới thiệu mẫu|nhân viên gian hàng được phép hẹn khách
d5bd|sổ tiện ích gói thuê|chọn dịch vụ lau kính|ghép phí làm sạch|phí vệ sinh được gắn với gói thuê
fc49|hồ sơ quà theo tuổi|chọn bộ đồ trẻ sơ sinh|gắn quà chào bé|bộ quà được gắn với nhóm gia đình
3535|bàn nhắn lịch nhận vé|chọn khách suất sớm|báo đổi giờ chiếu|tin đổi giờ được chuyển tới hàng chờ
25ab|sổ nhắn tin lớp học|chọn nhóm học nấu ăn|đính phiếu học thử|phiếu học thử được gắn với cuộc trò chuyện
e9b4|bảng nhắc kiểm định xe|chọn nhóm sắp đăng kiểm xe|đặt tin nhắc kiểm định|tin nhắc được chuyển sang đợt đầu tháng
e0f9|góc đề cử hoạt động|chọn câu lạc bộ bóng đá|lấy ý kiến thành viên|thành viên được quyền bỏ phiếu
be7d|cửa sổ nhận tín hiệu|chọn bộ đo độ ẩm|ghép máy đo mới|bộ đo được kết nối với trạm chính
2546|bảng chuyển số dự thi|chọn những dòng có ảnh|đẩy danh sách vòng hai|dòng có ảnh được chuyển tới trang vòng hai
f442|danh sách quầy lưu động|chọn xe bán cà phê|nối mã quầy dã ngoại|mã xe được liên kết với quầy dã ngoại
b1c4|sổ phân thợ làm tóc|chọn thợ ca ngắn|giao lịch tết tóc|lịch tết tóc được chuyển tới thợ ca ngắn
381a|bảng chia cụm tư vấn|chọn nhóm phụ trách visa du lịch|lập tổ tư vấn hè|nhân viên được chuyển sang tổ mùa hè
cec6|diễn đàn câu lạc bộ|chọn nhóm tập gym|mời quản trò mới|quản trò được quyền mở chủ đề
ae2d|danh sách máy tin cậy|chọn máy bàn quầy lẻ|xác nhận lần dùng đầu|máy bàn được gắn với tài khoản quầy
ddfd|sổ người thay ca|chọn nhân viên kho lạnh|nhận trách nhiệm kiểm đếm|nhân viên kho lạnh được phép kiểm đếm
ae9b|bảng tiền thuê mặt bằng|chọn tháng thuê cuối|phân kỳ tiền cọc|tiền cọc được chuyển sang kỳ cuối
275b|bảng dự toán hội thao|chọn hạng mục sân bóng|cấp phần thuê sân|hạn mức được chuyển tới ban hội thao
40a5|hộp đề nghị thanh toán|chọn lớp dạy pha chế|ghép tiền thuê giảng viên|tiền thuê được gắn với lớp pha chế
5b01|bảng tiền ký gửi|chọn két chi nhánh biển|bàn giao tiền giữ hộ|tiền giữ hộ được chuyển tới két chi nhánh
9093|nhật ký kiểm tiền lẻ|chọn tổ bàn giao sáng|đính lời xác nhận chênh lệch|lời xác nhận được gắn với lượt kiểm
4c60|sổ thu tiền hội viên|chọn nhóm đăng ký quý|tách khoản thu theo lớp|phí quý được chuyển sang sổ từng lớp
76c7|lịch thu tiền thuê xe|chọn hợp đồng xe tải|chia hạn trả góp|kỳ trả góp được gắn với lịch thu
dea2|danh sách thợ học việc|chọn nhóm sửa máy lạnh|ghi nhận thợ hướng dẫn|thợ hướng dẫn được gắn với hồ sơ học việc
3de2|bàn lưu bản ký tay|chọn những bản có dấu|chuyển hồ sơ lưu trữ|bản có dấu được chuyển vào tủ lưu
3dd7|bàn theo dõi đồ thất lạc|chọn thẻ xe đã tìm thấy|xác nhận trả vật dụng|thẻ xe được chuyển tới bàn lễ tân
bb02|bảng bảo hiểm tai nạn|chọn người đi khảo sát|gắn quyền lợi di chuyển|quyền lợi được gắn với đoàn khảo sát
9a1a|sổ nghỉ buổi tối|chọn lịch học ngoại ngữ|đổi giờ về sớm|lịch nghỉ được chuyển sang đầu ca
5dd5|bàn tính tiền đứng lớp|chọn giáo viên thay giờ|chuyển công giảng dạy|tiền giảng dạy được chuyển tới giáo viên thay giờ
578a|bảng khấu trừ ứng trước|chọn kỳ nhận thưởng|chia phần thu hồi|phần thu hồi được chuyển tới kỳ thưởng
c288|bảng truy vết dữ liệu lương|chọn lượt xem phụ cấp|đọc dấu thời gian|hệ thống chỉ cho phép xem thời điểm truy cập
0f1b|danh mục kỹ năng bán lẻ|chọn kỹ năng đóng gói|gán bộ kỹ năng mới|kỹ năng được gắn với vị trí thu ngân
8c0c|bộ hồ sơ ủy quyền thuế|chọn nhân viên biệt phái|đưa vào kỳ quyết toán|hồ sơ được chuyển đến bộ phận thuế
7828|sổ quà thâm niên|chọn những người đủ năm|trao vé nghỉ dưỡng|người nhận được phép chọn ngày đi
7a58|sổ công trực sự kiện|chọn tổ lắp sân khấu|ghép công sau nửa đêm|công bổ sung được gắn với đêm diễn
f2eb|bảng tiêu chí dịch vụ|chọn chỉ số chờ món|đặt mốc phục vụ|mốc mới được gắn với ca trưa
6c8f|sổ mục tiêu theo kho|chọn tổ cân nguyên liệu|chia điểm hao hụt|tổ cân được phép nhận điểm
719b|danh sách nhóm trưng bày|chọn quầy đồ uống lạnh|gắn chỉ số đổi trả|chỉ số được gắn với quầy lạnh
bf2e|bàn giao điểm theo vùng|chọn chi nhánh cửa khẩu|chia chỉ tiêu mở điểm|chỉ tiêu được chuyển đến chi nhánh cửa khẩu
5ccf|sổ điểm hoàn đơn|chọn những đơn đã giao|tính tỷ lệ nhận đủ|tỷ lệ được chuyển tới bảng kết quả
f6ad|bảng tham số mùa mưa|chọn tuyến giao vùng núi|áp hệ số mùa vụ|hệ số được gắn với tuyến vùng núi
2d1b|lịch xét điểm học việc|chọn đợt thực tập hè|chốt mốc đánh giá|mốc đánh giá được chuyển sang cuối hè
781b|sổ tuyến nội thành|chọn quán bán espresso|giao điểm ghé sáng|quán được gắn với tuyến buổi sáng
2198|sổ cán bộ thẩm tra|chọn nhóm giám sát vé|mở quyền xem suất|cán bộ được quyền đọc tên suất
00a1|bảng thi công phòng lạnh|chọn đội lắp cửa kín|giao khu thử tải|đội lắp được phép nhận khu thử tải
1876|bảng phân công tại cảng|chọn tổ bốc xếp|giao lượt xuống hàng|lượt xuống hàng được chuyển tới tổ bốc xếp
`
  .trim()
  .split('\n')
  .map((line) => line.split('|'));

export function handoff() {
  const previous = lexical();
  const check = [0, 1].map(() => isolation('reports/qa-uat-round-nine.json.gz', previous));
  const names = new Map(modules.map((m) => [m.id.slice(5, 9), m.nameVi]));
  assert.equal(records.length, 52);
  assert.deepEqual(new Set(records.map((r) => r[0])), new Set(names.keys()));
  return records.flatMap(([key, screen, middle, command, success], i) => {
    const module = names.get(key);
    const pre = ['nhóm vận hành đã đăng nhập', 'bản ghi thử đã khởi tạo', 'tổ tiếp nhận đã mở ca'][i % 3];
    const ticket = [
      'yêu cầu bàn giao',
      'phiếu tác nghiệp',
      'lệnh thực hiện',
      'phiếu kiểm soát',
      'đề nghị xử lý',
    ][i % 5];
    const seal = ['mã ca trực', 'mã xác thực', 'số tham chiếu', 'mã kiểm soát'][i % 4];
    const port = ['đầu nhận', 'kênh tiếp nhận', 'tài khoản phụ'][i % 3];
    const pending = ticket + ' chưa duyệt',
      signed = ticket + ' đã duyệt',
      invalid = seal + ' không hợp lệ',
      valid = seal + ' hợp lệ',
      locked = port + ' bị khóa',
      open = port + ' không bị khóa';
    // Each row has one decisive pair. The other facts stay fixed, even for
    // nested alternatives where the state of one of them is immaterial.
    const style = i % 4;
    const [rule, subject, yes, no, other, proof] = [
      [pending + ' hoặc ' + invalid, seal, valid, invalid, [signed], [signed, valid]],
      [
        '(' + locked + ' hoặc ' + invalid + ') và ' + pending,
        port,
        open,
        locked,
        [pending, valid],
        [open, valid],
      ],
      [
        locked + ' hoặc không phải (' + signed + ' hoặc ' + valid + ')',
        ticket,
        signed,
        pending,
        [invalid, open],
        [signed, open],
      ],
      [
        '(' + pending + ' và ' + locked + ') hoặc ' + invalid,
        seal,
        valid,
        invalid,
        [locked, signed],
        [valid, signed],
      ],
    ][style];
    const permit = ['không đúng là', 'không phải', 'không phải rằng'][i % 3] + ' (' + rule + ')';
    const denial =
      ['phần mềm không cho phép ', 'hệ thống chặn yêu cầu ', 'hệ thống từ chối thao tác '][i % 3] + command;
    const branches = ['Nếu ' + rule + ', ' + denial + '.', 'Khi ' + permit + ', ' + success + '.'];
    if (i % 2) branches.reverse();
    const doc = {
      id: 'handoff-policy-' + key,
      moduleNameVi: module,
      questionType: 'Quy trình',
      questionVi: 'Từ ' + screen + ' cần làm gì để ' + command + '?',
      answerVi:
        'Điều kiện: ' +
        pre +
        '. Mở ' +
        screen +
        ['. Tiếp theo, ', ', sau đó ', '. '][i % 3] +
        (i % 3 === 2 ? 'Chọn ' + middle.slice(5) : middle) +
        '. ' +
        (i % 2 ? 'Nhấn ' : 'Bấm ') +
        command +
        '. ' +
        branches.join(' '),
      tags: [screen, command],
    };
    const ask = (facts) => {
      const detail = facts.map((x) => x[0].toUpperCase() + x.slice(1)).join('. ');
      return [
        'Tôi mở ' +
          screen +
          ' lúc ' +
          pre +
          '. Sau bước ' +
          middle +
          ', tôi xem thông tin bàn giao. ' +
          detail +
          '. Tôi bấm ' +
          command,
        'Đến lượt tôi thì ' +
          pre +
          '. ' +
          detail +
          '. Trên ' +
          screen +
          ', tôi ' +
          middle +
          ' rồi nhấn ' +
          command,
        'Bên nhận xác nhận ' +
          pre +
          '. Tôi vào ' +
          screen +
          ' và ' +
          middle +
          '. ' +
          detail +
          '. Thao tác kế tiếp là ' +
          command,
      ][i % 3];
    };
    return [0, 1].flatMap((variant) => {
      const change = variant ? no : yes;
      const stem = ask(i % 2 ? [change, ...other] : [...other, change]);
      return paired('handoff-' + key + '-' + variant, stem, module, {
        ...check[variant](stem, doc),
        doc,
        subject,
        variant,
        style,
        controls: [ask(other), ask([yes, ...other, no])],
        input: new RegExp(norm(command)),
        result: new RegExp('^' + norm(variant ? denial : success) + '$'),
        dependencies: {
          conditions: [pre, variant ? rule : permit, ...(variant ? [] : proof)],
          actions: ['mở ' + screen, middle, command],
          forbidden: variant ? success : denial,
        },
      });
    });
  });
}
