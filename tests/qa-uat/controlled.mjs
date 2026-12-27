// Hypothetical processes used ONLY in a temporary test KB. These are not
// assertions about Getfly CRM. One new rule per module, two user roles.
// The trigger and observation are the oracle, maintained independently of MCP.
import { cpSync, mkdtempSync, rmSync, readFileSync, writeFileSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
import { modules } from './panel.mjs';
import { norm } from './history.mjs';
import { paired, isolation } from './unseen.mjs';
const definitions = [
  [
    '1da3',
    'gộp hai hồ sơ hội viên',
    'lịch sử liên hệ được chuyển về hồ sơ chính',
    'Nhân viên vừa gộp hai hồ sơ hội viên của cùng khách. Tôi muốn rà lịch sử liên hệ trên hồ sơ chính',
  ],
  [
    'f4a4',
    'hết hạn xem dữ liệu riêng tư',
    'số điện thoại bị ẩn khỏi bảng tiếp nhận',
    'Quyền xem dữ liệu riêng tư vừa hết hạn, tôi mở lại bảng tiếp nhận để xem cách hiển thị số điện thoại',
  ],
  [
    '0bee',
    'đóng phiếu bảo hành lưu động',
    'biên bản bàn giao được gửi cho trưởng trạm',
    'Kỹ thuật viên đóng phiếu bảo hành lưu động tại nhà khách, muốn kiểm tra nơi nhận biên bản bàn giao',
  ],
  [
    '5dc2',
    'kết thúc cuộc gọi tư vấn',
    'bản ghi âm được gán cho phiên chăm sóc',
    'Tổng đài viên kết thúc cuộc gọi tư vấn đầu tiên và tìm bản ghi âm trong phiên chăm sóc',
  ],
  [
    '8ca9',
    'đổi nhóm phân loại địa bàn',
    'bộ lọc khách hàng được cập nhật theo nhóm mới',
    'Tôi đổi nhóm phân loại địa bàn cho chi nhánh và mở lại bộ lọc khách hàng',
  ],
  [
    'e7fc',
    'hủy lịch gửi thư tri ân',
    'thư chờ gửi bị loại khỏi hàng đợi',
    'Người phụ trách vừa hủy lịch gửi thư tri ân. Cần rà hàng đợi thư chờ gửi',
  ],
  [
    'f133',
    'xác nhận chuyển kho nội vùng',
    'số lượng chờ nhận được cộng vào kho đích',
    'Cửa hàng xác nhận chuyển kho nội vùng. Thủ kho cần đối chiếu số lượng chờ nhận ở kho đích',
  ],
  [
    'cf11',
    'kết thúc chiến dịch dùng thử',
    'cơ hội chưa chốt được chuyển sang nhóm nuôi dưỡng',
    'Tôi kết thúc chiến dịch dùng thử và cần tìm nhóm nhận các cơ hội chưa chốt',
  ],
  [
    'd5bd',
    'duyệt báo giá đại lý',
    'phiên bản báo giá được khóa',
    'Trưởng phòng duyệt báo giá đại lý, sau đó nhân viên muốn kiểm tra phiên bản báo giá còn sửa được không',
  ],
  [
    'fc49',
    'gỡ sản phẩm tặng kèm',
    'đơn giá quà tặng được tính lại theo bảng giá',
    'Bộ phận bán hàng gỡ sản phẩm tặng kèm rồi đối chiếu đơn giá quà tặng',
  ],
  [
    '3535',
    'tạm dừng đợt gửi tin',
    'các tin chưa gửi được giữ lại trong hàng chờ',
    'Đợt gửi tin đang chạy thì tôi bấm tạm dừng. Cần rà các tin chưa gửi trong hàng chờ',
  ],
  [
    '25ab',
    'chuyển cuộc trò chuyện nội bộ',
    'nhãn ưu tiên được giữ nguyên',
    'Điều phối viên chuyển cuộc trò chuyện nội bộ sang nhóm trực tối. Tôi kiểm tra lại nhãn ưu tiên',
  ],
  [
    'e9b4',
    'thu hồi mẫu thông báo ZNS',
    'mẫu bị loại khỏi danh sách gửi nhanh',
    'Tôi thu hồi mẫu thông báo ZNS và kiểm tra danh sách gửi nhanh của phòng kinh doanh',
  ],
  [
    'e0f9',
    'đóng khảo sát bữa trưa',
    'kết quả bình chọn được gửi cho ban tổ chức',
    'Vừa đóng khảo sát bữa trưa, tôi cần kiểm tra ban tổ chức có nhận được kết quả bình chọn không',
  ],
  [
    'be7d',
    'đổi múi giờ chi nhánh',
    'lịch nhắc được cập nhật theo giờ địa phương',
    'Người quản trị đổi múi giờ chi nhánh rồi rà lại lịch nhắc theo giờ địa phương',
  ],
  [
    '2546',
    'ngắt liên kết bảng đăng ký',
    'lịch đồng bộ bị xóa',
    'Từ Google Sheets tôi ngắt liên kết bảng đăng ký nhưng giữ tệp gốc. Tôi cần đối chiếu lịch đồng bộ',
  ],
  [
    'f442',
    'ghép mã cửa hàng KiotViet',
    'kho mặc định được gán cho cửa hàng',
    'Quản trị viên ghép mã cửa hàng KiotViet rồi vào xem kho mặc định của cửa hàng',
  ],
  [
    'b1c4',
    'xác nhận lịch hẹn KiotViet Salon',
    'thẻ dịch vụ được tạo mới',
    'Thu ngân xác nhận lịch hẹn KiotViet Salon rồi tìm thẻ dịch vụ trong hồ sơ',
  ],
  [
    '381a',
    'sáp nhập hai tổ bán hàng',
    'nhân viên được chuyển về phòng tiếp nhận',
    'Giám đốc cho sáp nhập hai tổ bán hàng, cần kiểm tra danh sách nhân viên ở phòng tiếp nhận',
  ],
  [
    'cec6',
    'ghim bình luận điều phối',
    'bình luận xuất hiện ở đầu cuộc thảo luận',
    'Điều phối viên ghim bình luận điều phối. Tôi mở lại cuộc thảo luận để xác nhận vị trí bình luận',
  ],
  [
    'ae2d',
    'khóa tài khoản thử việc',
    'phiên đăng nhập bị thu hồi',
    'Nhân sự khóa tài khoản thử việc trong giờ làm. Cần rà các phiên đăng nhập còn mở',
  ],
  [
    'ddfd',
    'kích hoạt hồ sơ cộng tác viên',
    'mã nhân viên được tạo mới',
    'Tôi kích hoạt hồ sơ cộng tác viên đã hoàn thành đào tạo và muốn kiểm tra mã nhân viên',
  ],
  [
    'ae9b',
    'chốt sổ chi nhánh',
    'bút toán điều chỉnh được chuyển sang kỳ tiếp theo',
    'Kế toán vừa chốt sổ chi nhánh và cần đối chiếu kỳ của bút toán điều chỉnh',
  ],
  [
    '275b',
    'thu hồi hạn mức dự phòng',
    'phần chưa dùng được cộng vào ngân sách chung',
    'Trưởng khối thu hồi hạn mức dự phòng. Kiểm tra ngân sách chung và phần chưa dùng',
  ],
  [
    '40a5',
    'trả lại đề nghị mua sắm',
    'phiếu quay về bước bổ sung báo giá',
    'Quản lý trả lại đề nghị mua sắm do thiếu báo giá. Tôi muốn kiểm tra bước xử lý của phiếu',
  ],
  [
    '5b01',
    'đóng quỹ tạm thời',
    'quỹ bị ẩn khỏi danh sách cấp tiền',
    'Thủ quỹ đóng quỹ tạm thời rồi vào màn cấp tiền để đối chiếu danh sách quỹ',
  ],
  [
    '9093',
    'đánh dấu trao đổi cần phản hồi',
    'thông báo được gửi cho người giữ quỹ',
    'Tôi đánh dấu trao đổi cần phản hồi trong quỹ chi nhánh, muốn kiểm tra người nhận thông báo',
  ],
  [
    '4c60',
    'xác nhận phiếu chuyển tiền',
    'mã đối soát được lưu vào phiếu nhận',
    'Kế toán xác nhận phiếu chuyển tiền và mở phiếu nhận để kiểm tra mã đối soát',
  ],
  [
    '76c7',
    'điều chỉnh kỳ hạn nợ',
    'ngày nhắc nợ được tính lại',
    'Khi kế toán điều chỉnh kỳ hạn nợ của đại lý, bộ phận thu hồi muốn kiểm tra ngày nhắc nợ',
  ],
  [
    'dea2',
    'hoàn tất hồ sơ tuyển dụng',
    'tài liệu được chuyển sang hồ sơ nhân viên',
    'Tôi hoàn tất hồ sơ tuyển dụng của ứng viên trúng tuyển, cần tìm tài liệu trong hồ sơ nhân viên',
  ],
  [
    '3de2',
    'gia hạn hợp đồng thử việc',
    'ngày đánh giá được cập nhật theo ngày kết thúc mới',
    'Nhân sự gia hạn hợp đồng thử việc và kiểm tra mốc đánh giá theo ngày kết thúc',
  ],
  [
    '3dd7',
    'mở lại sự cố an toàn',
    'trạng thái quay về bước điều tra',
    'Tôi mở lại sự cố an toàn đã đóng và kiểm tra trạng thái điều tra trên biên bản',
  ],
  [
    'bb02',
    'xác nhận tăng bảo hiểm',
    'tháng bắt đầu được ghi nhận trên hồ sơ',
    'Chuyên viên xác nhận tăng bảo hiểm rồi mở hồ sơ để xem tháng bắt đầu',
  ],
  [
    '9a1a',
    'từ chối đơn nghỉ bù',
    'số giờ giữ chỗ được trả lại',
    'Quản lý từ chối đơn nghỉ bù, nhân viên cần đối chiếu số giờ giữ chỗ',
  ],
  [
    '5dd5',
    'tính lại lương ca đêm',
    'phụ cấp được cập nhật theo bảng công',
    'Kế toán tính lại lương ca đêm sau khi sửa bảng công. Tôi cần so phụ cấp',
  ],
  [
    '578a',
    'giải ngân tạm ứng lương',
    'khoản khấu trừ được ghi nhận cho kỳ kế tiếp',
    'Thủ quỹ giải ngân tạm ứng lương và tôi cần kiểm tra kỳ ghi nhận khoản khấu trừ',
  ],
  [
    'c288',
    'mở chi tiết mức lương',
    'thời điểm truy cập được lưu vào nhật ký',
    'Trưởng bộ phận mở chi tiết mức lương. Tôi đối chiếu thời điểm truy cập với nhật ký',
  ],
  [
    '0f1b',
    'đặt lại lịch nghỉ chuẩn',
    'các ngày nghỉ riêng được giữ nguyên',
    'Người phụ trách đặt lại lịch nghỉ chuẩn và so sánh các ngày nghỉ riêng đã nhập',
  ],
  [
    '8c0c',
    'duyệt hồ sơ giảm trừ',
    'người phụ thuộc được bổ sung vào danh sách tính thuế',
    'Cán bộ thuế duyệt hồ sơ giảm trừ. Cần kiểm tra danh sách người phụ thuộc khi tính thuế',
  ],
  [
    '7828',
    'công bố quyết định khen thưởng',
    'điểm thưởng được cộng vào ví phúc lợi',
    'Nhân sự công bố quyết định khen thưởng và muốn kiểm tra điểm thưởng trên ví phúc lợi',
  ],
  [
    '7a58',
    'xác nhận đổi ca trực',
    'giờ vào ca được cập nhật theo lịch mới',
    'Tổ trưởng xác nhận đổi ca trực. Nhân viên đối chiếu giờ vào ca với lịch mới',
  ],
  [
    'f2eb',
    'đổi đơn vị đo chỉ tiêu',
    'mục tiêu cũ được giữ nguyên',
    'Tôi đổi đơn vị đo chỉ tiêu của đội bán hàng rồi kiểm tra lại giá trị mục tiêu cũ',
  ],
  [
    '6c8f',
    'chuyển chỉ tiêu sang nhóm khác',
    'trọng số nhóm được tính lại',
    'Trưởng nhóm chuyển chỉ tiêu sang nhóm khác và muốn kiểm tra trọng số nhóm',
  ],
  [
    '719b',
    'ngừng dùng danh mục chỉ tiêu',
    'danh mục bị ẩn khỏi biểu mẫu giao mới',
    'Tôi ngừng dùng danh mục chỉ tiêu theo quý rồi kiểm tra danh mục trên biểu mẫu giao mới',
  ],
  [
    'bf2e',
    'gửi phiếu giao chỉ tiêu',
    'thông báo được gửi cho người nhận chỉ tiêu',
    'Tôi gửi phiếu giao chỉ tiêu tháng tới, kiểm tra thông báo ở tài khoản người nhận chỉ tiêu',
  ],
  [
    '5ccf',
    'làm mới số liệu thực hiện',
    'tỷ lệ đạt được tính lại theo số liệu mới',
    'Trưởng phòng làm mới số liệu thực hiện và kiểm tra tỷ lệ đạt theo số liệu mới',
  ],
  [
    'f6ad',
    'đổi chu kỳ đánh giá',
    'ngày khóa điểm được cập nhật theo chu kỳ mới',
    'Tôi đổi chu kỳ đánh giá và vào xem ngày khóa điểm tiếp theo',
  ],
  [
    '2d1b',
    'tắt nhắc hạn giao KPI',
    'lịch nhắc cá nhân được giữ lại',
    'Quản trị viên tắt nhắc hạn giao KPI toàn phòng. Cần kiểm tra lịch nhắc cá nhân',
  ],
  [
    '781b',
    'hoàn tất điểm ghé thăm',
    'thời gian rời điểm được ghi nhận trên lịch đi tuyến',
    'Nhân viên hoàn tất điểm ghé thăm rồi đối chiếu thời gian rời điểm trên lịch đi tuyến',
  ],
  [
    '2198',
    'thu hồi nhóm quyền bán hàng',
    'quyền cấp riêng được giữ nguyên',
    'Tôi thu hồi nhóm quyền bán hàng của nhân viên và muốn đối chiếu quyền cấp riêng',
  ],
  [
    '00a1',
    'lưu trữ dự án nội bộ',
    'bảng tiến độ được chuyển sang chế độ chỉ đọc',
    'Tôi lưu trữ dự án nội bộ đã bàn giao rồi mở bảng tiến độ để thử cập nhật',
  ],
  [
    '1876',
    'bàn giao công việc trực ca',
    'người nhận được gán cho nhiệm vụ kế tiếp',
    'Ca sáng bàn giao công việc trực ca và kiểm tra ai phụ trách nhiệm vụ kế tiếp',
  ],
];
const upper = (s) => s[0].toUpperCase() + s.slice(1);
export function controlled() {
  const check = isolation();
  assert.deepEqual(new Set(definitions.map((d) => d[0])), new Set(modules.map((m) => m.id.slice(5, 9))));
  return definitions.flatMap(([key, trigger, effect, stem], i) => {
    const module = modules.find((m) => m.id.slice(5, 9) === key).nameVi;
    const answerVi = [
      'Sau khi ' + trigger + ', ' + effect + '.',
      upper(effect) + ' khi ' + trigger + '.',
      'Khi ' + trigger + ', ' + effect + '.',
      'Ngay khi ' + trigger + ', ' + effect + '.',
      'Thao tác ' + trigger + ' có kết quả như sau. ' + upper(effect) + '.',
    ][i % 5];
    const doc = {
      id: 'process-trial-' + key,
      moduleNameVi: module,
      questionType: 'Trạng thái',
      questionVi: upper(trigger) + ' thì điều gì xảy ra trong ' + module + '?',
      answerVi,
      tags: [trigger, module],
    };
    const item = {
      ...check(stem, doc),
      doc,
      input: new RegExp(norm(trigger)),
      result: new RegExp(norm(effect)),
    };
    return paired('trial-' + key, stem, module, item);
  });
}
// Use a private copy of the actual KB and the compiled server for this process.
// Never add invented rules to the real knowledge directory.
export function stage(rows) {
  const root = process.cwd(),
    dir = mkdtempSync(join(tmpdir(), 'process-eval-'));
  const clean = () => {
    process.chdir(root);
    rmSync(dir, { recursive: true, force: true });
  };
  try {
    for (const key of ['knowledge', 'dist', 'package.json'])
      cpSync(join(root, key), join(dir, key), { recursive: true });
    symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'), 'dir');
    const base = join(dir, 'knowledge/vi');
    const file = join(base, 'qa/qa-bank.json'),
      meta = join(base, 'manifest.json');
    const bank = JSON.parse(readFileSync(file)),
      manifest = JSON.parse(readFileSync(meta));
    const extra = rows.filter((r) => r.role === 'QA').map((r) => r.doc);
    assert.equal(extra.length, 52);
    assert(extra.every((doc) => !bank.some((d) => d.id === doc.id || d.questionVi === doc.questionVi)));
    bank.push(...extra);
    manifest.stats.qaCount = bank.length;
    writeFileSync(file, JSON.stringify(bank));
    writeFileSync(meta, JSON.stringify(manifest));
    process.chdir(dir);
    return clean;
  } catch (err) {
    clean();
    throw err;
  }
}
