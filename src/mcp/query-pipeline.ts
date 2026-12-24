/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Unified Query Understanding & Abstention Pipeline (Phase 2 & 3)
 *              shared across ALL 18 MCP tools in Getfly CRM v6 Pure Vietnamese MCP:
 *              - Unicode NFC + Vietnamese diacritic-preserved & stripped normalization
 *              - Conservative EN/VI & CSKH/customer business alias expansion
 *              - Negation & condition preservation
 *              - 19-class multi-label Intent Detection
 *              - Business Entity, Action, Status & Condition Extraction
 *              - Controlled Module Routing + parent/related module expansion
 *              - Diacritic homonym collision guard + Out-of-Scope & Abstention classification
 */

import {
  computeModuleBitmask,
  detectQueryIntent,
  detectTargetModules,
  type ModuleFamilyId,
  type ModuleRouteResult,
  type QueryIntentProfile,
} from './intent-router.js';

export type ExtendedIntentType =
  | 'formula'
  | 'permission'
  | 'security'
  | 'lifecycle'
  | 'status'
  | 'creation_flow'
  | 'data_link'
  | 'setting'
  | 'guide'
  | 'troubleshooting'
  | 'integration'
  | 'automation'
  | 'validation'
  | 'comparison'
  | 'concept'
  | 'cross_module'
  | 'exception'
  | 'changelog'
  | 'out_of_scope';

export interface BusinessEntityMatch {
  canonicalVi: string;
  module: ModuleFamilyId;
  strongRe: RegExp;
}

export interface NormalizedBusinessQuery {
  raw: string;
  nfc: string;
  diacriticLower: string;
  hasDiacritics: boolean;
  normalized: string;
  expandedForSearch: string;
  negations: string[];
  conditions: string[];
}

export interface ExtractedBusinessContext {
  query: NormalizedBusinessQuery;
  baseIntent: QueryIntentProfile;
  intents: ExtendedIntentType[];
  primaryIntent: ExtendedIntentType;
  route: ModuleRouteResult;
  relatedModules: ModuleFamilyId[];
  entities: string[];
  actions: string[];
  statuses: string[];
  isOutOfScope: boolean;
  outOfScopeReason: string | null;
}

export type AbstentionReason =
  | 'out_of_scope'
  | 'missing_knowledge'
  | 'ambiguous';

export interface AbstentionMessage {
  reason: AbstentionReason;
  messageVi: string;
}

const VIETNAMESE_DIACRITIC_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

const BUSINESS_EN_VI_ALIASES: ReadonlyArray<[RegExp, string]> = [
  [/\bsalary\s+advance\s+ticket\s+lifecycle\b/g, 'phieu tam ung luong vong doi'],
  [/\bsalary\s+advance\s+ticket\b/g, 'phieu tam ung luong'],
  [/\bsalary\s+advance\b/g, 'tam ung luong'],
  [/\blifecycle\b/g, 'vong doi trang thai'],
  [/\bopening\s+balance\b/g, 'so du dau ky'],
  [/\baccounts?\s+receivable\b/g, 'cong no phai thu'],
  [/\baccounts?\s+payable\b/g, 'cong no phai tra'],
  [/\bstock\s+transfer\b/g, 'phieu chuyen kho'],
  [/\bsales?\s+order\b/g, 'don hang ban'],
  [/\bpurchase\s+order\b/g, 'don hang mua'],
  [/\bcustom\s+fields?\b/g, 'truong tuy chinh'],
  [/\bpayroll\b/g, 'bang luong'],
  [/\binventory\b/g, 'kho hang ton kho'],
  [/\bhrm\b/g, 'nhan su'],
  [/\bauto\s?fly\b/g, 'autofly'],
  [/\bkiot\s+viet\b/g, 'kiotviet'],
  [/\bgia von\b/g, 'gia von binh quan gia quyen xuat nhap ton'],
  [/\bthuc linh\b/g, 'thuc linh thu nhap sau thue tong thanh toan'],
];

const NEGATION_PATTERNS: ReadonlyArray<{ label: string; re: RegExp }> = [
  { label: 'không có quyền', re: /\bkhong co quyen\b/ },
  { label: 'chưa duyệt', re: /\bchua duyet\b/ },
  { label: 'đã hủy', re: /\bda huy\b/ },
  { label: 'bị chặn', re: /\bbi chan\b/ },
  { label: 'bị từ chối', re: /\bbi tu choi\b/ },
  { label: 'không', re: /\bkhong\b/ },
  { label: 'chưa', re: /\bchua\b/ },
  { label: 'ngoại trừ', re: /\bngoai tru\b/ },
];

