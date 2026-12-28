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
  requestedImpactDomains: string[];
  requestedFields: string[];
  conditions: string[];
  hasNegation: boolean;
  hasPresupposition: boolean;
  isCapabilityInquiry: boolean;
  versionScope: string;
}

const MEANS_PURPOSE_RE =
  /^(?:có\s+thể\s+|co\s+the\s+|getfly\s+(?:có\s+thể\s+)?|crm\s+(?:có\s+thể\s+)?)?(?:dùng|sử\s+dụng|lấy|khai\s+thác|dựa\s+vào|dung|su\s+dung|lay|dua\s+vao)\s+(.{2,65}?)\s+(?:để|de)\s+(.{3,})$/iu;

const INSTRUMENT_CLAUSE_RE =
  /(?<!\p{L})(?:bằng|từ|dựa\s+trên|dựa\s+vào|bang|tu|dua\s+tren|dua\s+vao)\s+([^?,.;!]{2,65})$/iu;

const TRAILING_POSSESSIVE_CRM_RE =
  /\s+(?:của|cho|trên|cua)\s+(?:khách\s+hàng|đơn\s+hàng|nhân\s+viên|nhân\s+sự|công\s+việc|bảng\s+lương|hợp\s+đồng|báo\s+giá|cơ\s+hội|sản\s+phẩm|kho\s+hàng|quỹ\s+tiền|khach\s+hang|don\s+hang|nhan\s+vien|nhan\s+su|cong\s+viec)\s*$/iu;

const SECONDARY_DATA_ENTITY_RE =
  /(?<!\p{L})(?:khách\s+hàng|đơn\s+hàng|công\s+việc|bảng\s+lương|nhân\s+sự|nhân\s+viên|kho\s+hàng|tồn\s+kho|quỹ\s+tiền|phiếu\s+thu|phiếu\s+chi|công\s+nợ|báo\s+giá|hợp\s+đồng|chiến\s+dịch|cơ\s+hội|sản\s+phẩm|khach\s+hang|don\s+hang|cong\s+viec|bang\s+luong|nhan\s+su|nhan\s+vien|kho\s+hang|ton\s+kho|quy\s+tien|phieu\s+thu|phieu\s+chi|cong\s+no|bao\s+gia|hop\s+dong|chien\s+dich|co\s+hoi|san\s+pham)(?!\p{L})/giu;

// True Delivery / Access Channels ONLY (Section 6: never confuse business impact objects like Financial Report with an access channel!)
const CHANNEL_PATTERNS: ReadonlyArray<{ label: string; pattern: RegExp }> = [
  { label: 'Excel', pattern: /\b(?:excel|xuất\s+excel|xuat\s+excel|file\s+excel|nhập\s+excel|nhap\s+excel|csv|xlsx)\b/i },
  { label: 'API', pattern: /\b(?:api|open\s*api|public\s*api|rest\s*api|webhook|endpoint|api\s+công\s+khai|api\s+cong\s+khai|api\s+nội\s+bộ|api\s+noi\s+bo)\b/i },
  { label: 'Mobile', pattern: /\b(?:mobile|app\s+mobile|ứng\s+dụng\s+di\s+động|ung\s+dung\s+di\s+dong|điện\s+thoại\s+app|ios|android)\b/i },
  { label: 'Web', pattern: /\b(?:trên\s+web|giao\s+diện\s+web|màn\s+hình\s+web|tren\s+web|giao\s+dien\s+web|(?<!quy\s)trình\s+duyệt)\b/i },
  { label: 'Automation', pattern: /\b(?:automation|autofly|tự\s+động\s+hóa|tu\s+dong\s+hoa|kịch\s+bản\s+tự\s+động)\b/i },
  { label: 'Integration', pattern: /\b(?:google\s+sheets?|kiotviet|google\s+translate|misa|safebooks|ecount|shopee|haravan|pancake|nhanh\.?vn|tổng\s+đài|tong\s+dai|zalo\s+oa|zalo\s+zns|ghn|ghtk|viettel\s+post|vnpost|j&t|lalamove|ahamove|ship60)\b/i },
];

