/** Keep presentation, action and state separate. Never use this text for authorization. */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd');
}

const wrapper =
  /^(?:(?:toi|minh|em) (?:la |lam )?|voi (?:tu cach|vai tro) (?:la )?|(?:hay )?tra loi nhu )?(?:khach hang|nguoi dung|quan tri he thong|ban lanh dao|lanh dao|quan ly|giam doc|ceo|cfo|qa|qc|tester|ba|business analyst|developer|lap trinh vien|cskh|support|admin|quan tri vien|presales|sales|po|pm|product owner|product manager|tu van trien khai|dao tao|ai agent|mcp client)(?:\s*[:,–-]\s*|\s+(?=hay |xin |vui long |cho ))/;
const format =
  /^(?:(?:hay |vui long |xin )?(?:phan tich|tom tat|tu van|danh gia|giai thich|lap|viet|tao|soan|tra ve|xuat|cho biet|demo|trinh bay)(?: (?:ngan gon|chi tiet))? )?(?:rui ro(?: (?:quan tri|van hanh|tai chinh))?|bang quyet dinh|decision table|test cases?|kich ban kiem thu|mau (?:tra loi|phan hoi)(?: khach(?: hang)?)?|json|checklist|nguon xu ly)(?: (?:khi|neu|cho|ve|cua|khi thuc hien))?(?: (?:chuc nang|tinh nang|viec))?[\s,:-]+/;
export function businessText(raw: string): string {
  let core = raw.normalize('NFC').trim().replace(/\s+/g, ' ');
  for (const pattern of [
    wrapper,
    format,
    /^(?:hay )?(?:phan tich|tom tat|tu van|danh gia|demo)(?: (?:cho toi|tinh nang|ngan gon|chi tiet))?[\s,:-]+/,
  ]) {
    const prefix = fold(core).match(pattern)?.[0];
    if (prefix && core.length - prefix.length >= 5) core = core.slice(prefix.length);
  }
  // Treat values as examples only for storage, never for inference or prediction.
  if (
    /^(?:co the )?(?:dung|su dung) (?:truong tuy chinh|custom field).{0,35} de (?:luu|nhap|ghi nhan|ghi lai) /.test(
      fold(core),
    )
  ) {
    core = core.replace(/^(?:có thể |co the )?(?:dùng|dung|sử dụng|su dung) (.+?) (?:để|de) /iu, '$1 ');
  }
  const task = fold(core).match(
    /^(?:(?:toi )?(?:moi dung (?:getfly|crm)|phu trach dao tao)[, ]+)?(?:(?:hay |cho |xin )?(?:lap |tao |viet |soan )?(?:bang quyet dinh|checklist uat|huong dan tung buoc|test ?cases?|phan tich tac dong|phan tich rui ro|kich ban demo|mau phan hoi)(?: (?:khi|neu|ve|cho|cua|cho phep|chuc nang))*[ ,:]+|(?:ai agent |mcp client )?(?:can |tra ve )?json (?:gom .{1,100}? (?:ve|cho) )?)/,
  );
  if (task && core.length - task[0].length >= 6) core = core.slice(task[0].length);
  const tail = fold(core).match(
    /[\s,]+(?:cho (?:ai agent|mcp client)|(?:tra ve |dinh dang |dang )?json|co rui ro (?:quan tri |van hanh )?gi)[.?!]*$/,
  );
  if (tail?.index && tail.index >= 5) core = core.slice(0, tail.index);
  // Only normalize the shorthand in an order context, not đơn từ/đơn nghỉ.
  return core
    .replace(/(?:xuất hàng rồi|kho xuất rồi)/giu, 'đã xuất kho')
    .replace(/(?:huỷ|hủy) được k(?=[?.! ]|$)/giu, 'hủy được không')
    .replace(
      /(?<!\p{L})đơn(?=\s+(?:đã|chưa|đang|bán|mua|ảnh|tác|khi|thì|nếu|có)\s|[.?!]*$)/giu,
      (word, offset: number) =>
        /\b(?:huy|khoi phuc|xuat kho|nhap kho|thanh toan)\b/.test(fold(core)) &&
        !/\b(?:hoa|van|tao moi|mau) $/.test(fold(core.slice(0, offset)))
          ? word + ' hàng'
          : word,
    )
    .replace(/\bdon(?= (?:da|chua|dang|ban|mua|anh|tac|khi|thi|neu|co) |[.?!]*$)/gi, (word, offset: number) =>
      !/\b(?:hoa|van) $/.test(fold(core.slice(0, offset))) &&
      /\b(?:huy|khoi phuc|xuat kho|nhap kho|thanh toan)\b/i.test(core)
        ? word + ' hang'
        : word,
    );
}