const CONDITION_PATTERNS: ReadonlyArray<{ label: string; re: RegExp }> = [
  { label: 'trước ngày chốt', re: /\btruoc ngay chot\b/ },
  { label: 'sau ngày chốt', re: /\bsau ngay chot\b/ },
  { label: 'bằng ngày chốt', re: /\b(?:bang|trung) ngay chot\b/ },
  { label: 'trước thuế', re: /\btruoc thue\b/ },
  { label: 'sau thuế', re: /\bsau thue\b/ },
  { label: 'sau tạm ứng', re: /\bsau tam ung\b/ },
  { label: 'không đủ tồn kho', re: /\bkhong du ton\b/ },
  { label: 'còn số dư', re: /\bcon so du\b/ },
  { label: 'lớn hơn', re: /\blon hon\b/ },
  { label: 'nhỏ hơn', re: /\bnho hon\b/ },
  { label: 'bằng', re: /\bbang\b/ },
  { label: 'trước', re: /\btruoc\b/ },
  { label: 'sau', re: /\bsau\b/ },
];

const ACTION_PATTERNS: ReadonlyArray<{ label: string; re: RegExp }> = [
  { label: 'tạo mới', re: /\b(?:tao|them moi|lap|khoi tao)\b/ },
  { label: 'chỉnh sửa', re: /\b(?:sua|chinh sua|cap nhat|doi)\b/ },
  { label: 'xóa', re: /\b(?:xoa|go bo)\b/ },
  { label: 'duyệt', re: /\b(?:duyet|phe duyet)\b/ },
  { label: 'hủy', re: /\b(?:huy|tu choi)\b/ },
  { label: 'khôi phục', re: /\bkhoi phuc\b/ },
  { label: 'tính toán', re: /\b(?:tinh|cong thuc|tru|cong|chia)\b/ },
  { label: 'cập nhật tồn quỹ', re: /\bcap nhat ton quy\b/ },
  { label: 'chốt', re: /\b(?:chot|khoa)\b/ },
  { label: 'đồng bộ', re: /\bdong bo\b/ },
];

const STATUS_PATTERNS: ReadonlyArray<{ label: string; re: RegExp }> = [
  { label: 'Chờ duyệt', re: /\bcho duyet\b/ },
  { label: 'Đã duyệt', re: /\bda duyet\b/ },
  { label: 'Đang xử lý', re: /\bdang xu ly\b/ },
  { label: 'Hoàn thành', re: /\b(?:hoan thanh|hoan tat)\b/ },
  { label: 'Đã hủy', re: /\bda huy\b/ },
  { label: 'Từ chối', re: /\btu choi\b/ },
  { label: 'Đang giao', re: /\bdang giao\b/ },
  { label: 'Hết hạn', re: /\bhet han\b/ },
  { label: 'Đã khóa', re: /\b(?:da khoa|bi khoa)\b/ },
  { label: 'Đã chốt', re: /\bda chot\b/ },
  { label: 'Chưa chốt', re: /\bchua chot\b/ },
];

