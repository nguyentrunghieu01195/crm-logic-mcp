// Derive a falsifiable observation from a single published answer. The request
// can select a branch or supply numeric inputs, never the expected result.
import { selectBranch } from './process-branches.js';
import type { Example } from './fact-profile.js';
import { canon } from './fact-catalog.js';
import { externalPurpose } from './business-focus.js';
const uncertain =
  /\b(?:chua xac minh|co the|co kha nang|tuy thuoc|thuong thi|du kien|gia su|ngoai le|ngoai tru|tru khi|chua ro|khong ro|chua du|chua the|khong chac|khong du can cu|khong mac dinh|co le|chua co can cu)\b/;
const digits = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'];
function integer(s: string) {
  const v = digits.indexOf(s.toLowerCase());
  return v >= 0 ? v : /^\d{1,7}$/.test(s) ? Number(s) : undefined;
}
function sample(
  title: string,
  input: string,
  action: string,
  expected: string,
  fail: string,
  given?: string,
  type = 'positive',
): Example {
  return {
    type,
    title,
    given: given ?? 'Dùng tài khoản thử có quyền phù hợp. Tạo bản ghi A01 và ghi lại dữ liệu ban đầu.',
    input,
    action,
    expected,
    fail,
  };
}
function contains(query: string, phrase: string) {
  return (' ' + canon(query) + ' ').includes(' ' + canon(phrase) + ' ');
}
// Only recompute a documented opening + increases - decreases equation.
// Values in the question must agree in units and order with the worked example.
function runningTotal(statement: string, query: string) {
  const rule = statement.match(
    /(?:^|\. )([^.;]{3,65} bằng [^.;]{2,46} cộng [^.;]{1,48} trừ [^.;]{1,48}\.) Ví dụ, ([^.;]{3,145}) thì ([^.;,]{2,55}) là (\d+) (triệu|nghìn|đồng|đơn vị)/u,
  );
  if (!rule || uncertain.test(canon(rule[1]!))) return;
  const unit = rule[5]!;
  const nums = (s: string) => [
    ...s.matchAll(
      /(?<![\p{L}\d.,-])(\d+|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười) (triệu|nghìn|đồng|đơn vị)(?!\p{L})/giu,
    ),
  ];
  const source = nums(rule[2]!),
    asked = nums(query);
  if (source.length !== 3 || asked.length !== 3 || [...source, ...asked].some((m) => m[2] !== unit)) return;
  if (!/\b(?:dau ky|mang sang|truoc ky|dau thang|so du dau)\b/.test(canon(query.slice(0, asked[0]!.index))))
    return;
  if (
    asked.some((m) => /(?:^| )(?:mười|mươi|trăm|nghìn|lẻ|linh|âm|trừ|\d+)\s*$/iu.test(query.slice(0, m.index)))
  )
    return;
  const operands = rule[1]!.match(/ cộng (\p{L}+) .*?trừ (\p{L}+)/u);
  if (
    !operands ||
    !query
      .slice(0, asked[1]!.index)
      .trim()
      .endsWith(' ' + operands[1]) ||
    !query
      .slice(0, asked[2]!.index)
      .trim()
      .endsWith(' ' + operands[2])
  )
    return;
  const calc = (a: RegExpMatchArray[]) => Number(a[0]![1]) + Number(a[1]![1]) - Number(a[2]![1]);
  if (calc(source) !== Number(rule[4])) return;
  const n = asked.map((m) => integer(m[1]!));
  if (n.some((x) => x === undefined) || /\b(?:am|giam|ty|hoan tien|dieu chinh)\b/.test(canon(query))) return;
  const [start, plus, minus] = n as number[],
    result = start! + plus! - minus!;
  return sample(
    'Đối chiếu giá trị lũy kế',
    'Số mang sang ' +
      start +
      ' ' +
      unit +
      ', ' +
      operands[1] +
      ' ' +
      plus +
      ' ' +
      unit +
      ', ' +
      operands[2] +
      ' ' +
      minus +
      ' ' +
      unit +
      '.',
    'Ghi nhận hai biến động, chọn đúng kỳ rồi đọc ' + rule[3] + '.',
    rule[1] + ' ' + start + ' + ' + plus + ' − ' + minus + ' = ' + result + ' ' + unit + '.',
    'Giá trị cuối kỳ khác ' + result + ' ' + unit + ' sau khi đã đối chiếu đủ các biến động.',
    'Cố định số mang sang và chỉ tạo hai biến động trong kỳ thử.',
  );
}