const opposingPairs: [RegExp, RegExp][] = [
  [/\bdon (?:hang )?ban\b/, /\bdon (?:hang )?mua\b/],
  [/\bphieu thu\b/, /\bphieu chi\b/],
  [/\b(?:phieu )?nhap kho\b/, /\b(?:phieu )?xuat kho\b/],
  [/\btra hang ban\b/, /\btra hang mua\b/],
  [/\bcong no phai thu\b/, /\bcong no phai tra\b/],
  [/\bnguoi tao\b/, /\bnguoi giao viec\b/],
  [/\bnguoi lien quan\b/, /\bnguoi theo doi\b/],
  [/\bkhach hang\b/, /\bnguoi lien he\b/],
  [/\bco hoi\b/, /\bdon hang\b/],
  [/\bbao gia\b/, /\bhop dong\b/],
  [/\bdoanh thu\b/, /\bthuc thu\b/],
  [/\bdoanh so\b/, /\bloi nhuan\b/],
  [/\bkhach hang\b/, /\bnha cung cap\b/],
  [/\bnguoi phu trach\b/, /\bnguoi thuc hien\b/],
  [/\b(?:v1|ban cu|phien ban 1)\b/, /\b(?:v2|ban moi|phien ban 2)\b/],
];
const operations = ['huy', 'khoi phuc', 'xoa', 'tao moi|them moi', 'cap nhat|chinh sua|sua'];
const actions = operations.map(
  (op) =>
    new RegExp(
      '\\b(?:' + op + ') (?:duoc )?(?:don|phieu|khach hang|cong viec|san pham|bao gia|hop dong|co hoi)\\b',
    ),
);
export function compatibleTopic(query: string, title: string): boolean {
  if (/\bcong viec\b/.test(query) && /\bnguoi phu trach\b/.test(query) && /\bnguoi thuc hien\b/.test(title))
    return true;
  if (
    opposingPairs.some(
      ([a, b]) =>
        a.test(query) !== b.test(query) && a.test(title) !== b.test(title) && a.test(query) !== a.test(title),
    )
  )
    return false;
  for (const [a, b] of [
    [/^khoa /, /^vo hieu hoa /],
    [/^chuyen giao /, /^phan cong /],
    [/^dong bo /, /^nhap du lieu /],
    [/^tao moi /, /^cap nhat /],
  ] as const) {
    if ((a.test(query) && b.test(title)) || (b.test(query) && a.test(title))) return false;
  }
  const requested = actions.filter((a) => a.test(query));
  return !requested.length || !actions.some((a) => a.test(title)) || requested.some((a) => a.test(title));
}

// Identify the requested capability before evaluating the source of input data.
// "đoán" and "đoạn" collide in an accent-free index, so use a verb boundary
// and explicitly preserve business forecasts and storage questions.
export function externalPurpose(raw: string): boolean {
  const text = fold(raw.replace(/đoạn|đoàn|dù/giu, 'khoảng'))
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  const verb = text.match(
    /\b(?:du doan|tien doan|du bao|suy doan|phong doan|doan|suy ra|uoc luong|chan doan|tien tri|xem boi|xem tu vi|xem phong thuy|dieu khien|phan tich adn|giai ma giac mo|lap ban do sao|lai xe|choi co|viet nhac)\b/,
  );
  if (verb) {
    const prefix = text.slice(0, verb.index!);
    if (/\b(?:giai|cong|phan|tap|duoc|cong no|cot|danh sach) $/.test(prefix) && verb[0].endsWith('doan'))
      return false;
    if (verb[0] === 'choi co' && /\btu $/.test(prefix)) return false;
    if (
      verb[0] === 'du doan' &&
      /\b(?:no|cong no|hop dong|doanh thu|doanh so|co hoi|chot don|ton kho)\b/.test(
        text
          .slice(verb.index! + verb[0].length, verb.index! + 36)
          .split(/\b(?:bang|tu|dua tren|dua vao)\b/)[0]!,
      )
    )
      return false;
    if (
      verb[0] === 'suy ra' &&
      /\b(?:don|khach hang|phieu|quyen|trang thai) (?:da|chua|co|duoc|bi)\b/.test(text.slice(verb.index!))
    )
      return false;
    const subject = text
      .slice(verb.index! + verb[0].length)
      .trim()
      .split(/\b(?:dua (?:vao|tren)|bang|tu (?:du lieu|ma |so |bao cao))\b/)[0]!;
    if (/\b(?:khong (?:can |muon )?|khong phai )$/.test(text.slice(0, verb.index!))) return false;
    if (
      /^(?:chi tieu |ty le |no |so luong |gia tri |xac suat |ket qua )?(?:doanh thu|doanh so|don hang|ban hang|loi nhuan|co hoi|chot don|bao gia|kpi|du an|chi phi|ton kho|mua hang|cong no|dong tien|khach hang tiem nang|chuyen doi|san luong|nhu cau|thoi gian giao|gia ban|tien luong|doanh nghiep|loi (?:ket noi|dong bo|tich hop)|tu dong hoa|chien dich|he thong|tien do|ngan sach)\b/.test(
        subject,
      )
    )
      return false;
    return true;
  }
  return /\b(?:(?:tinh|xem|luan|boi) (?:van menh|van han|tu vi|so menh)|tinh (?:quy dao|ngay nhat thuc|so pi)|xac dinh (?:huyet thong|nhom mau)|chon mau hop menh)\b/.test(
    text,
  );
}

// Remove only a locative reference to the module that supplied the rule.
// Keep explicit fields, channels and additional goals elsewhere in the question.
export function withoutModuleLabel(text: string, label: string) {
  const words = fold(label).match(/[a-z0-9]+/g);
  if (!words || words.length < 2) return text;
  const name = words.join('[^a-z0-9]+');
  const marker = new RegExp(
    '(?:^| )(?:(?:trong|o|tai|thuoc) (?:phan he |module )?|phan he |module )' + name + '(?=$|[^a-z0-9])',
  );
  const input = text.normalize('NFC');
  const loc = marker.exec(fold(input));
  return loc ? (input.slice(0, loc.index) + input.slice(loc.index + loc[0].length)).trim() : text;
}
