// Hypothetical policies only. One variable changes across each pair.
// No generated answer is read to build these references.
import { modules } from './panel.mjs';
import { isolation, paired } from './unseen.mjs';
import { norm } from './history.mjs';
import { remainingSettings } from './remaining-settings.mjs';
import assert from 'node:assert/strict';
// module | prerequisite | view | subject | step | action | allowed outcome
const records = `
1da3|hai hồ sơ đã đối chiếu|bàn ghép địa chỉ thư tín|mã bưu cục|chọn địa chỉ phụ|ghép nơi nhận thư|nhân viên được phép xem trước địa chỉ ghép
f4a4|ca hỗ trợ đã mở|sổ tra cứu số thay thế|giấy ủy nhiệm|nhập lý do tra cứu|đọc số rút gọn|hệ thống cho phép đọc bốn chữ số cuối
0bee|kỹ thuật viên đã đến|trạm trả máy mượn|biên nhận phụ kiện|quét tem máy mượn|trả máy dự phòng|biên nhận được gắn với lượt bảo hành
5dc2|cuộc gọi đã kết thúc|bảng chấm chất lượng âm thanh|kênh nghe lại|chọn đoạn ghi âm|nghe mẫu đầu cuộc|giám sát viên được quyền nghe đoạn đầu
8ca9|quản trị viên đã đăng nhập|trình sắp xếp thẻ thông tin|đề án bố cục|chọn ô hiển thị|áp dụng khung dọc|bố cục được chuyển tới nhóm dùng thử
e7fc|người soạn đã ký|khay kiểm màu bản tin|máy chủ thư mẫu|chọn phiên bản tối|gửi bản kiểm màu|phần mềm cho phép gửi thử tới hộp thư nội bộ
f133|thủ kho đã kiểm đếm|bàn niêm phong kiện lẻ|mã dây buộc|quét nhãn khay|niêm phong kiện xanh|kiện hàng được xếp vào khu chờ cân
cf11|nhóm bán đã bàn giao|sổ phân luồng khách tham dự|vé hội thảo|chọn phiên buổi chiều|phân khách vào phiên|khách được chuyển vào hàng đợi tư vấn
d5bd|hai bên đã ký nháy|két phụ lục giá|bản đính chính|chọn mã báo giá|ràng buộc phụ lục|phụ lục được liên kết với báo giá gốc
fc49|kho quà đã mở|quầy đổi tem tích lũy|lô quà tặng|nhập dãy tem|đổi lấy cốc sứ|hệ thống cho phép chọn màu cốc
3535|nội dung đã rà soát|sổ thử tin hai chiều|kịch bản hồi âm|nhập số nhận thử|khởi chạy đối thoại|tin hồi âm được chuyển tới tổ giám sát
25ab|nhóm chăm sóc đã nhận ca|bảng chuyển hội thoại khu vực|kênh trò chuyện|chọn vùng ven biển|bàn giao hội thoại|nhóm trực được phép đọc lịch sử trao đổi
e9b4|đơn vị gửi đã xác thực|kho mẫu báo lịch hẹn|biến giờ hẹn|điền giờ lấy mẫu|kết xuất tin hẹn|giao diện cho phép xem bản kết xuất
e0f9|hội đồng đã họp|hòm phiếu lấy ý kiến|thẻ cử tri|chọn phương án dự bị|bỏ phiếu bổ sung|lá phiếu được tiếp nhận tại hòm phụ
be7d|kết nối đã thử xong|danh bạ trạm nhận dữ liệu|trạm nhận|chọn luồng hồ sơ|ghép cổng chuyển tiếp|cổng được kết nối với trạm nhận
2546|trang tính đã chia sẻ|bàn ánh xạ cột tiền tệ|vùng đích|chọn cột ngoại tệ|đẩy số dư mẫu|người vận hành được phép ghi dòng thử
f442|đối tác đã xác nhận|sổ đối chiếu quầy lưu động|phương án ghép cửa hàng|chọn xe bán hàng|ghép mã xe|xe bán hàng được gán cho cửa hàng nhánh
b1c4|kỹ thuật viên đã nhận lịch|bàn điều phối ghế cắt|chi nhánh nhận|chọn ghế cạnh cửa|chuyển hẹn qua ghế|lịch được chuyển sang ghế đã chọn
381a|trưởng ban đã đồng ý|sơ đồ nhóm thực tập|mã đơn vị chủ trì|chọn cụm đào tạo|đặt nhóm trực thuộc|nhóm thực tập được gắn vào cụm đào tạo
cec6|chủ đề đã công bố|thư mục trích dẫn nội bộ|liên kết bài gốc|chọn đoạn trao đổi|trích lời vào bản tin|biên tập viên được phép trích lời trong nhóm
ae2d|quản lý đã đối chiếu|bàn cấp thẻ phiên tạm|phiếu mượn quyền|chọn khoảng truy cập|xin thẻ phiên|yêu cầu được chuyển qua bàn xét quyền
ddfd|nhân viên đã nhận việc|sổ đăng ký biệt danh|tài khoản tiếp nhận|nhập tên giao dịch|đăng ký tên gọi|hệ thống chấp nhận tên giao dịch mới
ae9b|kỳ kế toán đã mở|bảng đính chính số dư đầu kỳ|đề nghị điều chỉnh|chọn tài khoản con|lập dòng bù|dòng bù được đưa vào sổ tạm
275b|đơn vị đã trình kế hoạch|bàn giữ chỗ kinh phí|nguồn tài trợ|chọn gói hội nghị|giữ chỗ ngân sách|đơn vị được phép nhập khoản giữ chỗ
40a5|người lập đã khai mục đích|khay bổ sung vé tàu|mã hành trình|chọn chặng về|bổ sung cuống vé|cuống vé được đính kèm vào đề nghị
5b01|hai thủ quỹ đã đối chiếu|sổ bàn giao két phụ|giấy giao ca|chọn ngăn tiền mặt|giao chìa khóa|thủ quỹ sau được phép mở ngăn đã chọn
9093|cuộc họp đã kết thúc|phòng lưu ý kiến kiểm quỹ|biên bản họp|chọn nhận xét cuối|đính ý kiến kiểm đếm|ý kiến được liên kết với biên bản họp
4c60|chứng từ đã ký|sổ biên lai thu hộ|quyển biên lai|nhập số cuống|in liên khách|hệ thống cho phép in liên giao khách
76c7|hai bên đã đối soát|bàn chia đợt nhắc nợ|lịch thu hồi|chọn đợt hai|mở đợt nhắc tiếp|đợt hai được kích hoạt
dea2|nhân sự đã nhập hồ sơ|kho bản dịch văn bằng|dịch vụ xác thực|chọn bản song ngữ|nộp bản dịch|bản dịch được chuyển cho người thẩm tra
3de2|hai bên đã thỏa thuận|bàn gia hạn thử việc|số tham chiếu|nhập mốc gia hạn|chuyển bản gia hạn|chuyên viên được phép trình bản gia hạn
3dd7|tổ an toàn đã lập biên bản|kho ảnh hiện trường|chứng thư ảnh|chọn ảnh toàn cảnh|nộp ảnh đối chứng|ảnh được ghép với hồ sơ sự cố
bb02|hồ sơ đã đối chiếu|quầy đổi nơi đăng ký|đơn đổi địa điểm|chọn cơ sở mới|đổi nơi khám|hệ thống cho phép chuyển sang bước kiểm tra
9a1a|nhân viên đã giải trình|khay đề nghị đổi người duyệt|tuyến duyệt phụ|chọn người thay thế|chuyển lượt ký|người thay thế được phân công xử lý đơn
5dd5|bảng tạm đã tính xong|trạm xem phiếu lương kín|danh sách nhận phiếu|chọn dòng của tổ may|mở bản thu gọn|nhân viên được phép xem khoản thực nhận
578a|kế toán đã nhận đơn|bàn cân đối hoàn ứng|kênh thu hồi|nhập mã đợt ứng|xếp lịch bù trừ|lịch bù trừ được tạo trong kỳ kế tiếp
c288|đoàn kiểm tra đã có mặt|kho bản trích nhật ký|dấu thời gian|chọn khoảng rà soát|trích phiên đọc|hệ thống chỉ cho phép xem phiên đã chọn
0f1b|tổ trưởng đã gửi lịch|bàn chia mùa làm việc|thỏa thuận mùa vụ|chọn mùa cao điểm|gắn lịch mùa|lịch được gắn với mùa cao điểm
8c0c|kỳ thuế đã mở|kho giấy xác nhận cư trú|tờ khai cư trú|chọn đợt kê khai|liên kết nơi ở|giấy xác nhận được liên kết với tờ khai
7828|hội đồng đã xét xong|sổ phát huy hiệu đồng hành|đợt trao thưởng|chọn hạng bạc|phát mã nhận huy hiệu|người nhận được phép tải mã đổi quà
7a58|ca đêm đã kết thúc|bảng ghép lượt qua cổng|đơn xác nhận ca|chọn lượt về sáng|ghép công qua đêm|lượt về được ghép với lượt vào tối trước
f2eb|nhóm đã chọn đơn vị đo|trình chạy thử tiêu chí|bộ mẫu chuẩn|nhập kết quả tuần|thử thang đo|phần mềm cho phép so sánh với bộ mẫu
6c8f|quý đã khởi động|sổ chia chỉ tiêu miền núi|mã cụm huyện|chọn tổ lưu động|điều phối chỉ tiêu|chỉ tiêu được chuyển tới tổ lưu động
719b|đơn vị đã chốt danh mục|bảng ghép mặt hàng thay thế|quy ước quy đổi|chọn dòng bao bì|ghép nhóm tương đương|mặt hàng được xếp vào nhóm tương đương
bf2e|quản lý đã công bố mục tiêu|bàn nhận phần việc chung|phiếu phân bổ|chọn phần tự nhận|nhận tỷ trọng bổ sung|người phụ trách được phép ký nhận phần bổ sung
5ccf|số liệu đã tổng hợp|bàn tái tính điểm theo vùng|kỳ đánh giá|chọn miền trung|tính lại hệ số vùng|hệ số vùng được tính lại
f6ad|quản trị viên đã tạo kỳ|bảng phân phối mẫu chấm|phương án luân phiên|chọn nhóm đối chiếu|đưa mẫu vào kỳ|hệ thống cho phép dùng mẫu trong kỳ
2d1b|phòng kinh doanh đã đăng ký|danh sách nhận cảnh báo điểm|kênh nhắc điểm|chọn tổ bán xa|mở nhắc theo tuần|tổ bán xa được thêm vào danh sách nhận
781b|điều phối viên đã giao tuyến|bàn xác nhận vị trí phụ|mã cổng sau|quét thẻ địa điểm|xác nhận cổng phụ|nhân viên được phép ghi nhận điểm ghé
2198|chủ dữ liệu đã ký|bảng cấp lượt đọc hồ sơ|ủy quyền đọc|chọn phạm vi đối tác|cấp lượt tra cứu|hệ thống cho phép đọc hồ sơ đối tác
00a1|chủ đầu tư đã ký|bàn nghiệm thu mốc kỹ thuật|biên bản đo đạc|chọn giai đoạn nền|trình mốc hoàn công|hồ sơ được tiếp nhận tại phòng kỹ thuật
1876|người giao đã xác nhận|sổ nhận việc luân phiên|hàng đợi của tổ|chọn lượt làm tối|nhận lượt thay ca|người trực được phép nhận lượt thay ca
`
  .trim()
  .split('\n')
  .map((s) => s.split('|'));
