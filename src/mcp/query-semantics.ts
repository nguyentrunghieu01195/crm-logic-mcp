/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Semantic Query Structure & Capability Analyzer (Section 3.2 & 3.3).
 *              Decomposes any Vietnamese/English query into Primary Subject, Primary Action,
 *              Primary Object, Secondary Instrumental Entity (e.g. "bằng dữ liệu khách hàng"),
 *              Requested Capability, Conditions, Negation, Presupposition, and Domain/Version Scope
 *              — WITHOUT hardcoded OOD topic blacklists.
 */

export interface StructuredQuerySemantics {
  primarySubject: string;
  primaryAction: string | null;
  primaryObject: string | null;
  primaryCapabilityClause: string;
  secondaryInstrumentClause: string | null;
  secondaryEntities: string[];
  requestedChannels: string[];
  requestedFields: string[];
  conditions: string[];
  hasNegation: boolean;
  hasPresupposition: boolean;
  versionScope: string;
}

const INSTRUMENT_CLAUSE_RE =
  /\b(?:bằng\s+dữ\s+liệu|bằng\s+thông\s+tin|từ\s+dữ\s+liệu|dựa\s+trên\s+dữ\s+liệu|dựa\s+vào\s+dữ\s+liệu|dùng\s+dữ\s+liệu|sử\s+dụng\s+dữ\s+liệu|bang\s+du\s+lieu|bang\s+thong\s+tin|tu\s+du\s+lieu|dua\s+tren\s+du\s+lieu|dung\s+du\s+lieu)\s+([^?,.;!]+)$/iu;

const SECONDARY_DATA_ENTITY_RE =
  /\b(?:khách\s+hàng|đơn\s+hàng|công\s+việc|bảng\s+lương|nhân\s+sự|kho\s+hàng|tồn\s+kho|quỹ\s+tiền|công\s+nợ|báo\s+giá|hợp\s+đồng|chiến\s+dịch|cơ\s+hội|sản\s+phẩm|khach\s+hang|don\s+hang|cong\s+viec|bang\s+luong|nhan\s+su|kho\s+hang|ton\s+kho|quy\s+tien|cong\s+no|bao\s+gia|hop\s+dong|chien\s+dich|co\s+hoi|san\s+pham)\b/giu;

const CHANNEL_PATTERNS: ReadonlyArray<{ label: string; pattern: RegExp }> = [
  { label: 'Excel', pattern: /\b(?:excel|xuất\s+excel|xuat\s+excel|file\s+excel|nhập\s+excel|nhap\s+excel|csv|xlsx)\b/i },
  { label: 'API', pattern: /\b(?:api|open\s*api|public\s*api|rest\s*api|webhook|endpoint|api\s+công\s+khai|api\s+cong\s+khai|api\s+nội\s+bộ|api\s+noi\s+bo)\b/i },
  { label: 'Mobile', pattern: /\b(?:mobile|app\s+mobile|ứng\s+dụng\s+di\s+động|ung\s+dung\s+di\s+dong|điện\s+thoại\s+app|ios|android)\b/i },
  { label: 'Web', pattern: /\b(?:trên\s+web|giao\s+diện\s+web|màn\s+hình\s+web|tren\s+web|giao\s+dien\s+web|trình\s+duyệt)\b/i },
  { label: 'Automation', pattern: /\b(?:automation|autofly|tự\s+động\s+hóa|tu\s+dong\s+hoa|kịch\s+bản\s+tự\s+động)\b/i },
  { label: 'Integration', pattern: /\b(?:google\s+sheets?|kiotviet|google\s+translate|misa|safebooks|ecount|shopee|haravan|pancake|nhanh\.?vn|tổng\s+đài|tong\s+dai|zalo\s+oa|zalo\s+zns|ghn|ghtk|viettel\s+post|vnpost|j&t|lalamove|ahamove|ship60)\b/i },
  { label: 'Report', pattern: /\b(?:báo\s+cáo|bao\s+cao|thống\s+kê|thong\s+ke|bảng\s+cân\s+đối|bang\s+can\s+doi|xuất\s+nhập\s+tồn|xuat\s+nhap\s+ton)\b/i },
];

const FIELD_PATTERNS: ReadonlyArray<{ label: string; pattern: RegExp }> = [
  { label: 'Số điện thoại', pattern: /\b(?:số\s+điện\s+thoại|so\s+dien\s+thoai|sđt|sdt|điện\s+thoại|dien\s+thoai|phone)\b/i },
  { label: 'Email', pattern: /\b(?:email|thư\s+điện\s+tử|thu\s+dien\s+tu)\b/i },
  { label: 'Người thực hiện / Người phụ trách', pattern: /\b(?:người\s+thực\s+hiện|nguoi\s+thuc\s+hien|người\s+phụ\s+trách|nguoi\s+phu\s+trach|người\s+giao\s+việc|nguoi\s+giao\s+viec)\b/i },
  { label: 'Số dư đầu kỳ / Ngày chốt', pattern: /\b(?:số\s+dư\s+đầu\s+kỳ|so\s+du\s+dau\s+ky|ngày\s+chốt|ngay\s+chot)\b/i },
  { label: 'Giá vốn / Chiết khấu / Thuế', pattern: /\b(?:giá\s+vốn|gia\s+von|chiết\s+khấu|chiet\s+khau|vat|thuế\s+tncn|thue\s+tncn)\b/i },
  { label: 'Lương / Tạm ứng / Phép năm', pattern: /\b(?:thực\s+lĩnh|thuc\s+linh|tạm\s+ứng|tam\s+ung|hoàn\s+ứng|hoan\s+ung|nghỉ\s+không\s+lương|nghi\s+khong\s+luong|phép\s+năm|phep\s+nam)\b/i },
];

