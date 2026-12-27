// Last holdout. New policies loaded only in an isolated copy of the knowledge bank.
// The person authoring the examples specifies the paired decisions directly.
import { modules } from './panel.mjs';
import { isolation, paired } from './unseen.mjs';
import { grouped } from './grouped.mjs';
import { norm } from './history.mjs';
import assert from 'node:assert/strict';
// module | register | authorization | second object | preparation | button | permitted result
const cases = `
1da3|sổ khách tham quan xưởng|đơn tham quan|mã đoàn|chọn cổng bắc|cấp thẻ tham quan|khách được phép nhận thẻ vào cổng
f4a4|kho bản chụp đã che mặt|phiếu cung cấp ảnh|dấu kiểm duyệt|chọn ảnh thẻ phụ|xem vùng đã che|hệ thống chỉ cho phép xem bản đã che
0bee|bảng hẹn kiểm định tại nhà|lịch kiểm định|mã kỹ thuật viên|nhập quận phục vụ|đặt lượt kiểm định|lượt kiểm định được chuyển cho tổ lưu động
5dc2|sổ đăng ký gọi bù|đề nghị gọi bù|mã ca trực|chọn số gọi nhỡ|phân lượt gọi bù|lượt gọi bù được gán cho ca sau
8ca9|bộ sưu tập biểu tượng trang chủ|mẫu giao diện|tệp biểu tượng|chọn kiểu đơn sắc|thay biểu tượng đầu trang|quản trị viên được quyền xem bản thay đổi
e7fc|phòng thử phông chữ bản tin|bản soát thư|gói phông chữ|chọn kiểu chữ nhỏ|xem thư chữ nhỏ|giao diện hiển thị bản xem thử
f133|sổ lưu mẫu nguyên liệu|phiếu tách mẫu|mã ngăn đông|quét lọ mẫu|đưa lọ vào ngăn|lọ mẫu được gắn với ngăn đông
cf11|bàn hẹn trình diễn sản phẩm|kịch bản trình diễn|vé khách mời|chọn sân khấu phụ|xếp lượt trình diễn|người điều phối được phép ghi giờ trình diễn
d5bd|khay cam kết mua tối thiểu|bản đề xuất sản lượng|chữ ký đối tác|nhập sản lượng lô|gắn cam kết lô|cam kết được liên kết với hợp đồng khung
fc49|thư viện quà sinh nhật|mẫu thiệp điện tử|mã gói quà|chọn kiểu thiệp gấp|ghép thiệp vào quà|hệ thống cho phép xem bộ quà hoàn chỉnh
3535|danh bạ nhóm nhận mã dự thưởng|đợt phát mã|tập số nhận|chọn giải khuyến khích|gửi mã quay thử|hệ thống cho phép gửi mã tới nhóm thử
25ab|kho ảnh trả lời nhanh|bộ ảnh địa chỉ|liên kết ảnh|chọn bản đồ nhỏ|chèn ảnh chỉ đường|ảnh chỉ đường được đưa vào khung soạn
e9b4|bảng tra cứu tin đổi điểm|mẫu thông báo đổi điểm|mã hội viên|nhập số điểm đổi|xem tin đổi điểm|chuyên viên được phép đọc nội dung thử
e0f9|khay kiến nghị bổ sung|đề nghị thêm đáp án|mã kỳ hỏi ý kiến|chọn đề mục di chuyển|trình lựa chọn khác|lựa chọn được chuyển tới ban tổ chức
be7d|trạm chọn máy in dự phòng|kế hoạch chuyển máy|mã thiết bị phụ|chọn khổ tem tròn|in tem hiệu chuẩn|hệ thống cho phép in một tem thử
2546|bàn lấy tiêu đề trang tính|phương án nhập cột|liên kết bảng nguồn|chọn hàng thứ ba|nhận tên cột|tên cột được đưa vào vùng ghép thử
f442|bảng rà chuyển kho cửa hàng|bản kê luân chuyển|mã cửa hàng nhận|quét kiện gửi đi|xác nhận kiện liên chi nhánh|kiện được chuyển vào danh sách đang đi
b1c4|trạm nhận khách làm móng|phiếu đổi kỹ thuật viên|mã ghế chờ|chọn bàn cạnh cửa|chuyển bàn phục vụ|lễ tân được phép chuyển khách sang bàn mới
381a|sổ bố trí điều phối viên|tờ trình lập cụm|mã địa bàn|chọn cụm vùng núi|giao cụm địa bàn|điều phối viên được gắn với cụm vùng núi
cec6|kho ý kiến cố vấn|bản tóm tắt cuộc họp|thẻ chủ đề|chọn lời khuyên chính|ghim lời cố vấn|lời khuyên được đưa vào mục tham khảo
ae2d|bảng xét quyền thay mặt ký|kiến nghị ủy quyền|mã phiên ký|chọn nhóm hồ sơ kỹ thuật|xin phiên ký tạm|người nhận chỉ được phép xem danh sách chờ ký
ddfd|sổ người hướng dẫn hội nhập|lịch tham quan nội bộ|mã nhân viên mới|chọn người dẫn đoàn|ghép người hướng dẫn|người hướng dẫn được gán cho nhân viên mới
ae9b|bàn soát phí bảo trì máy|bản chia phí định kỳ|số hiệu chứng từ|chọn tổ sửa chữa|kết chuyển phí máy|chi phí được chuyển vào sổ bảo trì
275b|khay phân hạn mức nhiên liệu|kế hoạch cấp xăng|mã thẻ xe|chọn tuyến dài|trình định mức nhiên liệu|hệ thống cho phép gửi mức đề xuất
40a5|sổ đề nghị thuê gian hàng|đơn dự hội chợ|mã vị trí gian|nhập diện tích thuê|gửi dự trù thuê gian|dự trù được chuyển tới phòng hành chính
5b01|bảng nhận quỹ đầu phiên|biên bản giao tiền lẻ|số niêm két|quét mã ngăn kéo|nhận quỹ ca sớm|thu ngân được quyền đối chiếu tiền đầu phiên
9093|sổ nhắn tin đối chiếu quỹ|bản xác minh chênh lệch|mã lượt kiểm kê|chọn ghi chú tiền xu|đính lời giải thích|ghi chú được liên kết với bản kiểm kê
4c60|trạm xác nhận phiếu chi hộ|lệnh chi hộ|mã đơn vị thụ hưởng|chọn tài khoản trung gian|trình phiếu chi hộ|phiếu chi hộ được chuyển qua bước soát chữ ký
76c7|bàn gửi hẹn đối chiếu dư nợ|lịch xác nhận nợ|mã khách đối ứng|chọn tuần cuối quý|gửi hẹn xác nhận|kế toán được phép trình thư hẹn
dea2|tủ lưu hồ sơ biệt phái|quyết định biệt phái|mã đơn vị tiếp nhận|nhập ngày có mặt|nộp xác nhận đến nơi|xác nhận được đính kèm vào hồ sơ biệt phái
3de2|bảng điều chỉnh giờ làm|phụ lục giờ linh hoạt|mã lịch làm việc|chọn buổi làm ngắn|trình thỏa thuận giờ|thỏa thuận được chuyển cho đại diện ký
3dd7|kho biên bản hỏng thiết bị|bản xác định nguyên nhân|mã tài sản hỏng|chọn ảnh vết nứt|trình ảnh giám định|cán bộ được phép xem trước ảnh giám định
bb02|sổ nhận thẻ bảo hiểm mới|bảng bàn giao thẻ|mã thẻ thay thế|quét phong bì thẻ|nhận thẻ cấp lại|thẻ được liên kết với hồ sơ bảo hiểm
9a1a|bàn tiếp nhận đơn làm xa|lịch làm ngoài văn phòng|mã nơi làm việc|chọn buổi sáng thứ sáu|trình ngày làm xa|người lập được phép gửi ngày đã chọn
5dd5|khay kiểm tiền giảng chuyên đề|bảng giờ báo cáo|mã chuyên đề|nhập số giờ thực dạy|tách tiền đứng lớp|tiền đứng lớp được đưa vào bảng chi tiết
578a|sổ chi ứng theo chuyến|đề nghị ứng công tác|mã chuyến khảo sát|chọn mốc khởi hành|trình tiền ứng chuyến|hệ thống cho phép ghi khoản đề nghị
c288|kho lịch sử tải phụ lục lương|lệnh tra soát lượt tải|mã phiên truy vấn|chọn khoảng đầu quý|đọc lượt tải xuống|kiểm soát viên chỉ được phép xem thời điểm tải
0f1b|bàn thiết lập lịch phục vụ tối|mẫu ca tăng cường|mã ngày áp dụng|chọn ca bán đêm|dùng lịch tăng cường|lịch tăng cường được gắn vào tuần kế tiếp
8c0c|quầy nhận chứng từ tặng quà|bản khai giá trị quà|mã khoản nhận|chọn nhóm hiện vật|ghi nhận giá trị quà|khoản quà được đưa vào bảng kê thử
7828|sổ cấp suất ăn hội thao|danh sách vận động viên|mã vé ăn|chọn suất chay|đăng ký suất chay|nhân viên được phép nhận mã suất ăn
7a58|trạm duyệt công đào tạo ngoài tỉnh|danh sách lớp học|mã điểm danh|quét thẻ học viên|nhận giờ học|giờ học được cộng vào tổng giờ đào tạo
f2eb|bảng xét điểm bảo quản tài sản|bộ tiêu chí kiểm kê|mã nhóm thiết bị|nhập số lần bảo trì|thử điểm bảo quản|hệ thống cho phép xem điểm thử
6c8f|bàn ghép mục tiêu theo tuyến|bản phân vùng mục tiêu|mã chặng giao|chọn tuyến sông|phân nhóm mục tiêu tuyến|mục tiêu được gắn với tuyến sông
719b|sổ chỉ tiêu hàng ký gửi|bảng ghép ngành hàng|mã quầy ký gửi|chọn nhóm đồ gốm|ghép mục tiêu ký gửi|hệ thống cho phép chọn mục tiêu theo quầy
bf2e|bàn nhận cam kết chất lượng|phiếu giao chất lượng|mã dây chuyền|nhập tỷ lệ đạt mẫu|gửi cam kết chất lượng|cam kết được chuyển tới bộ phận đo lường
5ccf|bảng tính điểm bàn giao sớm|lịch giao sản phẩm|mã đợt bàn giao|nhập số giờ tiết kiệm|tính điểm vượt tiến độ|điểm tiến độ được tính lại
f6ad|thư viện mẫu đánh giá chéo|phương án chọn giám khảo|mã vòng chấm|chọn nhóm cố vấn|mở đánh giá chéo|hệ thống cho phép mời giám khảo
2d1b|sổ thiết lập nhắc rà điểm|mẫu nhắc cuối quý|mã danh sách nhận|chọn ngày giữa tuần|đặt lịch soát điểm|lịch soát điểm được tạo trong quý hiện tại
781b|sổ giao mẫu trưng bày tại quầy|phương án trưng bày|mã điểm giao|quét tem kệ giữa|xác nhận trưng bày|nhân viên được phép nộp ảnh kệ hàng
2198|bàn nhận phân công xem giá vốn|đơn xin xem chi phí|mã đợt rà giá|chọn nhóm linh kiện|trình lượt đọc giá|hệ thống chỉ cho phép xem giá của nhóm đã chọn
00a1|khay nghiệm thu bản vẽ điện|biên bản thử tải|mã tầng thi công|chọn bản vẽ tầng trệt|trình bản vẽ điện|bản vẽ được chuyển tới tổ nghiệm thu
1876|sổ chia việc theo chuyên môn|kế hoạch hỗ trợ cuối tuần|mã nhóm nhận việc|chọn tổ trực nhanh|đưa việc vào lịch trực|công việc được gán cho tổ trực nhanh
`
  .trim()
  .split('\n')
  .map((s) => s.split('|'));
