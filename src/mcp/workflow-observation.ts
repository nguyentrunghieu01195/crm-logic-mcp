// Extract a trigger and an independently observable consequence. The title
// may describe an operation but only the answer can supply the consequence.
import { processFact } from './procedure-facts.js';
import type { Example } from './fact-profile.js';
import { canon } from './fact-catalog.js';
const doubtful =
  /\b(?:co the|chua ro|chua xac minh|chua co can cu|chua du|khong du can cu|khong mac dinh|du kien|thuong thi|tuy thuoc|ngoai tru|tru khi|gia su|vi du|chua the|khong chac|hoac|ngoai le)\b/;
const actionVerb =
  '(?:Kéo|Chuyển|Di chuyển|Đổi|Sửa|Cập nhật|Tạo|Thêm|Nhập|Đóng|Mở|Xóa|Hủy|Duyệt|Gửi|In|Bấm|Chọn|Lưu|Khôi phục|Gắn|Gỡ|Tách|Gộp|Tải|Lọc|Đặt|Thay đổi)';
const titleAction = new RegExp(
  '^(' + actionVerb + ' [^?.,;:]{3,115}?) (?:thì|có|sẽ|làm|vì sao|khiến|được không) ',
  'iu',
);
const consequence =
  /^(?:(?:hệ thống|phần mềm|màn hình|trang|khung|danh sách|giao diện|biểu mẫu|bộ lọc|báo cáo|luồng|ứng dụng|CRM|Getfly)(?: [\p{L}\d]+){0,6} )(?:không (?:tự |tự động )?)?(?:hiển thị|ghi nhận|cập nhật|tính lại|tạo|gửi|ưu tiên báo|báo|chặn|dừng|trả về|xóa|giữ|mở|chuyển|chọn|lưu|đổi|thêm|bỏ qua|từ chối|tải) .+/iu;
