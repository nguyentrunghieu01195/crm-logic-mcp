// Test a fact at the scope actually documented: field presence is not a
// non-empty guarantee, and a rule about one input never implies a successful save.
import { canon } from './fact-catalog.js';
import { scenario } from './procedure-chain.js';
import type { Example } from './fact-profile.js';
const numbers = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'];
const has = (q: string, v: string) => (' ' + q + ' ').includes(' ' + canon(v) + ' ');
function numericConstraint(s: string, query: string, q: string) {
  const m = s.match(/^Khi (.+?), (?:mục|trường) [“"](.+?)[”"] áp dụng điều kiện sau: (.+?)\.$/u);
  if (!m || !has(q, m[2]!) || !/^phải là số(?: nguyên)?(?:, (?:tối thiểu|tối đa) -?[\d.]+)+$/u.test(m[3]!))
    return;
  const subject = m[1]!
    .split(' hoặc ')
    .at(-1)!
    .replace(/^(?:tạo|thêm|lập|sửa|cập nhật|nhập) (?:mới )?/u, '');
  if (!has(q, subject)) return;
  const part = query.toLowerCase().split(m[2]!.toLowerCase().replace(/\s*\(%\)$/, ''));
  if (part.length !== 2) return;
  const raw = part[1]!.match(
    /^\s*(?:phần trăm|\(%\)|%)?\s*(?:bằng|là|=|với giá trị)?\s*(âm |[-−])?(\d+(?:[.,]\d+)?|\p{L}+)(?=\s*(?:[%.!,?]|$))/u,
  );
  if (!raw) return;
  const token = raw[2]!,
    v = /^\d/.test(token) ? Number(token.replace(',', '.')) : numbers.indexOf(token);
  if (!Number.isFinite(v) || v < 0) return;
  const value = raw[1] ? -v : v;
  const min = Number(m[3]!.match(/tối thiểu (-?[\d.]+)/u)?.[1] ?? -Infinity);
  const max = Number(m[3]!.match(/tối đa (-?[\d.]+)/u)?.[1] ?? Infinity);
  if (Number.isNaN(min) || Number.isNaN(max) || min > max) return;
  const pass = value >= min && value <= max && (!m[3]!.includes('số nguyên') || Number.isInteger(value));
  return scenario(
    'Kiểm tra ' + m[2],
    'Dùng bản thử A01. Giữ các trường khác hợp lệ khi ' + m[1],
    m[2] + ' = ' + value,
    ['Nhập giá trị thử vào mục ' + m[2], 'Yêu cầu kiểm tra dữ liệu và đọc phản hồi riêng cho trường này'],
    (pass ? 'Đạt' : 'Không đạt') + ' điều kiện của ' + m[2] + '. Quy tắc áp dụng — ' + m[3],
    pass
      ? 'Trường bị báo lỗi dù thỏa điều kiện này'
      : 'Giá trị không thỏa ràng buộc nhưng vượt qua kiểm tra trường',
    pass ? 'positive' : 'negative',
  );
}
export function documentCheck(title: string, answer: string, query: string): Example | undefined {
  const q = canon(query);
  if (
    !title ||
    !q ||
    /[|…]|\.\.\./.test(answer) ||
    /\b(?:chua xac minh|khong du can cu|chua ro|tru khi|ngoai tru|ngoai le|gia su|du kien)\b/.test(
      canon(answer),
    )
  )
    return;
  const sentences = answer.split(/(?<=[.?!])\s+/u);
  for (const [i, s] of sentences.entries()) {
    if (!s.endsWith('.') || s.length > 420) continue;
    const value = numericConstraint(s, query, q);
    if (value) return value;
    const previous = sentences[i - 1] ?? '';
    const label = s.match(
      /^(?:Thông tin|Trường|Mục) [“"]([^”"]{3,72})[”"] thuộc dữ liệu (chi tiết .{3,85})\.$/u,
    );
    if (
      label &&
      (has(q, label[2]!) || (has(q, label[2]!.replace(/^chi tiết /u, '')) && has(q, 'chi tiết'))) &&
      has(q, label[1]!.split(' ')[0]!) &&
      /\b(?:co|da nhap|da khai bao|da luu|co san)\b/.test(q) &&
      !/(?:khong co|chua nhap|bo trong|de trong)/.test(q)
    ) {
      return scenario(
        'Đối chiếu trường ' + label[1],
        'Chuẩn bị bản ghi A01 đã có dữ liệu và B02 có giá trị khác',
        'Ghi lại ' + label[1] + ' của A01 và B02 trước khi tra cứu',
        ['Mở ' + label[2] + ' cho A01', 'Đối chiếu trường đã nhập với A01, kiểm tra không nhầm sang B02'],
        s +
          ' Kiểm tra sự hiện diện của trường trên bản ghi có dữ liệu, không suy ra mọi bản ghi đều có giá trị',
        'Thiếu trường trên bản ghi thử hoặc hiển thị nhầm dữ liệu của B02',
      );
    }
    const measure = s.match(
      /^([\p{L} ]{3,45}) (?:quy định|xác định|quyết định) (?:phần|mức|tỷ lệ) (?:đóng góp|ảnh hưởng|phân bổ) .{4,120}\.$/u,
    );
    const reference = previous.match(/^([\p{L} ]{3,40}) là (?:mốc|giá trị|mức|ngưỡng) .+\.$/u);
    if (
      measure &&
      reference &&
      has(q, measure[1]!) &&
      has(q, reference[1]!) &&
      !/\b(?:tinh ra|bao nhieu|cong thuc|chinh xac)\b/.test(q)
    ) {
      return scenario(
        'Phân biệt hai đại lượng',
        'Dùng hai bản ghi A và B cùng kỳ, giữ các yếu tố còn lại như nhau',
        'A và B cùng ' + reference[1] + ', đặt ' + measure[1] + ' khác nhau',
        [
          'Mở phần tổng hợp cho A và B',
          'Đối chiếu đại lượng dùng làm mốc và đại lượng quyết định phần đóng góp',
        ],
        previous + ' ' + s,
        'Dùng đại lượng quy định phần đóng góp thay cho mốc so sánh',
      );
    }
    const boundary = s.match(
      /^Khi ([^,]{3,100} bằng 0), (.{2,95} không (?:thực hiện |tiến hành )?phép chia)\.$/u,
    );
    if (boundary && /\bbang (?:0|khong)\b/.test(q) && !/(?:khong bang|lon hon|nho hon) /.test(q)) {
      const key = canon(boundary[1]!).split(' ').slice(0, 2).join(' ');
      if (!has(q, key)) continue;
      const required = sentences.find(
        (t) => / chỉ (?:xét|áp dụng) /.test(t) && !/(?:nếu|có thể|ví dụ)/iu.test(t),
      );
      return scenario(
        'Kiểm tra mẫu số bằng không',
        required ?? 'Chuẩn bị dữ liệu thử đúng kỳ tính và đủ điều kiện áp dụng',
        boundary[1]!,
        [
          'Đặt giá trị thử và chạy lại bước tính',
          'Kiểm tra bước xử lý tại mẫu số bằng 0, không suy diễn giá trị thay thế',
        ],
        s,
        'Vẫn thực hiện phép chia với mẫu số bằng 0',
        'edge',
      );
    }
    const denial = s.match(
      /^Khi (.+?) (?:đã vào|ở|đang ở) trạng thái (.+?), (?:hệ thống|phần mềm) (?:chặn|không cho phép) ([^;]+?)(?: để |;|\.)/u,
    );
    if (denial) {
      const states = denial[2]!.split(' hoặc ').filter((t) => has(q, t)),
        ops = denial[3]!.split(' hoặc ').filter((t) => has(q, t));
      if (states.length !== 1 || ops.length !== 1 || /\b(?:neu|tru|ngoai|co the|khi)\b/.test(canon(denial[3]!)))
        continue;
      return scenario(
        'Kiểm tra chặn theo trạng thái',
        'Tài khoản thử có quyền thao tác. Giữ nguyên trạng thái đã chọn',
        denial[1] + ' A01 ở trạng thái ' + states[0],
        ['Ghi nhận nội dung gốc của A01', 'Thử ' + ops[0] + ' và đọc phản hồi, sau đó mở lại bản ghi'],
        'Hệ thống chặn ' + ops[0] + ' khi ' + denial[1] + ' ở trạng thái ' + states[0],
        'Thao tác bị cấm vẫn làm thay đổi A01',
        'negative',
      );
    }
    const legacy = s.match(
      /(?:^|; )([^;]{3,95}?) vẫn được xử lý nếu ([^,;]{3,95}), nhưng không (?:nằm|có) trong (danh sách [^;]{3,100})\.$/u,
    );
    if (
      legacy &&
      has(q, legacy[1]!.replace(/^nguồn /iu, '')) &&
      /\b(?:tao moi|chon moi|chua tung luu)\b/.test(q)
    ) {
      return scenario(
        'Tách lựa chọn mới khỏi cấu hình đã lưu',
        'Tạo cấu hình thử mới, không nạp cấu hình cũ',
        'Tìm ' + legacy[1] + ' trong danh sách chọn mới',
        [
          'Mở danh sách lựa chọn của bản mới',
          'Tìm đúng mục cần đối chiếu và so sánh với quy tắc của cấu hình đã lưu',
        ],
        s.split('; ').at(-1)!,
        'Danh sách chọn mới cho phép chọn mục chỉ được xử lý ở cấu hình cũ',
        'negative',
      );
    }
    const navigation = previous.match(/^(?:Mở|Vào|Truy cập) (.+?) nếu (.{4,125})\.$/u);
    const design = s.match(
      /^((?:Mở|Chọn) [^;]{3,95}, chọn (?:bước|mục) (.{2,50}?) trong [^;]{2,65} và (?:cấu hình|thiết lập|khai báo) [^;]{3,85}); (kiểm tra [^;]{3,110})\.$/u,
    );
    if (
      navigation &&
      design &&
      has(q, design[2]!) &&
      !/\b(?:chua bat|khong co quyen|thieu quyen|da tat)\b/.test(q)
    ) {
      return scenario(
        'Đối chiếu cấu hình trước khi chạy',
        navigation[2]!,
        navigation[1] + ' — tạo bản thử A01 với bước ' + design[2],
        ['Mở ' + navigation[1], design[1]!, design[3]!],
        'Trong bản thiết kế thực hiện được các bước sau. ' +
          design[1] +
          '. Chưa kết luận lần chạy đã hoàn thành',
        'Không chọn được bước hoặc không cấu hình được đầu vào dù đã đủ điều kiện',
      );
    }
    // Absence of evidence is only a limit on the acceptance decision. Never
    // infer deletion, cancellation or continued processing of a pending record.
    const scope = s.match(
      /^((?:Tắt|Ngắt|Dừng) .{3,75}?) (?:xử lý|thay đổi|cập nhật) ([^;]{3,95}); chưa thấy bước (.{3,120})\.$/u,
    );
    if (
      scope &&
      has(q, scope[1]!) &&
      /\b(?:doi soat|doi chieu|kiem tra rieng)\b/.test(q) &&
      !/(?:chac chan|tat ca|bao dam)/.test(q)
    ) {
      const verify = sentences.find((t) => /^Đối soát .+\.$/u.test(t));
      if (!verify) continue;
      return scenario(
        'Tách trạng thái cấu hình và yêu cầu đang xử lý',
        'Dùng môi trường thử. Ghi nhận trạng thái đăng ký, mã và thời điểm của chứng từ A01 trước thao tác',
        'A01 đã tiếp nhận trước khi ' + scope[1],
        [scope[1]!, 'Đọc lại cấu hình và kiểm tra riêng trạng thái A01', verify],
        s + ' Chỉ xác nhận thay đổi cấu hình. Chưa đủ căn cứ kết luận yêu cầu trước đó bị hủy.',
        'Cấu hình không phản ánh thao tác hoặc kết luận về A01 mà không đối soát chứng từ',
        'edge',
      );
    }
  }
  return;
}