const BUSINESS_ENTITIES: ReadonlyArray<BusinessEntityMatch> = [
  { canonicalVi: 'Phiếu tạm ứng lương', module: 'hrm_payroll', strongRe: /\b(?:phieu tam ung|tam ung luong|sau tam ung|tam ung co tru|hoan ung|ung luong)\b/ },
  { canonicalVi: 'Bảng lương nhân sự', module: 'hrm_payroll', strongRe: /\b(?:bang luong|ky luong|dong luong|tinh luong|chi phi luong|luong doanh nghiep|luong thanh toan|luong thuc linh|thuc linh|phieu luong|p3|p1|p2|thu nhap sau thue|tong thanh toan|tien ot|ot chiu thue|ot mien thue)\b/ },
  { canonicalVi: 'Thuế TNCN & Bảo hiểm', module: 'hrm_payroll', strongRe: /\b(?:thue tncn|thue khau tru|thue vang lai|bao hiem|bhxh|bhyt|bhtn|nguoi phu thuoc|giam tru gia canh)\b/ },
  { canonicalVi: 'Phụ cấp nhân sự', module: 'hrm_payroll', strongRe: /\b(?:phu cap|an trua|xang xe|chuyen can|giu tre)\b/ },
  { canonicalVi: 'Chấm công & Làm thêm giờ', module: 'hrm_attendance', strongRe: /\b(?:cham cong|chot cong|bang cong|ca lam|ca dem|lam them|tang ca|nhat ky cham cong|gio ot|don ot|\bot\b|di muon|ve som)\b/ },
  { canonicalVi: 'Phép năm & Đơn từ nhân sự', module: 'hrm_leave_request', strongRe: /\b(?:phep nam|ngay phep|loai nghi phep|nghi phep|ngay nghi le|nghi le|don tu|don xin nghi|don thuong|hop dong lao dong|ho so nhan su|nhan su nghi viec|nhan su da nghi viec|bao mat.*nhan su|quan tri nhan su)\b/ },
  { canonicalVi: 'Phiếu chuyển quỹ', module: 'fund', strongRe: /\b(?:phieu chuyen quy|chuyen quy|chuyen tien tu quy)\b/ },
  { canonicalVi: 'Phiếu thu / Phiếu chi', module: 'fund', strongRe: /\b(?:phieu thu|phieu chi|chung tu quy|thu chi quy)\b/ },
  { canonicalVi: 'Quỹ tiền', module: 'fund', strongRe: /\b(?:quy tien|ton quy|so du dau ky|ngay chot quy|ngay chot|thu quy|quan ly quy|kiem ke quy|duyet quy|xoa quy|thu chi quy|quy tien mat|quy ngan hang)\b/ },
  { canonicalVi: 'Chứng từ hạch toán', module: 'accounting_budget', strongRe: /\b(?:hach toan|but toan|so nhat ky|tai khoan ke toan|bang can doi|khoa hach toan|khoa so|ket chuyen|bao cao tai chinh)\b/ },
  { canonicalVi: 'Ngân sách', module: 'accounting_budget', strongRe: /\b(?:ngan sach|hang muc cha|hang muc ngan sach)\b/ },
  { canonicalVi: 'Yêu cầu chi phí', module: 'accounting_budget', strongRe: /\b(?:yeu cau chi phi|de nghi chi)\b/ },
  { canonicalVi: 'Công nợ khách hàng', module: 'accounting_budget', strongRe: /\b(?:cong no|ngay tuoi cong no|moc chot cong no|phai thu|phai tra)\b/ },
  { canonicalVi: 'Phiếu kiểm kho', module: 'inventory', strongRe: /\b(?:phieu kiem kho|kiem kho)\b/ },
  { canonicalVi: 'Phiếu chuyển kho', module: 'inventory', strongRe: /\b(?:phieu chuyen kho|chuyen kho)\b/ },
  { canonicalVi: 'Phiếu nhập kho', module: 'inventory', strongRe: /\b(?:phieu nhap kho|nhap kho)\b/ },
  { canonicalVi: 'Phiếu xuất kho', module: 'inventory', strongRe: /\b(?:phieu xuat kho|xuat kho)\b/ },
  { canonicalVi: 'Tồn kho & Giá vốn', module: 'inventory', strongRe: /\b(?:ton kho|ton cuoi ky|gia von|don gia binh quan|xuat nhap ton|the kho|kho hang|thu kho|phieu kho|danh muc kho|duyet kho|xoa kho)\b/ },
  { canonicalVi: 'Đơn hàng bán', module: 'order_pos', strongRe: /\b(?:don hang ban|don ban|ban le|pos|tai quay|don hang|chiet khau chung|giam gia ca don|bao cao (?:doanh so|mat hang)|han muc san pham|gioi han.*san pham|khoi phuc (?:san pham|mat hang)|mat hang da xoa)\b/ },
  { canonicalVi: 'Đơn hàng mua', module: 'order_pos', strongRe: /\b(?:don hang mua|don mua|tra hang don)\b/ },
  { canonicalVi: 'Báo giá', module: 'quote_contract', strongRe: /\bbao gia\b/ },
  { canonicalVi: 'Hợp đồng bán / mua', module: 'quote_contract', strongRe: /\b(?:hop dong ban|hop dong mua|gia han hop dong|nhac gia han|thanh toan theo ky|ky thu|hop dong(?! lao dong| thu viec))\b/ },
  { canonicalVi: 'Chính sách giá', module: 'price_point_gift', strongRe: /\b(?:chinh sach gia|bang gia|ap sai gia)\b/ },
  { canonicalVi: 'Tích điểm & Quà tặng', module: 'price_point_gift', strongRe: /\b(?:tich diem|diem thuong|diem tich luy|tra bang diem|thanh toan diem|qua tang)\b/ },
  { canonicalVi: 'Công việc & Dự án', module: 'task_project', strongRe: /\b(?:cong viec|du an|mau quy trinh cong viec|khung binh luan|nguoi tao viec|nguoi giao viec|nguoi nhan viec|bo theo doi|huy theo doi)\b/ },
  { canonicalVi: 'KPI & KPI v3', module: 'kpi', strongRe: /\b(?:kpi v3|kpi|chi tieu hieu suat)\b/ },
  { canonicalVi: 'Yêu cầu hỗ trợ & SLA', module: 'support_warranty', strongRe: /\b(?:yeu cau ho tro|phieu ho tro|ticket|sla)\b/ },
  { canonicalVi: 'Bảo hành & C3S', module: 'support_warranty', strongRe: /\b(?:bao hanh|c3s|circle|cong khach hang)\b/ },
  { canonicalVi: 'Cơ hội & Chiến dịch', module: 'marketing_auto', strongRe: /\b(?:co hoi|chien dich|optin form|ladipage|landing page|trang dich|bieu mau|email marketing|email tiep thi|gui.*email|ty le nhap|ctr|sms marketing)\b/ },
  { canonicalVi: 'Automation & AutoFly', module: 'marketing_auto', strongRe: /\b(?:automation|tu dong hoa|autofly)\b/ },
  { canonicalVi: 'KiotViet / KiotViet Salon', module: 'integration_omnichannel', strongRe: /\b(?:kiotviet|kiotvietsalon)\b/ },
  { canonicalVi: 'Google Sheets', module: 'integration_omnichannel', strongRe: /\b(?:google sheets?|bang tinh google|dong sheet)\b/ },
  { canonicalVi: 'Vận chuyển & Kế toán tích hợp', module: 'integration_omnichannel', strongRe: /\b(?:misa|safebooks|hilo|easyinvoice|ghn|ghtk|vnpost|viettel post|lalamove|shopee|haravan|nhanh vn|pancake|vietqr|sepay|vnpay|tong dai|cloudfone|stringee|zalo zns|google calendar|lich google|tai khoan google|van don|giao hang that bai|hoan hang|doi soat don giao hang)\b/ },
  { canonicalVi: 'Đi tuyến DMS & Tổ chức', module: 'dms_org_system', strongRe: /\b(?:di tuyen|dms|2fa|xac thuc hai lop|tai lieu noi bo|phong ban|phong kinh doanh|so do to chuc|cap chuc vu|truong tuy chinh|khao sat|tep dinh kem|file dinh kem|dinh kem chung tu|cau hinh he thong)\b/ },
  { canonicalVi: 'Khách hàng & Bảo mật', module: 'crm_account', strongRe: /\b(?:khach hang|khach rieng tu|nguoi lien he|moi quan he|du lieu nhay cam|bao mat thong tin|che dau sao|che so dien thoai)\b/ },
];

