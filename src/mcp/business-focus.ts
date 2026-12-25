/** Keep presentation, action and state separate. Never use this text for authorization. */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd');
}

const wrapper =
  /^(?:(?:toi|minh|em) (?:la |lam )?|voi (?:tu cach|vai tro) (?:la )?|(?:hay )?tra loi nhu )?(?:ban lanh dao|lanh dao|quan ly|giam doc|ceo|cfo|qa|qc|tester|ba|business analyst|developer|lap trinh vien|cskh|support|admin|quan tri vien|presales|sales|po|pm|product owner|product manager|tu van trien khai|dao tao|ai agent|mcp client)(?:\s*[:,–-]\s*|\s+(?=hay |xin |vui long |cho ))/;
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
  const tail = fold(core).match(
    /[\s,]+(?:cho (?:ai agent|mcp client)|(?:tra ve |dinh dang |dang )?json|co rui ro (?:quan tri |van hanh )?gi)[.?!]*$/,
  );
  if (tail?.index && tail.index >= 5) core = core.slice(0, tail.index);
  // Only normalize the shorthand in an order context, not đơn từ/đơn nghỉ.
  return core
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
  const requested = actions.filter((a) => a.test(query));
  return !requested.length || !actions.some((a) => a.test(title)) || requested.some((a) => a.test(title));
}

export function excerpt(text: string, limit: number): string {
  if (text.length <= limit) return text;
  const head = text.slice(0, limit - 2);
  const boundary = [...head.matchAll(/(?:[.!?](?=\s)|\n)/gu)].at(-1)?.index;
  if (boundary !== undefined && boundary > 0) return head.slice(0, boundary + 1).trimEnd() + ' …';
  return head.replace(/\s*\S+$/u, '').trimEnd() + ' …';
}
