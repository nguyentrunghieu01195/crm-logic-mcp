// Test a fact at the scope actually documented: field presence is not a
// non-empty guarantee, and a rule about one input never implies a successful save.
import { workflowObservation } from './workflow-observation.js';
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
// Require agreement between the requested role/operation and the affirmative
// part of a rule. A title on its own never supplies an expected result.
export function articleTerms(q: string) {
  if (/\bkhao sat\b/.test(q) && /\bbai\b/.test(q))
    return q
      .replace(/\b(?:chinh lai|chinh sua|cap nhat) bai\b/g, 'sua bai')
      .replace(/\bphieu bau\b/g, 'binh chon');
  return q.replace(/\bchi co quyen xem\b/, 'chi duoc xem');
}

export function articleCheck(title: string, answer: string, query: string, q: string): Example | undefined {
  if (
    /\b(?:ngoai le|co the|chua chac|tuy thuoc|chua du can cu|gia su)\b/.test(canon(answer)) ||
    /\b(?:hoac|tru khi|thay vi|so sanh|hang loat|ngoai pham vi|bo qua|khong can|khong phai|khong duoc|da xoa|da huy|khong chi|khong sua|khong doi|khong duyet|khong chon|khong tra|khong mo|chua mo|khong bam|chua bam|khong xem|chua xem)\b/.test(
      q,
    )
  )
    return;
  // Reuse the workflow parser only after matching the requested operation
  // and its object. Named fields alone do not determine which screen to use.
  const source = canon(title + ' ' + answer);
  const poll =
    /\bsua bai\b/.test(q) &&
    /\bkhao sat\b/.test(q) &&
    /\b(?:da|tung|vua|sau khi) (?:co |ghi nhan |nhan |phat sinh |gui )?(?:luot )?binh chon\b/.test(q) &&
    !/\b(?:chua (?!khao sat)|khong|truoc khi|huy|xoa|doi phieu|sua phieu)\b/.test(q) &&
    /\bkhao sat da ghi nhan binh chon\b/.test(source) &&
    /\bsua bai\b/.test(source);
  const gate = answer.match(
    /^Khi ([^,;]{3,65}), (?:hệ thống|phần mềm) (?:vẫn )?kiểm tra người [\p{L} ]{2,30} có quyền [^.;]{2,70}\. Quyền xem ([\p{L} ]{2,25}) hoặc .+ không thay quyền này\.$/u,
  );
  const viewOnly =
    gate &&
    has(q, gate[1]!) &&
    (q.match(/\b(?:don mua|don ban|hoa don|phieu thu|phieu chi)\b/g) ?? []).every((v) => has(source, v)) &&
    has(q, 'chỉ được xem ' + gate[2]) &&
    !/\b(?:khong chi|ngoai ra|duoc cap them|khong chay|chua chay)\b/.test(q);
  const screen = answer.match(
    /^(?:Có\. )?((?:Tab|Khung|Màn hình|Trang|Bảng|Biểu đồ|Biểu mẫu|Thông tin) ([^,:;]{2,60})) hiển thị ([^.]{4,155})\./u,
  );
  const display =
    screen &&
    (has(q, screen[1]!) || (screen[1]!.startsWith('Thông tin ') && has(q, 'chi tiết ' + screen[2]))) &&
    screen[3]!.split(/, | và /u).some((f) => has(q, f.split(' ').slice(0, 3).join(' '))) &&
    !/\b(?:an cot|xoa|thay doi|chinh sua|khong mo|chua mo|khong hien thi|thieu quyen)\b/.test(q);
  const reset = title.match(
    /^(?:Bấm|Nhấn) ((?:Khôi phục|Đặt lại) [\p{L} ]{2,45}) trong ([\p{L} ]{3,60}) có .+\?$/u,
  );
  const defaults =
    reset &&
    has(q, reset[1]!) &&
    has(q, reset[2]!) &&
    answer.includes(reset[1]! + ' xóa ') &&
    !/\b(?:khong|chua|truoc khi|bo qua)\b/.test(q);
  if (poll || viewOnly || display || defaults) {
    const row = workflowObservation(title, answer, query);
    if (
      row &&
      ((poll && /chặn thao tác/u.test(row.expected)) ||
        (viewOnly && row.expected.includes(gate![0].split('. ')[0]!)) ||
        (display && row.expected.startsWith(screen![1]! + ' hiển thị ')) ||
        (defaults && row.expected.startsWith(reset![1]! + ' xóa ')))
    )
      return row;
  }
  const limited = title.match(
    /^(Người [\p{L} ]{2,35}) nhưng không phải (người [\p{L} ]{2,30}) hay (người [\p{L} ]{2,30}) có .+\?$/u,
  );
  const role = answer.match(
    /^Không\. Thao tác ((?:sửa|đổi|cập nhật) (.{2,45}) trực tiếp) dành cho (người [\p{L} ]{2,35}) hoặc ([\p{L} ]{2,35}), và cần qua kiểm tra ([^.;]+)\.$/u,
  );
  if (
    limited &&
    role &&
    has(q, limited[1]!) &&
    has(q, role[2]!) &&
    has(q, 'trực tiếp') &&
    /\b(?:sua|doi|cap nhat)\b/.test(q) &&
    /\bchi (?:duoc|la|co)\b/.test(q) &&
    [role[3]!, 'người ' + role[4]].every((r) => limited.slice(2).includes(r) && !has(q, r))
  ) {
    return scenario(
      'Kiểm tra vai trò khi ' + role[1],
      'Dùng bản ghi A01 thỏa các điều kiện về ' + role[5],
      'Tài khoản A chỉ là ' + limited[1]!.toLowerCase() + ', không phải ' + limited[2] + ' hay ' + limited[3],
      [
        'Ghi nhận giá trị ban đầu của ' + role[2],
        'Dùng A thử ' + role[1] + ' trên A01 và kiểm tra lại giá trị',
      ],
      answer.slice('Không. '.length),
      'A vẫn thay đổi được ' + role[2] + ' trực tiếp',
      'negative',
    );
  }
  const creator = answer.match(
    /^Người quản lý ([\p{L} ]{2,45}) được xét để (duyệt|phê duyệt|xác nhận), và \1 phải ở trạng thái ([^.;]+)\. Chỉ tạo \1 không đủ\.$/u,
  );
  if (
    creator &&
    has(q, creator[2] + ' ' + creator[1]) &&
    (has(q, 'tạo ' + creator[1]) || has(q, 'lập ' + creator[1])) &&
    /\b(?:nguoi khac quan ly|khong quan ly|khong la nguoi quan ly)\b/.test(q) &&
    !/\b(?:da duyet|da phe duyet|tu choi|dong quan ly)\b/.test(q)
  ) {
    return scenario(
      'Tách người tạo và người quản lý',
      'Chuẩn bị ' + creator[1] + ' A01 ở trạng thái ' + creator[3],
      'A là người tạo ' + creator[1] + ', B là người quản lý duy nhất',
      ['Đăng nhập bằng A', 'Thử ' + creator[2] + ' A01 và kiểm tra riêng điều kiện vai trò'],
      answer,
      'A được xét duyệt chỉ vì là người tạo',
      'negative',
    );
  }
  const lookup = answer.match(
    /^Khi đã cấu hình (cặp [\p{L} ]{3,55} và [\p{L} ]{2,45}), hệ thống dùng cặp đó để trả các ([\p{L} ]{3,65}) tương ứng, (?:bỏ|loại) kết quả trùng\.$/u,
  );
  if (
    lookup &&
    has(q, lookup[2]!) &&
    lookup[1]!.split(' và ').every((s) => has(q, s.replace(/^cặp (?:tài khoản )?/u, ''))) &&
    /\btrung\b/.test(q) &&
    !/\b(?:khong trung|chua cau hinh|khong cau hinh)\b/.test(q)
  ) {
    return scenario(
      'Kiểm tra kết quả tra cứu',
      'Dùng cấu hình thử đã có dữ liệu, chỉ kiểm tra danh sách trả về',
      'Hai dòng cùng ' + lookup[1],
      ['Tra ' + lookup[2] + ' cho cặp đã cấu hình', 'Đối chiếu số lần xuất hiện của từng kết quả'],
      answer,
      'Cùng một kết quả xuất hiện nhiều lần',
      'edge',
    );
  }
  const dependent = answer.match(
    /^Chọn ([\p{L} ]{2,35}) trước\. Danh sách ([\p{L} ]{3,50}) được tải riêng theo \1 và loại (phiếu [\p{L} ]{2,25}) hoặc [\p{L} ]{2,25} đang xem\./u,
  );
  if (
    dependent &&
    has(q, dependent[2]!) &&
    has(q, dependent[3]!) &&
    has(canon(title), dependent[3]!) &&
    (has(q, 'chọn ' + dependent[1]) || has(q, 'từ ' + dependent[1])) &&
    !/\b(?:chua chon|khong chon|bo chon|bi khoa)\b/.test(q)
  ) {
    return scenario(
      'Đối chiếu danh sách phụ thuộc',
      'Dùng hai ' + dependent[1] + ' có danh sách ' + dependent[2] + ' khác nhau',
      'Mở bộ lọc ' + dependent[3] + ' với ' + dependent[1] + ' A rồi chuyển sang ' + dependent[1] + ' B',
      ['Chọn lần lượt A và B', 'Đối chiếu danh sách ' + dependent[2] + ' với cấu hình của từng bên'],
      answer.split('. ').slice(0, 2).join('. '),
      'Danh sách của B vẫn hiển thị dữ liệu chỉ thuộc A',
    );
  }
  return;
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
  const article = articleCheck(title, answer, query, articleTerms(q));
  if (article) return article;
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
      if (
        states.length !== 1 ||
        ops.length !== 1 ||
        /\b(?:neu|tru|ngoai|co the|khi)\b/.test(canon(denial[3]!))
      )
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
