// Final holdout after checking ambiguous and contradictory requests.
// Each policy is a test document, never a claim about the live installation.
import { modules } from './panel.mjs';
import { paired, isolation } from './unseen.mjs';
import { grouped } from './grouped.mjs';
import { clearance } from './clearance.mjs';
import { norm } from './history.mjs';
import assert from 'node:assert/strict';

// Module | screen | subject | preparatory step | final action | actual effect
const records = `
1da3|sổ người mua theo đại lý|đề nghị liên kết hộ|chọn người mua phụ|ghép hộ mua hàng|người mua phụ được liên kết với đại lý
f4a4|két địa chỉ giao hàng riêng|yêu cầu đọc địa bàn|chọn hồ sơ giao nhanh|tra khu vực giao|hệ thống chỉ cho phép xem tên phường
0bee|bàn hẹn thu máy tận nơi|đơn thu máy|nhập mốc lấy máy|xếp lịch thu máy|lịch thu máy được chuyển tới đội kỹ thuật
5dc2|bảng điều phối cuộc gọi đêm|phương án phân máy|chọn nhánh trực đêm|ghép ca nghe máy|điện thoại viên được phép nhận cuộc gọi thử
8ca9|trình tạo bộ lọc dùng chung|mẫu lọc liên phòng|chọn phòng cung ứng|chia sẻ bộ lọc|bộ lọc được gắn với phòng cung ứng
e7fc|bàn duyệt thư chào mừng|bản dịch lời chào|chọn ngôn ngữ phụ|thử thư hội viên|người dùng được quyền xem thư hội viên
f133|trạm đổi thùng vận chuyển|lệnh đổi thùng|quét dấu đáy kiện|nhận thùng rỗng|thùng rỗng được chuyển sang khu vệ sinh
cf11|kho mã tặng khách giới thiệu|chương trình giới thiệu|chọn đợt mở bán|lấy mã giới thiệu|hệ thống cho phép tải danh sách mã
d5bd|bảng xác nhận đóng gói riêng|phụ lục bao gói|nhập số lớp bảo vệ|trình mẫu đóng gói|mẫu đóng gói được chuyển cho khách xem
fc49|sổ quà đổi theo vùng|kế hoạch quà địa phương|chọn khu vực miền tây|chia quà theo vùng|người phụ trách được phép nhập định mức quà
3535|khay thử mã đặt chỗ|danh sách nhận tin thử|nhập tiền tố đặt chỗ|tạo tin đặt chỗ|tin đặt chỗ được tạo trong khay thử
25ab|bộ chọn câu chào theo giờ|bộ lời chào ca khuya|chọn biểu tượng mặt trăng|thử lời chào khuya|giao diện cho phép xem lời chào ca khuya
e9b4|kho thông báo đổi phòng|mẫu nhắn đổi phòng|nhập tên sảnh mới|ghép sảnh vào tin|tên sảnh được gắn vào tin nháp
e0f9|bảng chọn diễn giả nội bộ|danh sách ứng viên|chọn chủ đề bán lẻ|mở lượt đề xuất|thành viên được quyền đề xuất diễn giả
be7d|sổ ghép thiết bị lấy số|đơn cấp máy lấy số|quét mã chân đế|kết nối trụ lấy số|trụ lấy số được kết nối với sảnh chính
2546|bảng dò ô dữ liệu thiếu|kế hoạch rà bảng|chọn dải số lượng|đọc ô còn trống|hệ thống cho phép xem vị trí ô trống
f442|trạm soát mã lô bán nhanh|bản kê lô cửa hàng|quét tem gói nhỏ|đọc lô bán nhanh|mã lô được đưa vào bảng kiểm
b1c4|quầy phát thẻ gửi đồ|lịch nhận khách đoàn|nhập số móc áo|in thẻ gửi đồ|lễ tân được phép in thẻ gửi đồ
381a|bảng dựng nhóm cố vấn|quyết định lập ban|chọn đại diện miền nam|ghép ban cố vấn|đại diện được thêm vào ban cố vấn
cec6|kho bài chia sẻ kinh nghiệm|phiếu đăng bài|chọn chủ đề giao nhận|trình bài chia sẻ|hệ thống cho phép gửi bài đến biên tập viên
ae2d|bàn cấp quyền dự khán|giấy xin dự khán|chọn phòng họp số ba|ghi tên dự khán|người dự được phép xem lịch họp
ddfd|sổ khai tên trên đồng phục|bản kê cấp áo|nhập tên thêu|trình tên thêu|tên thêu được chuyển tới tổ cấp phát
ae9b|bảng phân loại phí thử nghiệm|phiếu kiểm định giá|chọn tài khoản phí mẫu|xếp phí kiểm định|chi phí được đưa vào sổ theo dõi
275b|sổ dành kinh phí tiếp đoàn|đề nghị đón đoàn|nhập số khách mời|giữ mức tiếp khách|đơn vị được phép nhập mức dự trù
40a5|bàn thanh toán bãi đỗ|đơn chi phí đỗ xe|quét vé ngày|trình vé đỗ xe|vé được đính kèm vào hồ sơ chi
5b01|quầy kiểm tồn tiền xu|biên bản kiểm xu|nhập số ống tiền|đối soát ống xu|thủ quỹ được quyền xem số dư đối chiếu
9093|bảng lưu ghi chú đổi ca|bản kê nhận két|chọn lời nhắc khóa két|ghim lời nhắc két|lời nhắc được gắn vào lượt đổi ca
4c60|khay nhận biên lai đặt cọc|phiếu xác nhận cọc|nhập số liên hồng|đọc liên đặt cọc|hệ thống cho phép đọc bản dành cho khách
76c7|bàn xác nhận nợ liên vùng|thư xác minh dư nợ|chọn vùng phụ trách|gửi thư kiểm nợ|thư được chuyển vào hàng chờ gửi
dea2|sổ ghi nhận tay nghề mới|phiếu nâng bậc|chọn tổ cơ khí|trình bậc nghề mới|nhân sự được phép xem hồ sơ đề xuất
3de2|khay bàn giao bản giấy|biên nhận hợp đồng|quét số túi hồ sơ|lưu dấu bàn giao|dấu bàn giao được gắn vào hợp đồng
3dd7|tủ hồ sơ tai nạn nhẹ|đơn xin tường trình|chọn ca phát sinh|gửi lời tường trình|cán bộ được phép xem bản ghi ban đầu
bb02|bảng hẹn nhận sổ lần đầu|bản kê cấp sổ|nhập số thứ tự|xếp lịch nhận sổ|lịch nhận sổ được tạo trong tuần
9a1a|sổ đề xuất về quê|đơn nghỉ nối lễ|chọn chặng đi xa|trình nghỉ nối lễ|người lập được quyền gửi đề xuất
5dd5|bàn tính tiền phiên dịch|bảng giờ dịch cabin|nhập số phiên họp|tính khoản dịch họp|khoản phiên dịch được đưa vào bảng tạm
578a|khay đề xuất ứng tiền ăn|phiếu ứng theo tổ|chọn tuần trực dài|trình tiền ăn trước|hệ thống cho phép nhập số suất ứng
c288|trạm xác minh lượt xem phụ cấp|đề nghị rà nhật ký|chọn dòng phụ cấp xe|đọc thời điểm tra cứu|kiểm toán viên chỉ được phép xem giờ tra cứu
0f1b|kho lịch ca mùa mưa|đề án lệch giờ|chọn ca vào muộn|ghép lịch mùa mưa|lịch được gắn với ca đã chọn
8c0c|sổ ghi nhận giấy ủy nhiệm thuế|đơn nộp thay|quét mã văn thư|tiếp nhận ủy nhiệm|giấy ủy nhiệm được chuyển qua bước xác thực
7828|quầy cấp vé xe về quê|danh sách đi xe chung|chọn chuyến sáng sớm|xin chỗ xe chung|nhân viên được phép chọn ghế
7a58|bàn nhận lượt trực bù|phiếu xác nhận đổi trực|quét thẻ trực tối|ghép giờ trực bù|giờ trực bù được cộng vào tổng giờ trực
f2eb|bảng chọn ngưỡng phục vụ|đề án đo thời gian|nhập thời gian mẫu|thử ngưỡng phục vụ|hệ thống cho phép đối chiếu hai mốc
6c8f|sổ giao mục tiêu theo bến|bảng chia theo bến|chọn bến thượng nguồn|ghép mục tiêu chuyến|mục tiêu chuyến được gán cho bến
719b|kho chỉ tiêu hàng tân trang|bản ghép dòng máy|chọn dòng máy cũ|nạp chỉ tiêu máy|người quản lý được phép nhập mức mới
bf2e|khay giao tỷ lệ giao đúng|cam kết đội giao nhanh|nhập tỷ lệ tuần tới|gửi mức giao đúng|chỉ tiêu được chuyển tới đội giao nhanh
5ccf|bảng rà điểm đóng gói|bản kiểm lỗi bao bì|nhập số kiện lỗi|tính điểm kiện hàng|điểm đóng gói được tính lại
f6ad|bàn ghép mẫu hiệu suất tháng|mẫu chấm ca gãy|chọn cụm nội thành|dùng mẫu hiệu suất|người quản lý được phép xem thang điểm
2d1b|sổ nhắc nhận chỉ tiêu mới|lịch nhắc đầu mùa|chọn tuần nhận việc|mở nhắc chỉ tiêu|lịch nhắc được kích hoạt
781b|bàn chuyển tuyến do mưa|phiếu điều tuyến|quét mã tuyến phụ|nhận tuyến tránh|nhân viên được phép xem điểm dừng mới
2198|sổ cấp lượt xem chi tiết quà|đơn đọc mã quà|chọn dòng quà đặc biệt|xem mã quà ẩn|hệ thống chỉ cho phép xem ký tự cuối
00a1|bảng chuyển giao thiết kế mái|hồ sơ bàn giao mái|chọn bản dựng kết cấu|trình thiết kế mái|bản dựng được chuyển tới tổ thiết kế
1876|khay tiếp nhận lượt soát lỗi|phiếu giao kiểm tra|chọn lượt cuối ngày|xin lượt soát lỗi|người trực được phép nhận việc soát lỗi
`
  .trim()
  .split('\n')
  .map((s) => s.split('|'));