const CAPABILITY_PREFIX_RE =
  /^(?:phần\s+mềm\s+|hệ\s+thống\s+|ứng\s+dụng\s+)?(?:getfly\s+crm\s+v6|getfly\s+crm|getfly|crm)\s+(?:có\s+thể\s+|có\s+tự\s+|có\s+hỗ\s+trợ\s+|có\s+tích\s+hợp\s+|có\s+tính\s+năng\s+|có\s+chức\s+năng\s+|có\s+chế\s+độ\s+|có\s+|co\s+the\s+|co\s+tu\s+|co\s+ho\s+tro\s+|co\s+tich\s+hop\s+|co\s+tinh\s+nang\s+|co\s+)/iu;

const TRAILING_QUESTION_RE =
  /\s*(?:được\s+không|hay\s+không|không|chưa|ra\s+sao|như\s+thế\s+nào|thế\s+nào|là\s+gì|duoc\s+khong|hay\s+khong|khong|ra\s+sao|the\s+nao)\s*[?.!]*$/iu;

const ACTION_VERBS_RE =
  /(?<!\p{L})(dự\s+báo|điều\s+khiển|phóng|lái|nấu|pha\s+chế|dịch\s+chuyển|biến\s+đổi|chẩn\s+đoán|phẫu\s+thuật|khai\s+thác|trồng|nuôi|chơi|tạo|sửa|xóa|hủy|duyệt|khôi\s+phục|xuất|nhập|đồng\s+bộ|tính|chia|khấu\s+trừ|chốt|khóa|mở\s+khóa|che|ẩn|bảo\s+mật|phân\s+quyền|giao|nhận|chuyển|kết\s+nối|tích\s+hợp|dịch|du\s+bao|dieu\s+khien|tao|sua|xoa|huy|duyet|xuat|nhap|dong\s+bo|bao\s+mat)(?!\p{L})/iu;

export function analyzeQuerySemantics(rawQuery: string): StructuredQuerySemantics {
  const nfc = rawQuery.normalize('NFC').trim();
  const lower = nfc.toLowerCase();

  const subjectMatch = lower.match(/\b(getfly\s+crm\s+v6|getfly\s+crm|getfly|crm)\b/i);
  const primarySubject = subjectMatch ? subjectMatch[1]! : 'Getfly CRM v6';

  let working = nfc.replace(CAPABILITY_PREFIX_RE, '').replace(TRAILING_QUESTION_RE, '').trim();

  // Separate trailing instrumental/data-source phrase ("bằng dữ liệu khách hàng", "từ dữ liệu đơn hàng")
  // so Secondary Entity NEVER overshadows the Primary Action + Primary Object!
  let secondaryInstrumentClause: string | null = null;
  const secondaryEntities: string[] = [];

  const instMatch = working.match(INSTRUMENT_CLAUSE_RE);
  if (instMatch) {
    secondaryInstrumentClause = instMatch[0].trim();
    const tail = instMatch[1] ?? '';
    for (const m of tail.matchAll(SECONDARY_DATA_ENTITY_RE)) {
      const val = m[0].trim();
      if (val && !secondaryEntities.includes(val)) secondaryEntities.push(val);
    }
    const stripped = working.slice(0, instMatch.index).trim();
    if (stripped.length >= 3) {
      working = stripped;
    }
  }

  const actionMatch = working.match(ACTION_VERBS_RE);
  const primaryAction = actionMatch ? actionMatch[1]!.trim() : null;
  let primaryObject: string | null = null;
  if (actionMatch && actionMatch.index !== undefined) {
    const afterAction = working.slice(actionMatch.index + actionMatch[0].length).trim();
    if (afterAction.length >= 2) {
      primaryObject = afterAction.replace(TRAILING_QUESTION_RE, '').trim();
    }
  }

  const requestedChannels = CHANNEL_PATTERNS.filter((c) => c.pattern.test(nfc)).map((c) => c.label);
  const requestedFields = FIELD_PATTERNS.filter((f) => f.pattern.test(nfc)).map((f) => f.label);

  const conditions: string[] = [];
  if (/\b(?:khi|nếu|trước|sau|đã|chưa|đang|bị|trùng|vượt|nhỏ\s+hơn|lớn\s+hơn|bằng|khi\s+nào|neu|truoc|sau|da|chua|trung)\b/i.test(nfc)) {
    for (const cond of nfc.matchAll(/\b(?:khi|nếu|trước|sau|đã|chưa|đang|bị|trùng)\s+[^,?.]{3,48}/giu)) {
      conditions.push(cond[0].trim());
      if (conditions.length >= 4) break;
    }
  }

  const hasNegation = /\b(?:không|chưa|chặn|cấm|bỏ\s+trống|không\s+có|khong|chua|chan|bo\s+trong)\b/i.test(nfc);
  const hasPresupposition = /\b(?:tại\s+sao|vì\s+sao|sao\s+lại|có\s+phải|tai\s+sao|vi\s+sao|co\s+phai)\b/i.test(nfc);

  const verMatch = nfc.match(/\b(v[1-9]|phiên\s+bản\s+cũ|bản\s+cũ|bản\s+mới|phien\s+ban\s+cu)\b/i);
  const versionScope = verMatch ? verMatch[1]! : 'Getfly CRM v6';

  return {
    primarySubject,
    primaryAction,
    primaryObject,
    primaryCapabilityClause: working || nfc,
    secondaryInstrumentClause,
    secondaryEntities,
    requestedChannels,
    requestedFields,
    conditions,
    hasNegation,
    hasPresupposition,
    versionScope,
  };
}