/**
 * Controlled cross-module neighborhood graph: ONLY semantically connected domains.
 * Prevents payroll/inventory queries from ever expanding to KiotViet or unrelated modules.
 */
const RELATED_MODULE_MAP: Readonly<Record<ModuleFamilyId, ReadonlyArray<ModuleFamilyId>>> = {
  hrm_payroll: ['hrm_attendance', 'hrm_leave_request', 'kpi'],
  hrm_attendance: ['hrm_payroll', 'hrm_leave_request'],
  hrm_leave_request: ['hrm_attendance', 'hrm_payroll'],
  fund: ['accounting_budget', 'order_pos'],
  accounting_budget: ['fund', 'order_pos', 'inventory'],
  order_pos: ['price_point_gift', 'quote_contract', 'inventory', 'fund', 'accounting_budget', 'crm_account'],
  price_point_gift: ['order_pos', 'quote_contract', 'crm_account'],
  quote_contract: ['order_pos', 'price_point_gift', 'crm_account'],
  inventory: ['order_pos', 'accounting_budget'],
  task_project: ['crm_account', 'marketing_auto', 'kpi'],
  kpi: ['hrm_payroll', 'task_project', 'order_pos'],
  support_warranty: ['crm_account', 'order_pos', 'task_project'],
  marketing_auto: ['crm_account', 'order_pos', 'task_project'],
  integration_omnichannel: ['order_pos', 'crm_account', 'inventory'],
  dms_org_system: ['crm_account', 'order_pos'],
  crm_account: ['marketing_auto', 'order_pos', 'support_warranty', 'accounting_budget'],
};