export const shapes = [
  'Phủ định nhóm hai yếu tố',
  'Phủ định ba yếu tố, đổi thứ tự',
  'Hai tầng phủ định với lựa chọn thay thế',
  'Điều kiện kết hợp và phủ định trạng thái',
];
const cap = (x) => x[0].toUpperCase() + x.slice(1);
export function eligibility() {
  const earlier = grouped();
  const history = [...earlier, ...clearance(earlier)];
  const check = [0, 1].map(() => isolation('reports/qa-uat-round-eight.json.gz', history));
  const names = new Map(modules.map((m) => [m.id.slice(5, 9), m.nameVi]));
  assert.equal(records.length, 52);
  assert.deepEqual(new Set(records.map((r) => r[0])), new Set(names.keys()));
  return records.flatMap(([key, screen, file, middle, command, success], i) => {
    const module = names.get(key);
    const pre = [
      'người dùng đã vào ca',
      'hồ sơ gốc đã đối chiếu',
      'người thử đã nhận bàn giao',
      'ca chiều đã bắt đầu',
      'nhóm trực đã có mặt',
    ][i % 5];
    const a = file + ' chưa duyệt',
      ok = file + ' đã duyệt';
    const [token, gate] = [
      ['tem kiểm soát', 'cửa tiếp nhận'],
      ['giấy thông hành', 'phiên thao tác'],
      ['mã quầy', 'kênh kiểm tra'],
      ['thẻ tác nghiệp', 'ngăn chờ'],
      ['mã đợt thử', 'tài khoản trực'],
    ][i % 5];
    const valid = token + ' hợp lệ',
      invalid = token + ' không hợp lệ',
      locked = gate + ' bị khóa',
      open = gate + ' không bị khóa';
    const style = i % 4;
    const [rule, other, proof] = [
      [a + ' hoặc ' + locked, [open], [ok, open]],
      ['(' + invalid + ' hoặc ' + locked + ') hoặc ' + a, [open, valid], [open, valid, ok]],
      ['không phải (' + valid + ' hoặc ' + open + ') hoặc ' + a, [locked, valid], [valid, ok]],
      ['(' + invalid + ' và ' + a + ') hoặc không phải ' + open, [invalid, open], [ok, open]],
    ][style];
    const permit = ['không phải rằng', 'không phải', 'không đúng là'][i % 3] + ' (' + rule + ')';
    const deny =
      ['hệ thống chặn yêu cầu ', 'hệ thống từ chối thao tác ', 'phần mềm không cho phép '][i % 3] + command;
    const rules = ['Nếu ' + permit + ', ' + success + '.', 'Khi ' + rule + ', ' + deny + '.'];
    if (i % 3 === 2) rules.reverse();
    const flow = [
      'Mở ' + screen + '. Tiếp theo, ' + middle + '. Nhấn ' + command + '.',
      'Mở ' + screen + ', sau đó ' + middle + '. Bấm ' + command + '.',
      'Người dùng mở ' + screen + '. Sau đó, ' + middle + '. Cuối cùng, bấm ' + command + '.',
    ][i % 3];
    const doc = {
      id: 'eligibility-study-' + key,
      moduleNameVi: module,
      questionType: 'Quy trình',
      questionVi: 'Ở ' + screen + ', khi nào được ' + command + '?',
      answerVi: 'Điều kiện: ' + pre + '. ' + flow + ' ' + rules.join(' '),
      tags: [screen, command],
    };
    const stemFor = (statements) => {
      const facts = (i % 2 ? [...statements].reverse() : statements).map(cap).join('. ');
      return [
        'Bên tôi xác nhận ' +
          pre +
          '. Người phụ trách mở ' +
          screen +
          ' rồi ' +
          middle +
          '. ' +
          facts +
          '. Tôi nhấn ' +
          command,
        'Trong ' +
          screen +
          ', ' +
          pre +
          '. Tôi vừa rà từng mục. ' +
          facts +
          '. Tôi ' +
          middle +
          ' và bấm ' +
          command,
        'Vì ' +
          pre +
          ', tôi thử quy trình tại ' +
          screen +
          '. ' +
          facts +
          '. Sau bước ' +
          middle +
          ', tôi muốn ' +
          command,
      ][i % 3];
    };
    return [0, 1].flatMap((variant) => {
      const stem = stemFor([variant ? a : ok, ...other]);
      return paired('eligibility-' + key + '-' + variant, stem, module, {
        ...check[variant](stem, doc),
        doc,
        variant,
        style,
        controls: [stemFor(other), stemFor([ok, ...other, a])],
        input: new RegExp(norm(command)),
        result: new RegExp('^' + norm(variant ? deny : success) + '$'),
        dependencies: {
          conditions: [pre, variant ? rule : permit, ...(variant ? [] : proof)],
          actions: ['mở ' + screen, middle, command],
          forbidden: variant ? success : deny,
        },
      });
    });
  });
}
