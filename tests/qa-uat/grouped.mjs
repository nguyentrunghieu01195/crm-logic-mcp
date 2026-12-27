// Independently authored after freezing round nine. The temporary bank holds
// one hypothetical policy per module. No production parser computes the oracle.
import assert from 'node:assert/strict';
import { modules } from './panel.mjs';
import { isolation, paired } from './unseen.mjs';
import { norm } from './history.mjs';

// Module | screen | approval document | intermediate action | command | observed outcome
const records = `
1da3|bàn phân nhóm khách tái mua|đề án tái mua|chọn nhóm khách cũ|gắn nhãn trở lại|nhãn trở lại được gắn với hồ sơ khách
f4a4|sổ cấp bản sao rút gọn|phiếu sử dụng bản sao|nhập mã buổi làm việc|trích bản sao rút gọn|cán bộ chỉ được phép đọc phần thông tin công khai
0bee|hộp giữ linh kiện sửa chữa|đề nghị mượn linh kiện|quét nhãn bo mạch|giữ bộ bo mạch|bo mạch được đưa vào khay chờ sửa
5dc2|trạm hướng dẫn điện thoại viên|lịch kèm cặp|chọn cuộc gọi mẫu|phát lời hướng dẫn|hệ thống cho phép nghe phần mở đầu
8ca9|bảng bố trí lối tắt cá nhân|bản dựng thanh bên|chọn biểu tượng lịch|đưa lịch lên thanh bên|biểu tượng lịch được thêm vào thanh bên
e7fc|phòng kiểm tra tiêu đề thư|kế hoạch thử tiêu đề|nhập dòng giới thiệu|đọc tiêu đề thử|người soạn được quyền xem trước dòng giới thiệu
f133|bàn thu hồi khay gỗ|phiếu hoàn vỏ|quét mã chân khay|nhận khay đã dùng|khay gỗ được chuyển vào khu xử lý
cf11|sổ bàn giao khách hội nghị|phương án chia khách|chọn dãy ghế đầu|bàn giao khách vip|hệ thống cho phép phân nhóm khách ưu tiên
d5bd|khay soát cam kết giao hàng|phiếu đổi lịch giao|nhập ngày giao sớm|trình lịch giao sớm|lịch giao được chuyển tới bộ phận vận chuyển
fc49|bảng phối màu hàng mẫu|đề nghị đổi tông|chọn bảng màu lạnh|thử màu phụ|giao diện cho phép xem màu phụ
3535|bảng chia đợt tin nhắc học|kế hoạch gọi lớp|chọn lớp cuối tuần|mở đợt nhắc học|đợt nhắc học được kích hoạt
25ab|kho phản hồi bằng giọng nói|bản ghi lời đáp|chọn đoạn cảm ơn|gửi đoạn cảm ơn|nhân viên được phép nghe thử lời đáp
e9b4|sổ biến thông báo nhận hàng|mẫu tin nhận tại tủ|nhập số ngăn tủ|ghép vị trí tủ|vị trí tủ được gắn vào bản nháp
e0f9|sổ tổng hợp phiếu kín|kế hoạch công bố kết quả|chọn nhóm phản hồi đủ lượt|xem bảng tổng hợp|hệ thống chỉ cho phép xem tỷ lệ chung
be7d|bảng luân phiên thiết bị quầy|phiếu mượn máy quét|quét số thiết bị|đưa máy vào ca|máy quét được gán cho ca hiện tại
2546|trạm đối soát bảng giờ công|đề nghị liên kết bảng|chọn trang ca đêm|kiểm tra hàng trống|người lập được phép xem các dòng trống
f442|sổ nhận lô phiếu đổi hàng|bảng ghép mã phiếu|nhập số quầy trả|tiếp nhận phiếu đổi|phiếu đổi được chuyển tới quầy trả
b1c4|bảng đặt trước phòng gội|đơn mượn phòng|chọn phòng có giường đôi|giữ phòng gội|lễ tân được phép ghi giờ giữ chỗ
381a|sơ đồ tổ phản ứng nhanh|quyết định lập tổ|chọn ban điều phối|đưa tổ lên sơ đồ|tổ mới được gắn với ban điều phối
cec6|khay bình luận chờ trích đăng|phiếu xin trích bài|chọn đoạn nhận xét|trích đăng nhận xét|hệ thống cho phép xem phần trích dẫn
ae2d|bảng cấp phiên đọc ngắn hạn|đề nghị đọc tạm|chọn nhóm kiểm toán|mời đọc hồ sơ|lời mời được chuyển vào hàng đợi
ddfd|sổ phân bổ số nội bộ|phiếu cấp máy lẻ|nhập đầu số khu vực|nhận số máy lẻ|người dùng được quyền chọn số còn trống
ae9b|khay rà chứng từ hội nghị|bảng chia chi phí phòng|chọn dòng tiền thuê|đưa vào sổ đối chiếu|dòng tiền thuê được ghi nhận trong sổ đối chiếu
275b|trạm cân đối quỹ dự phòng|kế hoạch rút dự phòng|chọn tháng hội thảo|xin cấp hạn ngạch|hệ thống cho phép nhập hạn ngạch đề xuất
40a5|bàn đề xuất phí vận chuyển mẫu|phiếu gửi hàng mẫu|nhập mã bưu kiện|trình khoản cước|khoản cước được chuyển tới người soát phí
5b01|sổ xác minh túi tiền niêm phong|bản kê niêm phong|quét tem túi tiền|mở túi đối soát|thủ quỹ được phép xem số tiền kê khai
9093|khung hỏi đáp bàn giao quỹ|bản giải trình tiền lẻ|chọn câu hỏi tồn|gắn giải trình|giải trình được liên kết với câu hỏi
4c60|hộp chờ cấp mã chuyển quỹ|đề nghị chuyển ca sáng|chọn két tiếp nhận|xin số chuyển quỹ|hệ thống cho phép xem số tham chiếu
76c7|sổ thỏa thuận giãn nợ|phương án tách kỳ|nhập số kỳ bổ sung|xếp lại hạn trả|lịch trả được đưa vào danh sách chờ ký
dea2|tủ hồ sơ chứng chỉ ngoại ngữ|phiếu kiểm chứng văn bằng|chọn chứng chỉ tiếng Nhật|đọc kết quả kiểm chứng|chuyên viên được phép đọc kết quả đối chiếu
3de2|sổ điều chỉnh nơi nhận lương|phụ lục tài khoản nhận|chọn chi nhánh trả lương|gửi phụ lục mới|phụ lục được chuyển tới bên ký
3dd7|bảng theo dõi khắc phục sự cố|kế hoạch sửa máy|chọn hành động phòng ngừa|mở đợt hậu kiểm|hệ thống cho phép phân công người hậu kiểm
bb02|bàn thu giấy tờ bảo hiểm|đơn điều chỉnh thân nhân|quét mã giấy hẹn|nhận giấy bổ sung|giấy bổ sung được đính kèm vào hồ sơ
9a1a|sổ đổi ca chăm con|đơn chuyển ca trưa|chọn người trực thay|xin đổi ca trưa|nhân viên được quyền trình lịch thay thế
5dd5|bảng tách giờ hướng dẫn|phiếu ghi giờ giảng|nhập số buổi kèm|ghép giờ giảng|giờ giảng được cộng vào tổng giờ hướng dẫn
578a|bàn nhận đề nghị hoãn khấu trừ|đơn giãn kỳ ứng|chọn kỳ nhận thưởng|dời lịch thu ứng|phần mềm cho phép chọn mốc thu mới
c288|kho lịch sử cấp quyền đọc lương|phiếu rà soát truy cập|chọn tài khoản được kiểm tra|trích danh sách lượt mở|danh sách được chuyển qua bước ẩn thông tin
0f1b|bảng phân loại ca trực lễ|lịch trực tết|chọn nhóm trực tối|dùng mẫu trực tối|quản trị viên được phép xem ca mẫu
8c0c|bàn bàn giao hồ sơ quyết toán|bản tổng hợp thu nhập|chọn nhóm hồ sơ thuê ngoài|chuyển tập quyết toán|tập hồ sơ được tiếp nhận tại bàn thuế
7828|quầy đăng ký suất khám sức khỏe|danh sách khám định kỳ|chọn cơ sở khám xa|đặt suất khám|người đăng ký được phép giữ lịch buổi sáng
7a58|sổ xác minh lượt về sau nửa đêm|đơn bổ sung giờ về|chọn ca trực dài|gán lượt về muộn|lượt về được gắn với ca trực dài
f2eb|kho tiêu chí chăm sóc sau bán|đề án theo dõi lượt gọi|nhập số ngày theo dõi|thử tiêu chí gọi lại|hệ thống cho phép chạy thử trên nhóm nhỏ
6c8f|bảng chia mục tiêu theo cụm cửa hàng|phương án chia doanh số|chọn cụm sân bay|giao mức doanh số|mức doanh số được gán cho cụm sân bay
719b|sổ gom nhóm sản phẩm tái chế|bảng phân loại vật liệu|chọn nhóm giấy cũ|ghép chỉ tiêu tái chế|người dùng được quyền chọn chỉ tiêu ghép
bf2e|khay bổ sung cam kết quý|bản cam kết đội xe|nhập số chuyến cam kết|trình cam kết quý|cam kết được chuyển tới trưởng đội
5ccf|bảng tính điểm phản hồi nhanh|phiếu xác nhận thời gian|nhập số phút chờ|xem điểm tốc độ|hệ thống cho phép xem điểm trước làm tròn
f6ad|thư viện mẫu chia trọng số|phương án cân bằng điểm|chọn nhóm phục vụ|phân phối mẫu điểm|mẫu điểm được liên kết với nhóm phục vụ
2d1b|bàn mở kỳ chấm thử|lịch chấm mẫu|chọn tuần chạy thử|mở kỳ đánh giá thử|phần mềm cho phép nhập điểm tạm
781b|sổ đổi điểm dừng giữa tuyến|phiếu đổi trạm ghé|quét tem điểm thay thế|ghi nhận trạm mới|trạm mới được thêm vào lịch đi tuyến
2198|bảng xét lượt in nhãn tài sản|phiếu cấp lượt in|chọn nhóm thiết bị mượn|cấp lượt in nhãn|người trực chỉ được phép in một nhãn
00a1|sổ xin cấp mặt bằng thi công|đơn nhận mặt bằng|chọn khu nhà kho|trình mốc nhận đất|mốc nhận đất được chuyển sang bước kiểm tra
1876|bảng tiếp nhận việc hỗ trợ chéo|đề xuất điều phối người|chọn việc hỗ trợ đêm|đưa việc sang tổ bạn|điều phối viên được phép mời tổ bạn
`
  .trim()
  .split('\n')
  .map((line) => line.split('|'));