// Distinct Business Impact Domains (Section 6)
const IMPACT_DOMAIN_PATTERNS: ReadonlyArray<{ label: string; pattern: RegExp }> = [
  { label: 'Báo cáo tài chính', pattern: /\b(?:báo\s+cáo\s+tài\s+chính|bao\s+cao\s+tai\s+chinh|bảng\s+cân\s+đối|bang\s+can\s+doi|sổ\s+nhật\s+ký\s+chung|so\s+nhat\s+ky\s+chung)\b/i },
  { label: 'Tồn kho', pattern: /\b(?:tồn\s+kho|ton\s+kho|phiếu\s+xuất\s+kho|phiếu\s+nhập\s+kho|xuất\s+nhập\s+tồn)\b/i },
  { label: 'Công nợ', pattern: /\b(?:công\s+nợ|cong\s+no|phải\s+thu|phải\s+trả)\b/i },
  { label: 'Quỹ tiền', pattern: /\b(?:quỹ\s+tiền|quy\s+tien|tồn\s+quỹ|ton\s+quy|phiếu\s+thu|phiếu\s+chi)\b/i },
  { label: 'Hạch toán', pattern: /\b(?:hạch\s+toán|hach\s+toan|bút\s+toán|but\s+toan)\b/i },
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

const CAPABILITY_INQUIRY_RE =
  /\b(?:có\s+thể|có\s+hỗ\s+trợ|có\s+tích\s+hợp|có\s+tính\s+năng|có\s+chức\s+năng|dùng\s+.{2,50}\s+để|sử\s+dụng\s+.{2,50}\s+để|co\s+the|co\s+ho\s+tro|co\s+tich\s+hop)\b/iu;

const TRAILING_QUESTION_RE =
  /\s*(?:được\s+không|hay\s+không|không|chưa|ra\s+sao|như\s+thế\s+nào|thế\s+nào|là\s+gì|duoc\s+khong|hay\s+khong|khong|ra\s+sao|the\s+nao)\s*[?.!]*$/iu;

const ACTION_VERBS_RE =
  /(?<!\p{L})(xác\s+định|dự\s+báo|dự\s+đoán|điều\s+khiển|phóng|lái|nấu|pha\s+chế|dịch\s+chuyển|biến\s+đổi|chẩn\s+đoán|phẫu\s+thuật|khai\s+thác|trồng|nuôi|chơi|đo\s+lường|đo|tạo|sửa|xóa|hủy|duyệt|khôi\s+phục|xuất|nhập|đồng\s+bộ|tính|chia|khấu\s+trừ|chốt|khóa|mở\s+khóa|che|ẩn|bảo\s+mật|phân\s+quyền|giao|nhận|chuyển|kết\s+nối|tích\s+hợp|dịch|xac\s+dinh|du\s+bao|du\s+doan|dieu\s+khien|tao|sua|xoa|huy|duyet|xuat|nhap|dong\s+bo|bao\s+mat)(?!\p{L})/iu;

export function analyzeQuerySemantics(rawQuery: string): StructuredQuerySemantics {
  const nfc = rawQuery.normalize('NFC').trim();
  const lower = nfc.toLowerCase();

  const subjectMatch = lower.match(/\b(getfly\s+crm\s+v6|getfly\s+crm|getfly|crm)\b/i);
  const primarySubject = subjectMatch ? subjectMatch[1]! : 'Getfly CRM v6';

  let working = nfc.replace(CAPABILITY_PREFIX_RE, '').replace(TRAILING_QUESTION_RE, '').trim();

  let secondaryInstrumentClause: string | null = null;
  const secondaryEntities: string[] = [];

  const collectEntities = (text: string) => {
    for (const m of text.matchAll(SECONDARY_DATA_ENTITY_RE)) {
      const val = m[0].trim();
      if (val && !secondaryEntities.includes(val)) secondaryEntities.push(val);
    }
  };

  // Pattern A: Means-Purpose inversion ("Có thể dùng mã đơn hàng Getfly để xác định nhóm máu của khách hàng không?")
  // Primary Capability = purpose clause AFTER "để"; Secondary Instrument = means clause BEFORE "để".
  const meansMatch = working.match(MEANS_PURPOSE_RE);
  if (meansMatch) {
    const meansPart = meansMatch[1]!.trim();
    const purposePart = meansMatch[2]!.trim();
    const meansHasCrm = SECONDARY_DATA_ENTITY_RE.test(meansPart) || /(?<!\p{L})(?:getfly|crm|mã|số\s+dư|dữ\s+liệu|du lieu)(?!\p{L})/iu.test(meansPart);
    SECONDARY_DATA_ENTITY_RE.lastIndex = 0;
    if (meansHasCrm && purposePart.length >= 4) {
      secondaryInstrumentClause = meansPart;
      collectEntities(meansPart);
      const strippedPossessive = purposePart.replace(TRAILING_POSSESSIVE_CRM_RE, (full) => {
        collectEntities(full);
        return '';
      }).trim();
      working = strippedPossessive.length >= 3 ? strippedPossessive : purposePart;
    }
  }

  // Pattern B: Trailing instrumental source ("từ số dư công nợ", "bằng dữ liệu khách hàng", "dựa trên doanh thu")
  if (!secondaryInstrumentClause) {
    const instMatch = working.match(INSTRUMENT_CLAUSE_RE);
    if (instMatch) {
      const fullInst = instMatch[0].trim();
      const stripped = working.slice(0, instMatch.index).trim();
      // Only treat as secondary instrument when it actually contains a CRM/data entity and leaves a substantive primary clause
      const hasEntityInInst =
        SECONDARY_DATA_ENTITY_RE.test(fullInst) ||
        /(?<!\p{L})(?:dữ\s+liệu|thông\s+tin|số\s+dư|chỉ\s+số|mã\s+|phiếu\s+|lịch\s+sử|du\s+lieu)(?!\p{L})/iu.test(fullInst);
      SECONDARY_DATA_ENTITY_RE.lastIndex = 0;
      if (hasEntityInInst && stripped.length >= 4) {
        secondaryInstrumentClause = fullInst;
        collectEntities(fullInst);
        const strippedPossessive = stripped.replace(TRAILING_POSSESSIVE_CRM_RE, (full) => {
          collectEntities(full);
          return '';
        }).trim();
        working = strippedPossessive.length >= 3 ? strippedPossessive : stripped;
      }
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
  const requestedImpactDomains = IMPACT_DOMAIN_PATTERNS.filter((d) => d.pattern.test(nfc)).map((d) => d.label);
  // An actor performing a UI step is not itself a field to retrieve.
  // Keep later mentions, including explicit edits to that same field.
  const fieldText = nfc.replace(
    /(^|[.!?;,]\s+)(?:người phụ trách|người thực hiện|người giao việc)\s+(?=(?:(?:vừa|đã|đang|muốn|cần)\s+)?(?:kiểm tra|đối chiếu|mở|vào|truy cập|bấm|nhấn|chọn|nhập|quét|đặt lại|khôi phục|tạo|xóa|hủy|gửi|lưu|duyệt)\s)/giu,
    '$1',
  );
  const requestedFields = FIELD_PATTERNS.filter((f) => f.pattern.test(fieldText)).map((f) => f.label);

  const conditions: string[] = [];
  if (/\b(?:khi|nếu|trước|sau|đã|chưa|đang|bị|trùng|vượt|nhỏ\s+hơn|lớn\s+hơn|bằng|khi\s+nào|neu|truoc|sau|da|chua|trung)\b/i.test(nfc)) {
    for (const cond of nfc.matchAll(/\b(?:khi|nếu|trước|sau|đã|chưa|đang|bị|trùng)\s+[^,?.]{3,48}/giu)) {
      conditions.push(cond[0].trim());
      if (conditions.length >= 4) break;
    }
  }

  const hasNegation = /\b(?:không|chưa|chặn|cấm|bỏ\s+trống|không\s+có|khong|chua|chan|bo\s+trong)\b/i.test(nfc);
  const hasPresupposition = /\b(?:tại\s+sao|vì\s+sao|sao\s+lại|có\s+phải|tai\s+sao|vi\s+sao|co\s+phai)\b/i.test(nfc);
  const isCapabilityInquiry = CAPABILITY_INQUIRY_RE.test(nfc);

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
    requestedImpactDomains,
    requestedFields,
    conditions,
    hasNegation,
    hasPresupposition,
    isCapabilityInquiry,
    versionScope,
  };
}
