import { canon } from './fact-catalog.js';
import type { Example } from './fact-profile.js';

// Paired observations are derived from closed alternatives in the source, never
// by negating an arbitrary sentence. Each pair must identify what is observed.
export function pairedObservations(entity: string, s: string) {
  const examples: Example[] = [];
  const steps: string[] = [];
  const given = 'Dùng dữ liệu thử trong phạm vi ' + entity + '. Giữ nguyên quyền và các điều kiện khác.';
  function add(
    type: string,
    title: string,
    input: string,
    action: string,
    expected: string,
    fail: string,
    context = given,
  ) {
    examples.push({ type, title, given: context, input, action, expected, fail });
    steps.push(action);
  }
  const q = canon(s);
  if (
    /\b(?:co the|chua xac minh|chua ro|chua the|tuy thuoc|tru khi|ngoai tru|du kien|nen|vi du|gia su|thuong thi|khong phai la)\b/.test(
      q,
    )
  )
    return { examples, steps };
  const forbidden = s.match(
    /^([\p{L} ]{2,55}) ((?:đã|đang|chưa|bị) [\p{L} ]{2,65}) không (?:cho phép|cho|được) (xóa|hủy|chỉnh sửa|sửa|duyệt|cập nhật|khôi phục)( trực tiếp)?\.$/u,
  );
  if (forbidden && !/\b(?:va|hoac|khi|neu|chi|nhung|khong con|tru|tuy)\b/.test(q)) {
    const [, subject, state, verb, mode] = forbidden;
    const operation = verb + (mode ?? '');
    add(
      'negative',
      'Từ chối ' + operation,
      subject + ' ' + state + '.',
      'Thử ' + operation + ' trên ' + subject + ' mẫu và đối chiếu trạng thái sau thao tác.',
      'Không cho ' + operation + ' khi ' + subject + ' ' + state + '.',
      'Thao tác ' + operation + ' vẫn có hiệu lực trên ' + subject + ' ' + state + '.',
    );
  }
  const flags = s.match(
    /^(?:([^,]{3,85}), )?([\p{L} /]{2,45}) và ([\p{L} /]{2,45}) là hai (?:lựa chọn|tùy chọn|công tắc|thiết lập) độc lập\.$/u,
  );
  if (flags && !/\b(?:neu|khi|khong|hoac)\b/.test(q)) {
    for (const [x, y] of [
      [flags[2], flags[3]],
      [flags[3], flags[2]],
    ]) {
      add(
        'edge',
        'Tách lựa chọn ' + x,
        'Ban đầu bỏ chọn cả “' + x + '” và “' + y + '”.',
        'Chọn riêng “' + x + '” rồi kiểm tra trạng thái “' + y + '”.',
        '“' + y + '” không tự bật khi chọn “' + x + '”. Hai lựa chọn độc lập.',
        '“' + y + '” tự đổi theo “' + x + '” dù người dùng không thao tác.',
        given + ' ' + (flags[1] ?? entity) + '.',
      );
    }
  }
  const branches = s.match(
    /^(?:([^:]{3,150})[:,] )?nếu (?:dùng |chọn )?([^,:;]{2,55}?) thì ((?:lấy|hiện|hiển thị|ghi nhận|dùng|giữ|tạo) [^,:;]{3,95}), nếu (?:dùng |chọn )?([^,:;]{2,55}?) thì ((?:lấy|hiện|hiển thị|ghi nhận|dùng|giữ|tạo) [^,:;]{3,95})\.$/iu,
  );
  if (
    branches &&
    branches[2] !== branches[4] &&
    branches[3] !== branches[5] &&
    !/\b(?:khong|chua|nhung|hoac)\b/.test(q)
  ) {
    for (const i of [2, 4]) {
      const v = branches[i]!,
        result = branches[i + 1]!;
      add(
        'positive',
        'Nhánh ' + v,
        'Điều kiện thử — ' + v,
        'Chọn “' + v + '” và kiểm tra dữ liệu của nhánh này.',
        'Với ' + v + ', hệ thống ' + result + '.',
        'Kết quả của ' + v + ' không khớp với yêu cầu “' + result + '”.',
        given + ' ' + (branches[1] ?? entity) + '.',
      );
    }
  }
  const gate = s.match(
    /^([^,;]{2,90}) chỉ (hiện|hiển thị|được mở|được chọn|được phép sửa) khi ([^,;.]{3,80}) (được bật|đã bật|đang bật|đã duyệt|được duyệt|còn hiệu lực)\.$/u,
  );
  if (gate && !/\b(?:va|hoac|khong|neu|tru|trong khi|chua)\b/.test(q)) {
    const [, object, verb, property, state] = gate;
    const inverse = state!.includes('bật') ? 'tắt' : state!.includes('duyệt') ? 'chưa duyệt' : 'hết hiệu lực';
    const criterion = property + ' ' + state;
    add(
      'negative',
      'Thiếu điều kiện của ' + object,
      property + ' ' + inverse + '.',
      'Kiểm tra ' + object + ' với ' + property + ' ' + inverse + '.',
      object + ' không ' + verb + ' vì chưa thỏa điều kiện “' + criterion + '”.',
      object + ' vẫn ' + verb + ' khi ' + property + ' ' + inverse + '.',
    );
    add(
      'positive',
      'Đủ riêng điều kiện ' + criterion,
      criterion + '.',
      'Xác nhận ' + criterion + ' rồi kiểm tra riêng điều kiện này của ' + object + '.',
      'Đạt riêng điều kiện “' + criterion + '”. Chưa kết luận các điều kiện khác đã thỏa.',
      'Điều kiện “' + criterion + '” vẫn bị xem là chưa đạt.',
    );
  }
  const denial = s.match(
    /^Không áp dụng ([^,;]{3,75}) cho ((?:chứng từ|phiếu|đơn|hồ sơ|bản ghi|tài khoản|yêu cầu)(?: nguồn)?) ([^,;]{3,45}) hoặc ([^,;]{3,45})\.$/u,
  );
  if (denial && !/\b(?:neu|khi|va|thuoc|tru khi)\b/.test(q)) {
    for (const condition of denial.slice(3)) {
      const data = denial[2] + ' ' + condition;
      add(
        'negative',
        'Loại trừ ' + condition,
        'Dữ liệu mẫu — ' + data + '.',
        'Thử ' + denial[1] + ' trên ' + data + ' và kiểm tra phản hồi.',
        'Không áp dụng ' + denial[1] + ' cho ' + data + '.',
        'Hệ thống cho qua ' + denial[1] + ' trong trường hợp ' + data + '.',
      );
    }
  }
  const format = s.match(
    /^([^.;]{3,110}) yêu cầu (mã[^,;]{0,30}) gồm chữ cái không dấu, chữ số, gạch dưới hoặc gạch ngang\.$/u,
  );
  if (format && !/\b(?:khong yeu cau|neu|tru khi|khong bat buoc)\b/.test(q)) {
    for (const [value, ok] of [
      ['AB_01-X', true],
      ['AB 01-X', false],
    ] as const) {
      add(
        ok ? 'positive' : 'negative',
        'Tập ký tự của ' + format[2],
        format[2] + ' = “' + value + '”.',
        'Nhập “' + value + '” vào ' + format[2] + ' và kiểm tra định dạng.',
        ok
          ? 'Đạt riêng điều kiện ký tự, chỉ dùng chữ cái không dấu, chữ số, gạch dưới hoặc gạch ngang.'
          : 'Không đạt điều kiện ký tự vì mã có dấu cách.',
        'Bước kiểm tra ký tự ' + (ok ? 'từ chối ký tự hợp lệ.' : 'cho qua dấu cách.'),
        given + ' Phạm vi — ' + format[1] + '.',
      );
    }
  }
  const navigation = s.match(
    /^Dùng ([^,;]{2,50}) để ((?:xem|kiểm tra|tra cứu|tìm|mở)[^,;]{3,100}), dùng ([^,;]{2,50}) để ((?:xem|kiểm tra|tra cứu|tìm|mở)[^,;]{3,100})\.$/u,
  );
  if (navigation && navigation[1] !== navigation[3])
    for (const i of [1, 3]) {
      const tab = navigation[i]!,
        task = navigation[i + 1]!;
      add(
        'positive',
        'Phạm vi của ' + tab,
        'Tài khoản thử có quyền truy cập, có dữ liệu mẫu cho mục “' + tab + '”.',
        'Mở “' + tab + '” và thử ' + task + '.',
        'Có thể ' + task + ' trong “' + tab + '”.',
        'Không thể ' + task + ' tại “' + tab + '” dù đủ quyền và có dữ liệu.',
      );
    }
  return { examples, steps };
}