export function allowed() {
  const real = remainingSettings();
  const checks = [0, 1].map(() => isolation('reports/qa-uat-round-seven.json.gz', real));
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
    ][i % 6].map((s) => owner + ' ' + s);
    const style = Math.floor(i / 3) % 4;
    const open = 'phiên tiếp nhận chưa đóng',
      closed = 'phiên tiếp nhận đã đóng';
    const positive = [
      yes,
      yes + ' và ' + open,
      'không phải (' + no + ' hoặc ' + closed + ')',
      'không phải là ' + no,
    ][style];
    const negative = [no, no + ' hoặc ' + closed, no + ' hoặc ' + closed, no][style];
    const refuse = ['hệ thống từ chối yêu cầu ', 'phần mềm chặn thao tác '][i % 2] + command;
    const rules = ['Khi ' + positive + ', ' + success + '.', 'Nếu ' + negative + ', ' + refuse + '.'];
    if (i % 3 === 1) rules.reverse();
    const steps = ['Mở ' + screen, middle, command];
    const instructions =
      i % 2
        ? 'Mở ' + screen + ', rồi ' + middle + '. Sau đó, bấm ' + command + '.'
        : 'Người dùng mở ' + screen + '. Tiếp theo, ' + middle + '. Nhấn ' + command + '.';
    const doc = {
      id: 'allow-study-' + key,
      moduleNameVi: module,
      questionType: 'Quy trình',
      questionVi: 'Tại ' + screen + ', lúc nào nhân viên có thể ' + command + '?',
      answerVi: 'Chuẩn bị: ' + pre + '. ' + instructions + ' ' + rules.join(' '),
      tags: [screen, command],
    };
    return [0, 1].flatMap((variant) => {
      const fact = variant ? no : yes,
        opposite = variant ? yes : no;
      const state = [
        fact,
        'không phải rằng ' + opposite,
        'không đúng là không phải ' + fact,
        'không đúng là ' + opposite,
      ][i % 4];
      const cond = state + ([1, 2].includes(style) ? '. Ngoài ra, ' + open : '');
      const stem = [
        'Tôi vào ' +
          screen +
          ' vì ' +
          pre +
          '. Đối chiếu cho thấy ' +
          cond +
          '. Tôi ' +
          middle +
          ' rồi yêu cầu ' +
          command,
        'Bên tôi ghi nhận ' +
          pre +
          '. Qua kiểm tra, ' +
          cond +
          '. Người phụ trách mở ' +
          screen +
          ' để ' +
          middle +
          '. Cuối cùng tôi bấm ' +
          command,
        'Tại ' +
          screen +
          ', ' +
          pre +
          '. Tôi ' +
          middle +
          ' và kiểm tra lại điều kiện. Kết luận là ' +
          cond +
          '. Giờ tôi muốn ' +
          command,
      ][i % 3];
      return paired('allow-' + key + '-' + variant, stem, module, {
        ...checks[variant](stem, doc),
        doc,
        variant,
        style,
        input: new RegExp(norm(command)),
        result: new RegExp('^' + norm(variant ? refuse : success) + '$'),
        dependencies: {
          conditions: [pre, variant ? negative : positive],
          actions: steps,
          forbidden: variant ? success : refuse,
        },
      });
    });
  });
}