export const shapes = [
  'Phủ định hai điều kiện',
  'Phủ định ba điều kiện lồng nhau',
  'Phủ định kết hợp “hoặc” và “và”',
  'Phủ định bên trong nhóm đã phủ định',
];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
export function clearance(extra = grouped()) {
  const checks = [0, 1].map(() => isolation('reports/qa-uat-round-eight.json.gz', extra));
  const names = new Map(modules.map((m) => [m.id.slice(5, 9), m.nameVi]));
  assert.equal(cases.length, 52);
  assert.deepEqual(new Set(cases.map((row) => row[0])), new Set(names.keys()));
  return cases.flatMap(([key, screen, owner, token, middle, command, success], i) => {
    const module = names.get(key);
    const pre = [
      'sổ ca đã mở',
      'nhóm đã ký nhận',
      'đội trực đã vào ca',
      'nhân viên đã có mặt',
      'tổ kiểm tra đã điểm danh',
      'hồ sơ thử đã tạo',
    ][i % 6];
    const a = owner + ' chưa duyệt',
      ok = owner + ' đã duyệt',
      b = token + ' không hợp lệ',
      valid = token + ' hợp lệ';
    const c = 'cổng nội bộ bị khóa',
      free = 'cổng nội bộ không bị khóa';
    // A=unapproved, B=invalid, C=locked. These paired examples differ in
    // one fact only. The support list contains the decisive observed facts.
    const style = Math.floor(i / 2) % 4;
    const [blocked, permittedFacts, refusedFacts, support] = [
      [b + ' hoặc ' + a, [ok, valid], [a, valid], [ok, valid]],
      ['(' + b + ' hoặc ' + a + ') hoặc ' + c, [ok, valid, free], [ok, valid, c], [ok, valid, free]],
      [c + ' hoặc (' + b + ' và ' + a + ')', [ok, b, free], [a, b, free], [ok, free]],
      [
        b + ' hoặc không phải (không phải ' + a + ' và ' + free + ')',
        [ok, valid, free],
        [ok, b, free],
        [ok, valid, free],
      ],
    ][style];
    assert.equal(permittedFacts.filter((x, j) => x !== refusedFacts[j]).length, 1);
    const permit =
      ['không đúng là', 'không phải là', 'không phải rằng', 'không phải'][i % 4] + ' (' + blocked + ')';
    const denial =
      ['phần mềm chặn thao tác ', 'hệ thống không cho phép ', 'hệ thống từ chối yêu cầu '][i % 3] + command;
    const rules = ['Khi ' + permit + ', ' + success + '.', 'Nếu ' + blocked + ', ' + denial + '.'];
    if (i % 2) rules.reverse();
    const steps = ['mở ' + screen, middle, command];
    const flow =
      i % 2
        ? 'Người dùng mở ' + screen + '. Sau đó, ' + middle + '. Nhấn ' + command + '.'
        : 'Mở ' + screen + ', rồi ' + middle + '. Cuối cùng, bấm ' + command + '.';
    const doc = {
      id: 'clearance-case-' + key,
      moduleNameVi: module,
      questionType: 'Quy trình',
      questionVi: 'Căn cứ nào để ' + command + ' ở ' + screen + '?',
      answerVi: 'Điều kiện ban đầu: ' + pre + '. ' + flow + ' ' + rules.join(' '),
      tags: [screen, command],
    };
    const ask = (list) => {
      const states = (i % 2 ? [...list].reverse() : list).map(cap).join('. ');
      return [
        'Trên ' +
          screen +
          ', ' +
          pre +
          '. Nhóm đối soát báo lại. ' +
          states +
          '. Người phụ trách ' +
          middle +
          ' rồi bấm ' +
          command,
        'Tôi cần kiểm tra một lượt xử lý. ' +
          cap(pre) +
          '. ' +
          states +
          '. Tôi mở ' +
          screen +
          ' và ' +
          middle +
          '. Tiếp đó tôi nhấn ' +
          command,
        'Khi ' + pre + ', tôi vào ' + screen + ' để ' + middle + '. ' + states + '. Tôi thử ' + command,
        'Tôi đã rà lại thông tin trước khi thao tác. ' +
          states +
          '. ' +
          cap(pre) +
          '. Người thực hiện mở ' +
          screen +
          ', ' +
          middle +
          ' và nhấn ' +
          command,
      ][i % 4];
    };
    return [0, 1].flatMap((variant) => {
      const stem = ask(variant ? refusedFacts : permittedFacts);
      return paired('clearance-' + key + '-' + variant, stem, module, {
        ...checks[variant](stem, doc),
        doc,
        variant,
        style,
        controls: [ask(permittedFacts.slice(1)), ask([...permittedFacts, a])],
        input: new RegExp(norm(command)),
        result: new RegExp('^' + norm(variant ? denial : success) + '$'),
        dependencies: {
          conditions: [pre, variant ? blocked : permit, ...(variant ? [] : support)],
          actions: steps,
          forbidden: variant ? success : denial,
        },
      });
    });
  });
}