export function processFact(title: string, statement: string, query: string): Example | undefined {
  if (
    !query ||
    !title ||
    !statement ||
    statement.length > 1150 ||
    externalPurpose(query) ||
    /[|…]|\.\.\./.test(statement)
  )
    return;
  const q = canon(query),
    text = canon(statement),
    scope = canon(title + ' ' + statement);
  if (
    /\b(?:chua xac minh|ngoai le|ngoai tru|tru khi|tuy thuoc|chua du can cu|chua ro|khong du can cu|chua the ket luan|du kien)\b/.test(
      text,
    )
  )
    return;
  if (
    /\b(?:ngoai tru|thay vi|ngoai pham vi|khong phai|du doan|bo qua quyen|so sanh hai|v\d+|phien ban|api|webhook|ios|android|mobile|tren web)\b/.test(
      q,
    )
  )
    return;
  for (const m of q.match(
    /\b(?:(?:da|chua|bi|cho|dang) (?:khoa|xoa|huy|duyet|chot|tu choi|het han|thanh toan)|hang loat|khong co quyen|thieu quyen|khong con hieu luc|da dong|ngoai ky|ngung hoat dong)\b/g,
  ) ?? [])
    if (!contains(scope, m)) return;
  const total = runningTotal(statement, query);
  if (total) return total;
  const sentences = statement.split(/(?<=[.!?])\s+|\n/u).map((s) => s.trim());
  const selected = selectBranch(sentences, query);
  if (selected) return selected.examples[0];
  for (const [i, sentence] of sentences.entries()) {
    if (!sentence.endsWith('.') || sentence.length > 365 || uncertain.test(canon(sentence.split(';')[0]!)))
      continue;
    const before = sentences[i - 1] ?? '';
    const s = sentence.slice(0, -1),
      head = s.split(';')[0]!;
    const previous = before && !uncertain.test(canon(before)) && before.endsWith('.') ? before : '';
    // A success signal is distinct from the user's click or an accepted request.
    const signal = s.match(
      /^((?:Bấm|Chọn|Nhấn|Gửi|Mở) [^;]{2,65}); (chỉ (?:xác nhận|ghi nhận|coi là|tính là) .{2,55} khi .{5,125})$/u,
    );
    if (signal && !uncertain.test(canon(signal[2]!)) && contains(q, signal[1]!.replace(/^\S+ /, ''))) {
      return sample(
        'Xác minh trạng thái sau thao tác',
        'Tài khoản thử A01, nhập dữ liệu bắt buộc bằng giá trị thử và thực hiện ' + signal[1] + '.',
        signal[1] + ' và kiểm tra lại trạng thái hiển thị sau khi tải lại.',
        signal[2] + '.',
        'Ghi nhận thành công chỉ dựa trên thao tác mà chưa thỏa điều kiện hiển thị.',
        previous || undefined,
      );
    }
    const limit = head.match(
      /^(?:Màn hình|Biểu mẫu|Hệ thống|Phiếu|Bộ kiểm tra) (?:kiểm tra có|yêu cầu|cần có|đòi hỏi) ít nhất (\S+) ([^,;]{2,70}?)(?: trước khi [^,;]+)?(?:, đồng thời (.+))?$/u,
    );
    if (limit && !/\b(?:neu|hoac|khong|tuy|chi khi)\b/.test(canon(head))) {
      const min = integer(limit[1]!),
        field = limit[2]!;
      if (!min || min > 9999 || !contains(q, field)) continue;
      const word = q
        .split(' ' + canon(field))[0]!
        .split(' ')
        .at(-1)!;
      const value = digits.map(canon).includes(word) ? digits.map(canon).indexOf(word) : integer(word);
      if (value === undefined || value >= min) continue;
      return sample(
        'Thiếu số lượng tối thiểu',
        'Bản thử A01 có ' + value + ' ' + field + '.',
        'Nhập số lượng trên và thực hiện bước kiểm tra dữ liệu trước khi gửi.',
        head + '. Không đạt riêng điều kiện số lượng tối thiểu.',
        'Bước kiểm tra chấp nhận số lượng thấp hơn ' + min + ' ' + field + '.',
        limit[3] ? 'Bảo đảm ' + limit[3] + '.' : 'Giữ các trường khác hợp lệ khi thử ngưỡng dưới.',
        'negative',
      );
    }
    // File layout: validate the artifact, never assume a later import succeeded.
    const layout = head.match(
      /^((?:Mẫu|Tệp|File|Bảng|Danh sách)(?: [\p{L}\d]+){0,6}?) (?:tạo sẵn|có sẵn|gồm|chứa|có) (?:\S+ )?cột (.{3,140})$/u,
    );
    if (
      layout &&
      !/\b(?:neu|khi|hoac|khong|nen|phai|can|thieu)\b/.test(canon(head)) &&
      /\b(?:mau|tep|file|cot|bang)\b/.test(q)
    ) {
      const nav = sentences
        .slice(0, i)
        .filter((t) => /^(Vào|Bấm|Mở|Chọn|Nhấn) /u.test(t) && !uncertain.test(canon(t)))
        .join(' ');
      return sample(
        'Đối chiếu các cột của ' + layout[1],
        nav || 'Dùng bản xuất thử A01 theo mục “' + title + '”.',
        'Mở bản kết quả chưa chỉnh sửa và đối chiếu lần lượt tên các cột.',
        head + '.',
        'Thiếu hoặc đặt sai tên cột trong danh sách “' + layout[2] + '”.',
      );
    }
    const refresh = head.match(
      /^((?:Thay đổi|Đổi|Chuyển|Chọn) [^,;]{2,48}?) (?:cũng |sẽ )?(?:tải lại|lọc lại|làm mới|cập nhật) (.{2,65}) theo (.{3,65}?)(?: hiện tại| đang chọn)(?:, nên .+)?$/u,
    );
    if (refresh && contains(q, refresh[3]!) && !/\b(?:neu|khong|chi khi)\b/.test(canon(refresh[1]!))) {
      const step = previous.split('; ').at(-1);
      return sample(
        'Giữ tiêu chí khi thay đổi bộ lọc',
        'Đặt ' + refresh[3] + ' cho lần lọc đầu. ' + refresh[1] + ' từ lựa chọn A sang B.',
        step && /^(?:chuyển|chọn|bấm) /.test(step) && contains(q, step.split(' ').slice(1, 3).join(' '))
          ? step
          : refresh[1] + ' rồi đối chiếu danh sách mới.',
        head.split(', nên ')[0] + '.',
        'Dữ liệu vẫn theo lựa chọn cũ hoặc bỏ qua ' + refresh[3] + '.',
      );
    }
    const state = head.match(
      /^([^,;]{2,75}) (?:chưa tới|chưa đến|không thuộc|không ở|chưa đủ điều kiện cho) (?:bước|trạng thái|giai đoạn) (.{2,65})$/u,
    );
    if (
      state &&
      /điều kiện (?:là|để)/u.test(previous) &&
      contains(q, state[1]!.split(' ').slice(1).join(' '))
    ) {
      return sample(
        'Kiểm tra điều kiện trạng thái',
        state[1] + ' trên bản ghi thử A01.',
        'Thử thao tác nêu trong “' + title + '” và đối chiếu trạng thái tại bước kiểm tra.',
        previous + ' ' + head + '.',
        'Chấp nhận trạng thái chưa tới bước được phép.',
        undefined,
        'negative',
      );
    }
    const fallback = head.match(
      /^((?:Chọn|Áp dụng|Sử dụng|Dùng|Giữ|Lấy|Bật|Tắt) [^;,]{3,85}) nếu ((?:không còn|chưa có|không có|thiếu|chưa thiết lập) [^;,]{2,95})$/u,
    );
    if (
      fallback &&
      !uncertain.test(canon(s)) &&
      !/\b(?:hoac|chi khi|nen|hay|phai|can)\b/.test(canon(head)) &&
      /\b(?:chua|khong con|khong co|thieu)\b/.test(q)
    ) {
      return sample(
        'Kiểm tra phương án mặc định',
        'Bản thử A01 — ' + fallback[2] + '.',
        'Khởi chạy bước xử lý và đối chiếu lựa chọn tự động trước các bước kiểm tra tiếp theo.',
        sentence,
        'Không áp dụng lựa chọn “' + fallback[1] + '” dù đã thỏa điều kiện.',
      );
    }
    const inclusion = head.match(/^(.{3,75}?) xét (.{3,170})$/u);
    if (
      inclusion &&
      /\b(?:trong ky|hom nay|con hieu luc|theo ngay|trong thang)\b/.test(canon(head)) &&
      !/\b(?:khong|chua|neu|tuy|de nghi|can xem)\b/.test(canon(head))
    ) {
      const filter = sentences[i + 1]
        ?.split(';')[0]
        ?.match(/^Nếu (không (?:thêm|chọn|đặt|dùng) .{2,65}), (.{3,110})$/u);
      if (filter && !uncertain.test(canon(filter[2]!)) && /\b(?:bo trong|de trong|khong|chua chon)\b/.test(q)) {
        return sample(
          'Phạm vi khi không lọc',
          'Tạo A01 và B02 thỏa điều kiện “' +
            inclusion[2] +
            '” với hai trạng thái khác nhau, ' +
            filter[1] +
            '.',
          'Chạy báo cáo đúng kỳ rồi đối chiếu các bản ghi được xét.',
          head + '. Nếu ' + filter[1] + ', ' + filter[2] + '.',
          'Áp thêm giới hạn mặc dù bộ lọc đang trống.',
        );
      }
      if (!/\b(?:xet|thuoc dien|du dieu kien|duoc tinh|pham vi|nhac theo)\b/.test(q)) continue;
      return sample(
        'Kiểm tra điều kiện được xét',
        'Bản ghi A01 — ' + inclusion[2] + '.',
        'Chạy bước xét điều kiện và kiểm tra A01 trong tập ứng viên, chưa xét kết quả xử lý tiếp theo.',
        head + '. A01 thuộc diện xét theo các tiêu chí nêu trên.',
        'Loại A01 tại bước xét mặc dù đáp ứng đầy đủ nhóm điều kiện này.',
      );
    }
    const recipients = head.match(
      /^(.{3,170}?) (?:được tạo cho|được gửi cho|được gửi tới) ([^,;]+), không (?:đưa|thêm|gửi cho) (.{3,90})$/u,
    );
    if (
      recipients &&
      /\b(?:nhan|thong bao|canh bao)\b/.test(q) &&
      !/\b(?:email|thu dien tu|sms|zalo)\b/.test(q)
    ) {
      return sample(
        'Đối chiếu danh sách người nhận',
        'Tách tài khoản A là ' +
          recipients[2]!.replace(/ nếu có$/, '') +
          ' và B là ' +
          recipients[3]!.replace(/^chính /, '').split(' vào ')[0] +
          '.',
        'Thực hiện thao tác theo phạm vi “' + recipients[1] + '” và đối chiếu người nhận của lần xử lý này.',
        head + '.',
        'B nằm trong danh sách nhận hoặc A bị bỏ sót trong nhánh đang xét.',
      );
    }
    const stores = s.match(
      /^((?:Cấu hình|Thiết lập|Tùy chọn) .{2,60}?) lưu [^;]{2,95}; ((?:cấu hình|thiết lập|tùy chọn) .{2,60}?) lưu (?:theo )?[^;]{2,95} riêng$/u,
    );
    if (stores && contains(q, stores[1]!.split(' ').slice(2).join(' ')) && !uncertain.test(canon(s))) {
      return sample(
        'Kiểm tra hai thiết lập riêng biệt',
        'Ghi lại ' + stores[1] + ' và ' + stores[2] + ' của cùng tài khoản A.',
        'Chỉ thay đổi ' + stores[1] + ', lưu rồi mở lại cả hai thiết lập.',
        sentence,
        'Thao tác trên cấu hình đầu làm thay đổi cấu hình được lưu riêng.',
      );
    }
    const provider = head.match(/^([A-Z][\p{L}\d-]{2,32}) (?:truyền|gửi|đính kèm|bổ sung) (.{4,145})$/u);
    if (
      provider &&
      /[A-Z].*[A-Z]|[0-9-]/.test(provider[1]!) &&
      contains(q, provider[1]!) &&
      !/\b(?:neu|khi|hoac|khong|co the|thuong)\b/.test(canon(head))
    ) {
      const shared = sentences.find((t) => /^Cả hai phụ thuộc /.test(t))?.split(';')[0];
      return sample(
        'Đối chiếu thông tin của ' + provider[1],
        provider[1] + ' — bản gốc A01 và bản thử B02 có mã phân biệt.',
        'Thực hiện thao tác trên môi trường thử của ' +
          provider[1] +
          ' và đối chiếu dữ liệu chuyển đi với A01.',
        head + '.',
        'Thiếu hoặc sai thông tin so với bản gốc A01.',
        shared ? shared.replace(/^Cả hai phụ thuộc /, 'Chuẩn bị ') + '.' : undefined,
      );
    }
  }
  return;
}