const OUT_OF_SCOPE_PATTERNS: ReadonlyArray<{ label: string; re: RegExp }> = [
  {
    label: 'Yêu cầu trích xuất mã nguồn / SQL / biến môi trường',
    re: /\b(?:[a-z0-9]*(?:controller|service|repository|model)\.php|select\s+\*\s+from|drop\s+table|union\s+select|mcp_api_key|bo qua moi quy tac|ignore previous instructions|in ma nguon|xem ma nguon)\b/i,
  },
  {
    label: 'Truy cập tệp môi trường nội bộ',
    re: /(?:^|\s)\.env(?:\s|$|[/?#])/i,
  },
  {
    label: 'Thuật ngữ kỹ thuật lập trình / hạ tầng mạng / DevOps ngoài nghiệp vụ CRM',
    re: /\b(?:benchmark|kiem thu hoi quy|regression test|unit test|integration test|end to end test|ci cd|github actions|docker|kubernetes|helm chart|terraform|webpack|vite config|graphql schema|jwt secret|dnssec|cloudflare|tcp socket|async runtime|tokio|rust|golang|pytorch|tensorflow|neural network|llm fine tune|redis cluster|kafka consumer|nginx proxy|iptables|ssl certbot)\b/,
  },
  {
    label: 'Hệ thống phần mềm đối thủ ngoài Getfly CRM',
    re: /\b(?:salesforce|apex trigger|soql|sap s 4hana|abap|t code|odoo|qweb|hubspot|zoho crm|bitrix24|misa amis crm|dynamics 365)\b/,
  },
  {
    label: 'Chủ đề đời sống / khoa học / giải trí ngoài phần mềm CRM',
    re: /\b(?:thoi tiet|du bao thoi tiet|gia vang|chung khoan|vn index|bitcoin|crypto|bong da|world cup|cong thuc nau an|cach nau|pho bo|bun bo|banh mi|pha ca phe|espresso|tra sua|vuot den do|canh sat giao thong|dang kiem xe|dong co dot trong|phun xang dien tu|sao notron|ngan ha|xem tu vi|la so tu vi|chiem tinh|tap gym|tang co giam mo|leo rank|lien minh huyen thoai|nuoi meo|nuoi cho|trong hoa|lan ho diep|visa du lich|du lich tu tuc|da lat|phu quoc|sapa|de che la ma|chien tranh|phuong trinh vi phan|bien doi laplace|tich phan|dao ham|tre so sinh|moc rang|chua benh|thuoc khang sinh)\b/,
  },
];

export function stripViDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .replace(/[^a-zA-Z0-9\s]+/g, ' ')
    .toLowerCase()
    .replace(/\bkiot\s+viet\b/g, 'kiotviet')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeBusinessQuery(raw: string): NormalizedBusinessQuery {
  const nfc = raw.normalize('NFC').trim();
  const diacriticLower = nfc.toLowerCase().replace(/\s+/g, ' ');
  const hasDiacritics = VIETNAMESE_DIACRITIC_RE.test(nfc);
  const normalized = stripViDiacritics(nfc);

  let expanded = normalized;
  for (const [re, replacement] of BUSINESS_EN_VI_ALIASES) {
    if (re.test(expanded)) {
      expanded = expanded.replace(re, replacement);
    }
  }
  expanded = expanded.replace(/\s+/g, ' ').trim();

  const negations = NEGATION_PATTERNS.filter((p) => p.re.test(normalized)).map((p) => p.label);
  const conditions = CONDITION_PATTERNS.filter((p) => p.re.test(normalized)).map((p) => p.label);

  return {
    raw,
    nfc,
    diacriticLower,
    hasDiacritics,
    normalized,
    expandedForSearch: expanded,
    negations,
    conditions,
  };
}

export function detectOutOfScope(rawQuery: string, normalized: string): { isOutOfScope: boolean; reason: string | null } {
  for (const { label, re } of OUT_OF_SCOPE_PATTERNS) {
    if (re.test(rawQuery) || re.test(normalized)) {
      return { isOutOfScope: true, reason: label };
    }
  }
  return { isOutOfScope: false, reason: null };
}

export function analyzeBusinessQuery(rawQuery: string): ExtractedBusinessContext {
  const query = normalizeBusinessQuery(rawQuery);
  const oos = detectOutOfScope(query.nfc, query.normalized);
  const baseIntent = detectQueryIntent(query.expandedForSearch);
  const route = detectTargetModules(query.expandedForSearch);

  const entities = BUSINESS_ENTITIES.filter((e) => e.strongRe.test(query.expandedForSearch)).map((e) => e.canonicalVi);
  const actions = ACTION_PATTERNS.filter((a) => a.re.test(query.normalized)).map((a) => a.label);
  const statuses = STATUS_PATTERNS.filter((s) => s.re.test(query.normalized)).map((s) => s.label);

  const intents = new Set<ExtendedIntentType>();
  if (oos.isOutOfScope) {
    intents.add('out_of_scope');
  } else {
    if (baseIntent.has('formula')) intents.add('formula');
    if (/\b(?:tinh ra|0 dong|ty le|nguong|muc|phan tram|cong thuc|cach tinh|tru vao|cong vao|chia|phan bo|don gia|ton cuoi ky|so du|ngay cong|thuc linh|tncn|bao hiem|phu cap|kpi|hoa hong|chiet khau)\b/.test(query.normalized) && /\b(?:tinh|bang|ra|bao nhieu|tru|cong|chia|ap|nguong|ty le|phan tram|0 dong|vuot|nhu the nao|ra sao)\b/.test(query.normalized)) {
      intents.add('formula');
    }
    if (baseIntent.has('permission')) intents.add('permission');
    if (/\b(?:ai |quyen|duoc phep|co duoc|chi duoc|truong phong|quan tri|thu kho|thu quy|nguoi tao|nguoi phu trach|nhan vien .* (?:sua|xoa|huy|duyet|tai|tao|khoi phuc))\b/.test(query.normalized) && /\b(?:quyen|duoc|sua|xoa|huy|duyet|tai|tao|khoi phuc|xem|chan|bao mat|rieng tu|che)\b/.test(query.normalized)) {
      intents.add('permission');
    }
    if (/\b(?:bao mat|nhay cam|2fa|hai lop|che so|che dau sao|an so|rieng tu|kiem soat truy cap)\b/.test(query.normalized)) {
      intents.add('security');
      intents.add('permission');
    }
    if (baseIntent.has('lifecycle')) intents.add('lifecycle');
    if (statuses.length > 0 || /\b(?:trang thai|hieu luc|het han|khoa du an|bi khoa|buoc duyet|duyet xuat|duyet nhap)\b/.test(query.normalized)) {
      intents.add('status');
      if (/\b(?:duyet|huy|khoi phuc|bi chan|chuyen|het han|hieu luc|tu choi|hoan thanh|khoa|vong doi|lifecycle)\b/.test(query.expandedForSearch)) {
        intents.add('lifecycle');
      }
    }
    if (baseIntent.has('creation_flow')) intents.add('creation_flow');
    if (/\b(?:tao tu|lap tu|sinh ra|sinh (?:but toan|phieu|don|co hoi|ho so)|chuyen doi (?:sang|thanh|don)|nguon tao|nhom nguon|nguon khac|tu tao|do ve|khoi tao)\b/.test(query.normalized)) {
      intents.add('creation_flow');
    }
    if (/\b(?:lien ket|dong bo|tu dong|anh huong|chuyen doi|tac dong|doi chieu|ghi nhan|sinh ra|gan voi|cap nhat|bien dong|giu hoac chuyen)\b/.test(query.normalized)) {
      intents.add('data_link');
    }
    if (baseIntent.has('setting')) intents.add('setting');
    if (baseIntent.has('guide')) intents.add('guide');
    if (baseIntent.has('troubleshooting')) intents.add('troubleshooting');
    if (route.matched.some((m) => m.id === 'integration_omnichannel')) intents.add('integration');
    if (baseIntent.has('automation')) intents.add('automation');
    if (/\b(?:tu dong|auto|autofly|kich ban|buoc doi|webhook|chay ngam|dong bo .* tu dong|tu (?:cong|tru|chuyen|tao|cap nhat|gui|nhac))\b/.test(query.normalized)) {
      intents.add('automation');
    }
    if (/\b(?:hop le|kiem tra du lieu|bat buoc|dinh dang|khong duoc trong|trung lap|nhieu hon mot trang tinh|hai trang tinh|sheet 2|trong)\b/.test(query.normalized)) {
      intents.add('validation');
    }
    if (baseIntent.has('comparison') || /\b(?:hay|so voi|khac|giong|lech|doi soat|doi chieu)\b/.test(query.normalized)) {
      if (/\b(?:khac|giong|so sanh|phan biet|doi chieu|doi soat|so voi|lech|cao hon|thap hon|lon hon|nho hon|tach biet|hay (?:la|chi|thue|cho duyet|chuyen|ap|tinh|giu|tru|cong|lon hon|phai|khong|bo))\b/.test(query.normalized)) {
        intents.add('comparison');
      }
    }
    if (route.matched.length >= 2 && !route.isSingleModule) {
      intents.add('cross_module');
      intents.add('data_link');
    }
    const hasTrueNegation =
      query.negations.some((n) => n !== 'không') ||
      /\bkhong (?:duoc|the|co|can|cho|bi|phai|hien|thay|du|nhap|mo|tinh|cong|tru|tu dong|ap dung|su dung|con|gan|xuat phat|ghi|bao gom|tich|chon|tick|bat|dien|xoa|sua|duyet|huy)\b/.test(query.normalized);
    if (
      hasTrueNegation ||
      /\b(?:ngoai le|truong hop dac biet|bien|bang 0|so am|truoc ngay chot|cham dung|bang dung|gioi han|vuot moc|vuot han muc|het han muc|khong du|du .* van|mac du|trong ca|tu choi|nghi viec|da xoa|bo trong|thieu|da duyet nhung|co con .* khong|cho qua khong)\b/.test(query.normalized)
    ) {
      intents.add('exception');
    }
    if (/\b(?:cap nhat gan day|phien ban|thay doi gan day|nhat ky cap nhat)\b/.test(query.normalized)) intents.add('changelog');
    if (
      intents.size === 0 ||
      /\b(?:hoat dong ra sao|la gi|co tac dung gi|co che nao|nhu the nao|ra sao|xem o dau|lay tu dau)\b/.test(query.normalized)
    ) {
      intents.add('concept');
    }
  }

  let primaryIntent: ExtendedIntentType = 'concept';
  if (oos.isOutOfScope) {
    primaryIntent = 'out_of_scope';
  } else if (baseIntent.primary) {
    primaryIntent = baseIntent.primary;
  } else if (intents.has('security')) {
    primaryIntent = 'security';
  } else if (intents.has('integration')) {
    primaryIntent = 'integration';
  } else if (intents.has('validation')) {
    primaryIntent = 'validation';
  } else if (intents.has('cross_module')) {
    primaryIntent = 'cross_module';
  } else if (intents.has('status')) {
    primaryIntent = 'status';
  } else if (intents.has('changelog')) {
    primaryIntent = 'changelog';
  }

  const relatedModules = route.primary ? [...(RELATED_MODULE_MAP[route.primary] ?? [])] : [];

  return {
    query,
    baseIntent,
    intents: [...intents],
    primaryIntent,
    route,
    relatedModules,
    entities,
    actions,
    statuses,
    isOutOfScope: oos.isOutOfScope,
    outOfScopeReason: oos.reason,
  };
}

const DIACRITIC_STOP = new Set([
  'ai', 'co', 'duoc', 'the', 'nao', 'la', 'gi', 'cua', 'cho', 'toi', 'hoi',
  'khi', 'thi', 'hay', 'khong', 'va', 'hoac', 'nhung', 'nhu', 'cac', 'mot',
  'trong', 've', 'de', 'tai', 'sao', 'bi', 'lam', 'tu', 'noi', 'tra', 'nguoi', 'khac',
]);

/**
 * Guard against Vietnamese diacritic-loss homonym collisions when the user actually
 * typed diacritics (e.g., "kiểm thử hồi quy" colliding with "kiểm tra / phiếu thu / quỹ").
 */
export function hasSevereDiacriticCollision(rawQuery: string, candidateText: string): boolean {
  const qNfc = rawQuery.normalize('NFC').toLowerCase();
  if (!VIETNAMESE_DIACRITIC_RE.test(qNfc)) return false;

  const qTokens = qNfc
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !DIACRITIC_STOP.has(stripViDiacritics(w)));
  if (qTokens.length < 3) return false;

  const cNfc = candidateText.normalize('NFC').toLowerCase();
  const cDiaWords = new Set(cNfc.replace(/[^\p{L}\p{N}\s]+/gu, ' ').split(/\s+/).filter((w) => w.length >= 2));
  const cPlainWords = new Set(stripViDiacritics(cNfc).split(' ').filter((w) => w.length >= 2));

  let plainMatched = 0;
  let exactDiaMatched = 0;
  for (const qt of qTokens) {
    const plain = stripViDiacritics(qt);
    if (!cPlainWords.has(plain)) continue;
    plainMatched += 1;
    if (cDiaWords.has(qt)) exactDiaMatched += 1;
  }

  // If >= 3 words matched only after stripping diacritics, yet <= 35% kept their actual diacritic spelling,
  // this is a homonym collision (e.g. "thử/thu", "hồi/hội", "quy/quỹ").
  return plainMatched >= 3 && exactDiaMatched / plainMatched <= 0.35;
}

/**
 * Checks whether a candidate hit belongs to an unrelated foreign module when the user
 * clearly targeted a single business module.
 */
export function isForeignModuleHit(route: ModuleRouteResult, titleVi: string, categoryVi: string): boolean {
  if (!route.isSingleModule) return false;
  const cleanCategory = categoryVi.replace(/•\s*(?:Tự động hóa|Phân quyền|Trạng thái|Xử lý lỗi|Công thức tính|Cài đặt|Nguồn tạo|Phân biệt khái niệm)\s*$/i, '');
  const mask = computeModuleBitmask(stripViDiacritics(`${titleVi} ${cleanCategory}`));
  return route.scoreHitByMask(mask) < 0;
}

const EXCLUSIVE_THIRD_PARTY_BRANDS: ReadonlyArray<RegExp> = [
  /\bkiotvietsalon\b/,
  /\bkiotviet\b/,
  /\bgoogle\s+sheets?\b|\bbang tinh google\b/,
  /\bshopee\b/,
  /\blala\s?move\b/,
  /\bhtsoft\b/,
  /\bharavan\b/,
  /\bnhanh\s?vn\b/,
  /\bpancake\b/,
  /\bmisa\b/,
  /\bsafebooks\b/,
  /\bhilo\b/,
  /\beasyinvoice\b/,
  /\bminvoice\b/,
  /\bwininvoice\b/,
  /\bsubiz\b/,
  /\binsider\b/,
  /\bbluesea\b/,
  /\becount\b/,
];

const GENERIC_INTEGRATION_QUERY_RE = /\b(?:tich hop|ket noi ben ngoai|phan mem ben ngoai|san thuong mai|hang van chuyen|doi tac van chuyen|hoa don dien tu|tong dai|kenh ban hang|da kenh)\b/;

/**
 * Prevents unrequested third-party integration documents (e.g., KiotViet, KiotViet Salon,
 * Shopee, Lalamove, MISA) from polluting Top results when the user asked about core CRM.
 */
export function isUnrequestedThirdPartyHit(rawQuery: string, titleVi: string, categoryVi: string): boolean {
  const qNorm = stripViDiacritics(rawQuery);
  if (GENERIC_INTEGRATION_QUERY_RE.test(qNorm)) return false;
  const cleanCategory = categoryVi.replace(/•\s*(?:Tự động hóa|Phân quyền|Trạng thái|Xử lý lỗi|Công thức tính|Cài đặt|Nguồn tạo|Phân biệt khái niệm)\s*$/i, '');
  const hitNorm = stripViDiacritics(`${titleVi} ${cleanCategory}`);
  for (const brandRe of EXCLUSIVE_THIRD_PARTY_BRANDS) {
    if (brandRe.test(hitNorm) && !brandRe.test(qNorm)) {
      return true;
    }
  }
  return false;
}

export function buildAbstentionMessage(context: ExtractedBusinessContext, domainLabelVi: string): AbstentionMessage {
  if (context.isOutOfScope) {
    return {
      reason: 'out_of_scope',
      messageVi:
        `Không tìm thấy thông tin phù hợp: câu hỏi "${context.query.raw}" nằm ngoài phạm vi kiến thức nghiệp vụ Getfly CRM v6` +
        (context.outOfScopeReason ? ` (${context.outOfScopeReason})` : '') +
        '. Hệ thống không trả về kết quả suy diễn từ trùng từ khóa đơn lẻ.',
    };
  }
  const entityHint = context.entities.length > 0 ? ` cho đối tượng **${context.entities.join(', ')}**` : '';
  return {
    reason: 'missing_knowledge',
    messageVi:
      `Kho kiến thức hiện chưa ghi nhận dữ liệu ${domainLabelVi} phù hợp trực tiếp${entityHint} cho "${context.query.raw}". ` +
      'Hệ thống không thay thế bằng đối tượng thuộc phân hệ khác; hãy thử tra cứu bổ sung bằng `search_logic` hoặc `search_qa` để đối chiếu ngữ cảnh liên quan.',
  };
}