export function unresolvedCondition(value: string) {
  return /^(?:(?:khong|chua|da) co|nhu tren|truong hop nay|nhu vay|con lai)$/.test(canon(value));
}
function observable(text: string) {
  const s = canon(text);
  return (
    consequence.test(text) &&
    !doubtful.test(s) &&
    !/[?…]|\.\.\./u.test(text) &&
    !/\b(?:neu|khi|nhung|nen|phai|can|hay|thu lai|duoc phep|de nghi|kiem tra lai|phu thuoc|khong phai)\b/.test(
      s,
    )
  );
}
// Reject unsupported states before matching an operation. Absence of evidence
// for an additional restriction is never a positive observation.
export function workflowObservation(
  title: string,
  statement: string,
  query = '',
  alternates: Example[] = [],
): Example | undefined {
  const q = canon(query);
  const source = canon(title + ' ' + statement);
  for (const required of q.match(
    /\b(?:(?:da|chua|cho|bi) (?:duyet|khoa|xoa|huy|chot|thanh toan|tu choi|het han)|mobile|webhook|api|android|ios|v\d+|hang loat|ngoai pham vi)\b/g,
  ) ?? []) {
    if (!(' ' + source + ' ').includes(' ' + required + ' ')) return;
  }
  if (
    /\b(?:chua xac minh|chua ro|chua du can cu|khong du can cu|ngoai tru|tuy thuoc|tru khi|ngoai le)\b/.test(
      canon(statement),
    )
  )
    return;
  if (!title || !statement || /[|…]|\.\.\./u.test(statement)) return;
  const parts = statement
    .split(/(?<=[.!?])\s+|\n/u)
    .map((x) => x.trim())
    .filter((x) => x.length > 7);
  const action = title.match(titleAction)?.[1];
  const base = 'Dùng bản ghi thử A01 trong phạm vi được cấp quyền. Ghi nhận trạng thái trước khi thao tác.';
  function sample(input: string, step: string, expected: string, fail: string, given = base): Example {
    return {
      type: /\b(?:khong|chan|tu choi|bao loi)\b/.test(canon(expected)) ? 'negative' : 'positive',
      title: 'Kiểm tra ' + step.replace(/\.$/, ''),
      given,
      input,
      action: step,
      expected,
      fail,
    };
  }
  for (const [index, sentence] of parts.entries()) {
    if (sentence.length > 410 || !sentence.endsWith('.') || doubtful.test(canon(sentence))) continue;
    const s = sentence.slice(0, -1);
    // Check the permission gate in isolation. A missing permission does
    // not determine what happens to the rest of a batch.
    const gate = s.match(
      /^Khi ([^,;]{3,65}), (?:hệ thống|phần mềm) (?:vẫn )?kiểm tra (người [\p{L} ]{2,30}) có quyền ([\p{L} ]{3,75})$/u,
    );
    if (gate && !/\b(?:neu|nhung|tru|va|khong|chi khi|thi|phai|can)\b/.test(canon(s))) {
      const [, op, actor, permission] = gate;
      return sample(
        'Tài khoản thử A là ' + actor + ', thiếu quyền ' + permission + '.',
        'Thực hiện bước ' + op + ' bằng A và kiểm tra điều kiện quyền.',
        sentence + ' Tài khoản A không đạt riêng điều kiện quyền này.',
        'Bước kiểm tra coi tài khoản A là có quyền ' + permission + '.',
        'Các điều kiện khác của thao tác đã thỏa. Chỉ xét bước kiểm tra quyền.',
      );
    }
    const prefill = s.match(
      /^((?:Biểu mẫu|Màn hình|Phiếu|Trang|Cửa sổ)(?: [\p{L}\d]+){0,6}?) (?:lấy|tự điền|sao chép) (.{3,130}?) (?:từ|đang có trong) ([^,;]{3,80})(?:, bên cạnh [^,;]{2,55})?$/u,
    );
    if (
      prefill &&
      !/\b(?:neu|khi|chi|nhung|phai|can|khong|chua|sau do|tru|tuy|duoc phep|se|sau khi)\b/.test(
        canon(s).replace(/\bdia chi\b/g, 'diachi'),
      )
    ) {
      const [, screen, fields, origin] = prefill;
      return sample(
        'Chuẩn bị hai bản ghi A01 và B02 trong ' + origin + ' có giá trị khác nhau cho ' + fields + '.',
        'Mở ' + screen + ' từ A01. Đối chiếu các giá trị ban đầu với A01 trước khi sửa.',
        sentence,
        'Thiếu dữ liệu đã có trên A01 hoặc lấy nhầm giá trị từ B02.',
      );
    }
    const members = s.match(
      /^(?:Bước kiểm tra|Hệ thống|Bộ kiểm tra) (?:cho )?đối chiếu nhiều giá trị trong một (ô|trường|cột) và báo (?:phần tử|thành phần|giá trị) không tồn tại$/u,
    );
    if (members)
      return sample(
        'Trong cùng một ' + members[1] + ', dùng giá trị A hợp lệ và giá trị B không tồn tại trong danh mục.',
        'Chạy bước đối chiếu và xác định giá trị nào bị báo lỗi.',
        sentence + ' Giá trị bị báo là B.',
        'Không báo B hoặc báo A là giá trị không tồn tại.',
      );
    // A necessary condition proves the invariant before approval, not the
    // actual change afterwards. Keep the enabling setting in the sample.
    const pending = s.match(
      /^Khi bật ([^,;]{3,80}), ([^;]{4,155}); ([\p{L} ]{3,65}) chỉ (?:thay đổi|cập nhật) khi ([\p{L} ]{2,50}) hoàn tất (?:phê )?duyệt$/u,
    );
    if (
      pending &&
      !/\b(?:neu|tru|khong|nhung|chi khi|tuy|sau khi)\b/.test(canon(s)) &&
      !/\b(?:tat|hoan tat duyet|da duyet|da phe duyet)\b/.test(q)
    ) {
      const [, setting, rule, subject, record] = pending;
      return sample(
        'Bật ' + setting + '. Dùng ' + record + ' A01 đang chờ duyệt ở bước cuối.',
        'Ghi nhận ' + subject + ' trước khi gửi duyệt rồi so sánh lúc A01 còn chờ duyệt.',
        sentence + ' Khi A01 còn chờ duyệt, ' + subject + ' chưa thay đổi do A01.',
        'Ghi nhận thay đổi của ' + subject + ' do A01 trước khi duyệt xong.',
        'Điều kiện kiểm tra — ' + rule + '. Không có giao dịch khác trong lúc đối chiếu.',
      );
    }
    const change = s.match(
      /^((?:Đổi|Thay đổi|Chuyển|Sửa|Cập nhật) [^,;]{3,80}) không đồng nghĩa (?:với )?((?:đổi|chuyển|xóa|cập nhật|thay đổi|bật|tắt) [^,;]{3,90})$/u,
    );
    if (change && !/\b(?:neu|khi|thi|tuy|nhung)\b/.test(canon(s))) {
      const [, first, second] = change;
      const field = second!.replace(/^(?:đổi|chuyển|xóa|cập nhật|thay đổi|bật|tắt) /, '');
      const timed = /\b(?:gio|thoi diem|lich)\b/.test(canon(first!));
      return sample(
        first +
          ' từ ' +
          (timed ? '09:00 sang 14:00 cùng ngày' : 'giá trị thử A sang B') +
          ', ghi lại ' +
          field +
          ' ban đầu.',
        first + ' và kiểm tra xem có bị buộc phải ' + second + ' hay không.',
        sentence,
        'Hệ thống bắt buộc ' + second + ' chỉ vì thực hiện thao tác trên.',
      );
    }
    // These predicates describe a verifiable screen result. Do not take a
    // question, recommendation, permission or prerequisite as the result.
    const literal = s.split(';')[0]!;
    if (
      !/\b(?:neu|khi|nen|phai|can|nhung|co the|tuy|khong phai|tru|de nghi|sau khi|chi khi)\b/.test(
        canon(literal),
      )
    ) {
      const shown = literal.match(
        /^((?:Tab|Khung|Màn hình|Trang|Bảng|Danh sách|Biểu đồ|Biểu mẫu|Thông tin|Cột|Báo cáo|Chi tiết|Cửa sổ|Ô) [^,:;]{2,75}?) (hiển thị|giữ lại|giữ|lấy|tự điền|trả về|liệt kê) (.{4,155})$/u,
      );
      if (shown && !/\b(?:khong|chua|hay|co duoc|dung de|ma khong|tuong ung voi)\b/.test(canon(shown[1]!))) {
        const [, screen, , fields] = shown;
        return sample(
          'Bản ghi thử A01 và bản đối chiếu B02 có giá trị khác nhau cho ' + fields + '.',
          'Mở ' + screen + ' cho A01. So sánh với dữ liệu gốc của A01 và đối chiếu với B02.',
          literal + '.',
          'Thiếu giá trị đã có trên A01 hoặc hiển thị nhầm dữ liệu của B02.',
        );
      }
      const assignment = literal.match(
        /^([^,;]{3,85}?(?: để trống| bị thiếu| chưa nhập| không có [^,;]{2,38})) được (?:cộng|xếp|gộp|ghi nhận|đưa) vào (?:nhóm|mục|cột|dòng) ([^,;]{2,95})$/u,
      );
      if (assignment)
        return sample(
          'Tạo một dòng thử A01 — ' + assignment[1] + '.',
          'Mở kết quả cho phạm vi chứa A01 và đối chiếu nhóm nhận dòng này.',
          literal + '.',
          'Dòng A01 bị bỏ sót hoặc được phân vào nhóm khác với “' + assignment[2] + '”.',
        );
      const operation = literal.match(
        /^((?:Đặt lại|Khôi phục|Đóng|Mở|Lưu|Gỡ|Chuyển|Chọn|Bỏ chọn|Làm mới)(?: [^,;]{1,45}?)?) (xóa|bỏ|đặt lại|giữ|giữ nguyên|làm mới|tạo lại|khôi phục) (.{3,140})$/u,
      );
      if (operation) {
        const op = operation[1]!;
        return sample(
          'Bản ghi A01 có dữ liệu thử khác mặc định. Ghi nhận giá trị trước thao tác ' + op + '.',
          'Thực hiện “' + op + '” một lần và so sánh với trạng thái ban đầu.',
          literal + '.',
          'Sau thao tác, thay đổi thực tế không khớp với “' + literal + '”.',
        );
      }
    }
    const union = literal.match(
      /^Khi chọn hai ([^,;]{2,45}), kết quả là ([^,;]{2,45}) thuộc ít nhất một trong hai (.+)$/u,
    );
    if (union && canon(union[1]!) === canon(union[3]!)) {
      const subject = union[2],
        filter = union[1];
      return sample(
        subject +
          ' A chỉ thuộc ' +
          filter +
          ' thứ nhất, B chỉ thuộc ' +
          filter +
          ' thứ hai, C không thuộc cả hai.',
        'Chọn đồng thời hai ' + filter + ' và kiểm tra kết quả lọc.',
        literal + '. Kết quả có A và B, không có C.',
        'Kết quả bỏ sót A hoặc B, hoặc bao gồm C.',
      );
    }
    // A condition may depend on an enumeration in the same sentence.
    const scoped = s.match(/^(?:([^;]{8,180}); )?(?:khi|nếu|với|sau khi) ([^;,]{5,150}), (.+)$/iu);
    if (scoped) {
      const [, setup, condition, tail] = scoped;
      const [effect, fallback, ...more] = tail!.split(/;\s*/);
      if (!observable(effect!) || more.length || /\b(?:hoac|tru|nhung|neu|chua ro)\b/.test(canon(condition!)))
        continue;
      if (unresolvedCondition(condition!)) continue;
      const reference = /\b(?:ca (?:hai|ba|bon)|tat ca|chung|nhung muc nay|cac muc tren)\b/.test(
        canon(condition!),
      );
      if (reference && !setup) continue;
      const priority = effect!.match(/ưu tiên (?:báo|gửi cho|chọn) (.+)$/iu)?.[1];
      if (fallback && (!priority || !/^không có .{2,80} thì (?:xét|chọn|báo) .{3,85}$/iu.test(fallback)))
        continue;
      const previous = parts[index - 1] ?? '';
      const navigation =
        /^(?:Vào|Mở|Chọn|Nhập|Bấm|Truy cập) [^?;]{3,135}\.$/u.test(previous) && !doubtful.test(canon(previous))
          ? previous
          : undefined;
      // An earlier conditional branch is not a precondition for this one.
      const pre = setup && !/\b(?:neu|khi|thi)\b/.test(canon(setup)) ? setup + '. ' : '';
      if (reference && !pre) continue;
      const input =
        pre +
        'Bản ghi A01 — ' +
        condition +
        (priority
          ? '. Gán tài khoản thử A làm ' + priority + (fallback ? ' và tài khoản B cho vai trò dự phòng' : '')
          : '') +
        '.';
      const step =
        navigation ??
        (priority
          ? 'Kích hoạt điều kiện đã nêu và đối chiếu người nhận đầu tiên trong lịch sử thông báo.'
          : action
            ? action + ' rồi kiểm tra phản hồi và trạng thái bản ghi.'
            : 'Tái hiện điều kiện “' + condition + '” và đối chiếu phản hồi trên bản ghi A01.');
      if (fallback && priority) {
        const [absence, next] = fallback.split(' thì ');
        const recipient = next!.replace(/^(?:xét|báo|chọn) /u, '');
        if (canon(absence!).replace(/^khong co /, '') !== canon(priority).replace(/\bdang /g, '')) continue;
        const secondary = sample(
          'Bản ghi thử B02 — ' + condition + ', ' + absence + '. Gán tài khoản B làm ' + recipient + '.',
          'Kích hoạt điều kiện và kiểm tra bước xác định người nhận dự phòng.',
          'Hệ thống ' + next + '.',
          'Hệ thống bỏ qua bước “' + next + '” dù ' + absence + ' và có ' + recipient + '.',
        );
        if (q.includes(canon(absence!))) return secondary;
        alternates.push(secondary);
      }
      return sample(
        input,
        step,
        effect + '.',
        priority
          ? 'Bỏ qua ' + priority + ' dù người này đang được chỉ định.'
          : 'Kết quả trên bản ghi A01 thiếu hoặc trái với nội dung “' + effect + '”.',
      );
    }
    if (!action || doubtful.test(canon(action)) || /\b(?:neu|khi|hay|khong|nhung)\b/.test(canon(action)))
      continue;
    // Read a state invariant together with the action in the source title.
    const stable = s.match(
      /(?:^|; )((?:trạng thái|dữ liệu|giá trị|số dư|số lượng|đơn giá|thông tin) [^,;]{1,84}) không (?:tự |tự động )?(chuyển sang|đổi thành|thay đổi|cập nhật)( [^,;]{1,85})?$/iu,
    );
    if (stable && !/\b(?:neu|khi|nhung|tru khi)\b/.test(canon(s))) {
      const previous = parts[index - 1] ?? '';
      const op = canon(action).replace(/^bam /, '').split(' ').slice(0, 2).join(' ');
      const prior =
        canon(previous).startsWith(op + ' ') && !doubtful.test(canon(previous)) ? previous + ' ' : '';
      return sample(
        'A01 — ' + stable[1] + '. Thao tác thử — ' + action + '.',
        action + ' rồi so sánh với trạng thái đã ghi nhận.',
        prior + sentence,
        stable[1] + ' tự ' + stable[2] + (stable[3] ?? '') + ' ngay sau thao tác.',
      );
    }
    if (
      index === 0 &&
      observable(s) &&
      /^(?:Hệ thống|Giao diện|Màn hình|Báo cáo|Getfly|CRM) /u.test(s) &&
      !s.includes(';')
    ) {
      const move = /^(?:Kéo|Chuyển|Di chuyển|Đổi) .+ (?:sang|qua|vào|đến) /iu.test(action);
      return sample(
        'Bản ghi thử A01 — ' + action + (move ? ', dùng nguồn A và đích B khác nhau.' : '.'),
        action + ' rồi đối chiếu dữ liệu trước và sau' + (move ? ' ở cả nguồn A và đích B.' : '.'),
        sentence,
        'Sau thao tác, dữ liệu quan sát được không khớp với “' + s + '”.',
      );
    }
  }
  return processFact(title, statement, query);
}