export const forms = [
  'Phủ định ba điều kiện nối bằng “hoặc”',
  'Phủ định nhóm “và” đứng trước điều kiện thay thế',
  'Phủ định nhóm “và” đứng sau điều kiện thay thế',
  'Hai lớp phủ định với nhóm “và” bên trong',
];
const upper = (s) => s[0].toUpperCase() + s.slice(1);
export function grouped() {
  const checks = [0, 1].map(() => isolation('reports/qa-uat-round-eight.json.gz'));
  const names = new Map(modules.map((m) => [m.id.slice(5, 9), m.nameVi]));
  assert.equal(records.length, 52);
  assert.deepEqual(new Set(records.map((row) => row[0])), new Set(names.keys()));
  return records.flatMap(([key, screen, owner, middle, command, success], i) => {
    const module = names.get(key);
    const pre = [
      'tổ trưởng đã bàn giao',
      'người thử đã nhận nhiệm vụ',
      'đơn vị đã xác nhận đầu ca',
      'tổ kiểm soát đã đăng nhập',
      'nhóm thẩm tra đã điểm danh',
    ][i % 5];
    const a = owner + ' chưa duyệt',
      clear = owner + ' đã duyệt';
    const b = 'lô có cờ kiểm tra',
      free = 'lô không có cờ kiểm tra';
    const c = 'kênh xử lý bị khóa',
      online = 'kênh xử lý không bị khóa';
    // Each reference explicitly specifies the two samples and the facts
    // supporting the allowed outcome. No answer or search rank is used.
    const style = i % 4;
    const [block, allowInput, denyInput, required] = [
      [a + ' hoặc ' + b + ' hoặc ' + c, [clear, free, online], [a, free, online], [clear, free, online]],
      ['(' + a + ' và ' + b + ') hoặc ' + c, [clear, b, online], [a, b, online], [clear, online]],
      [a + ' hoặc (' + b + ' và ' + c + ')', [clear, free, c], [clear, b, c], [clear, free]],
      [
        a + ' hoặc không phải (' + free + ' và ' + online + ')',
        [clear, free, online],
        [clear, free, c],
        [clear, free, online],
      ],
    ][style];
    assert.equal(allowInput.filter((s, k) => s !== denyInput[k]).length, 1);
    const permit = ['không phải', 'không đúng là', 'không phải rằng'][i % 3] + ' (' + block + ')';
    const stop = 'hệ thống từ chối thao tác ' + command;
    const branches = ['Nếu ' + permit + ', ' + success + '.', 'Nếu ' + block + ', ' + stop + '.'];
    if (i % 5 < 2) branches.reverse();
    const flow = [
      'Mở ' + screen + '. Tiếp theo, ' + middle + '. Bấm ' + command + '.',
      'Người dùng mở ' + screen + ', sau đó ' + middle + '. Cuối cùng, nhấn ' + command + '.',
      'Mở ' + screen + '. Chọn bản ghi mẫu. Sau đó, ' + middle + ', rồi bấm ' + command + '.',
    ][i % 3];
    const actions = ['mở ' + screen, ...(i % 3 === 2 ? ['chọn bản ghi mẫu'] : []), middle, command];
    const doc = {
      id: 'group-policy-' + key,
      moduleNameVi: module,
      questionType: 'Quy trình',
      questionVi: 'Việc ' + command + ' tại ' + screen + ' được xét theo những điều kiện nào?',
      answerVi: 'Điều kiện áp dụng: ' + pre + '. ' + flow + ' ' + branches.join(' '),
      tags: [command, screen],
    };
    const ask = (items) => {
      const facts = items.map(upper).join('. ');
      return [
        'Tôi mở ' +
          screen +
          ' sau khi ' +
          pre +
          '. Biên bản ghi nhận như sau. ' +
          facts +
          '. Tôi ' +
          middle +
          ' và nhấn ' +
          command,
        'Ở ' + screen + ', ' + pre + '. ' + facts + '. Người thực hiện ' + middle + ' rồi yêu cầu ' + command,
        upper(pre) +
          '. Tại ' +
          screen +
          ', tôi chọn bản ghi mẫu rồi ' +
          middle +
          '. Kết quả rà soát như sau. ' +
          facts +
          '. Lúc này tôi bấm ' +
          command,
      ][i % 3];
    };
    return [0, 1].flatMap((variant) => {
      const items = variant ? denyInput : allowInput;
      const ordered = i % 2 ? [items[2], items[0], items[1]] : items;
      const stem = ask(ordered);
      const controls = [ask(allowInput.slice(1)), ask([...allowInput, a])];
      return paired('grouped-' + key + '-' + variant, stem, module, {
        ...checks[variant](stem, doc),
        doc,
        variant,
        style,
        controls,
        input: new RegExp(norm(command)),
        result: new RegExp('^' + norm(variant ? stop : success) + '$'),
        dependencies: {
          conditions: [pre, variant ? block : permit, ...(variant ? [] : required)],
          actions,
          forbidden: variant ? success : stop,
        },
      });
    });
  });
}
