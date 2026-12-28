import { businessText,externalPurpose } from './business-focus.js';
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
import {
  classifyDomainScope,
  getCorpusVocabulary,
  type DomainClassificationResult,
  type DomainScope,
} from './domain-classifier.js';

export type { DomainClassificationResult, DomainScope };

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

export type ChannelType =
  | 'export_excel'
  | 'import_excel'
  | 'pdf_print'
  | 'open_api'
  | 'mobile'
  | 'autofly'
  | 'report'
  | 'dashboard'
  | 'webhook'
  | 'email_channel';

export type QuestionFormType =
  | 'yes_no'
  | 'formula'
  | 'permission'
  | 'troubleshooting'
  | 'lifecycle'
  | 'where_config'
  | 'comparison'
  | 'general';

export type OperationFacet =
  | 'create'
  | 'edit_clear'
  | 'filter_search'
  | 'report_kpi'
  | 'self_claim'
  | 'template'
  | 'field_constraint';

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
  channels: ChannelType[];
  operationFacets: OperationFacet[];
  questionForm: QuestionFormType;
  domain: DomainClassificationResult;
  domainScope: DomainScope;
  isMcpQualityMeta: boolean;
  isOutOfScope: boolean;
  outOfScopeReason: string | null;
}

export type AbstentionReason =
  | 'out_of_scope'
  | 'unsupported_version'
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
  [/\bopening\s+balance\b/g, 'so du dau ky'],
  [/\baccounts?\s+receivable\b/g, 'cong no phai thu'],
  [/\baccounts?\s+payable\b/g, 'cong no phai tra'],
  [/\bstock\s+transfer(?:\s+voucher)?\b/g, 'phieu chuyen kho'],
  [/\bstock\s+in(?:\s+voucher)?\b/g, 'phieu nhap kho'],
  [/\bstock\s+out(?:\s+voucher)?\b/g, 'phieu xuat kho'],
  [/\bstock\s+deduction\b/g, 'tru ton kho xuat kho'],
  [/\bstocktake\b/g, 'phieu kiem kho'],
  [/\bcash\s+receipt\b/g, 'phieu thu tien mat'],
  [/\bretail\s+sales?\b/g, 'don hang ban le pos'],
  [/\bfund\s+transfer(?:\s+voucher)?\b/g, 'phieu chuyen quy'],
  [/\bfund\s+receipt(?:\s+voucher)?\b/g, 'phieu thu quy'],
  [/\bfund\s+payment(?:\s+voucher)?\b/g, 'phieu chi quy'],
  [/\bcost\s+request\b/g, 'yeu cau chi phi'],
  [/\bsales?\s+order\b/g, 'don hang ban'],
  [/\bpurchase\s+order\b/g, 'don hang mua'],
  [/\bretail\b/g, 'ban le'],
  [/\bstock\b/g, 'ton kho'],
  [/\bcash\b/g, 'tien mat'],
  [/\breceipt\b/g, 'phieu thu'],
  [/\breconciliation\b/g, 'doi soat'],
  [/\binvoice\b/g, 'hoa don'],
  [/\bcancel(?:led|lation)?\b/g, 'huy'],
  [/\bdelete\b/g, 'xoa'],
  [/\bimpact\b/g, 'tac dong anh huong'],
  [/\bmerge\b/g, 'gop trung'],
  [/\bsupport\s+ticket\b/g, 'yeu cau ho tro'],
  [/\bwarranty(?:\s+ticket)?\b/g, 'bao hanh'],
  [/\bresignation(?:\s+ticket)?\b/g, 'don nghi viec'],
  [/\bwithholding\s+tax\b/g, 'thue khau tru vang lai'],
  [/\bcustom\s+fields?\b/g, 'truong tuy chinh'],
  [/\bcross\s+module\b/g, 'lien phan he'],
  [/\bclosing\s+period\b/g, 'ky chot cong'],
  [/\btimekeeping\b/g, 'cham cong'],
  [/\battendance\b/g, 'cham cong'],
  [/\bbefore\s+tax\b/g, 'truoc thue'],
  [/\bafter\s+tax\b/g, 'sau thue'],
  [/\brefund\s+month\b/g, 'thang hoan ung'],
  [/\bdelivery\s+status\b/g, 'trang thai gui'],
  [/\bdata\s+sources?\b/g, 'du lieu nguon'],
  [/\bcall\s+center\b/g, 'tong dai'],
  [/\bsocial\s+crm\b/g, 'social crm mang xa hoi'],
  [/\buser\s+mapping\s+list\b/g, 'danh sach nhan vien dong bo'],
  [/\buser\s+mapping\b/g, 'nhan vien dong bo'],
  [/\bcustomer\s+profile\b/g, 'ho so khach hang'],
  [/\bdiscount\b/g, 'chiet khau'],
  [/\bformula\b/g, 'cong thuc'],
  [/\blifecycle\b/g, 'vong doi trang thai'],
  [/\b(?:states?|stages?)\b/g, 'trang thai'],
  [/\bpayroll\b/g, 'bang luong'],
  [/\binventory\b/g, 'kho hang ton kho'],
  [/\bquote\b/g, 'bao gia'],
  [/\bcontract\b/g, 'hop dong'],
  [/\borders?\b/g, 'don hang'],
  [/\btasks?\b/g, 'cong viec'],
  [/\bproject\b/g, 'du an'],
  [/\bcampaign\b/g, 'chien dich'],
  [/\bopportunity\b/g, 'co hoi'],
  [/\bcustomers?\b/g, 'khach hang'],
  [/\bproducts?\b/g, 'san pham'],
  [/\bpayments?\b/g, 'thanh toan'],
  [/\breports?\b/g, 'bao cao'],
  [/\bintegration\b/g, 'tich hop'],
  [/\bomnichannel\b/g, 'da kenh'],
  [/\bconversation\b/g, 'hoi thoai'],
  [/\bsync\b/g, 'dong bo'],
  [/\bcompleted\b/g, 'hoan thanh'],
  [/\bediting\b/g, 'sua'],
  [/\bsave\s+error\b/g, 'loi luu'],
  [/\berror\b/g, 'loi'],
  [/\bempty\b/g, 'trong'],
  [/\bdetail\b/g, 'chi tiet'],
  [/\bsent\b/g, 'da gui'],
  [/\bopened\b/g, 'da mo'],
  [/\bclicked\b/g, 'da nhap'],
  [/\bbounced\b/g, 'gui loi'],
  [/\blink\s+to\b/g, 'lien ket'],
  [/\bdeduction\b/g, 'khau tru'],
  [/\bapproval\b/g, 'duyet'],
  [/\btroubleshooting\b/g, 'xu ly loi'],
  [/\bpermission\b/g, 'phan quyen'],
  [/\bhrm\b/g, 'nhan su'],
  [/\bauto\s?fly\b/g, 'autofly'],
  [/\bkiot\s+viet\b/g, 'kiotviet'],
  [/\bgg\s+sheets?\b/g, 'google sheet'],
  [/\bgoogle\s+spreadsheets?\b/g, 'google sheet'],
  [/\bsdt\b/g, 'so dien thoai'],
  [/\bmst\b/g, 'ma so thue'],
  [/\bcskh\b/g, 'cham soc khach hang'],
  [/\bxnt\b/g, 'xuat nhap ton'],
  [/\bnv\b/g, 'nhan vien'],
  [/\bkh\b/g, 'khach hang'],
  [/\bgia von\b/g, 'gia von binh quan gia quyen xuat nhap ton'],
  [/\bthuc linh\b/g, 'thuc linh thu nhap sau thue tong thanh toan'],
  [/\btao viec\b/g, 'tao cong viec'],
  [/\bnguoi nhan viec\b/g, 'nguoi thuc hien cong viec'],
  [/\bchua phan cong\b/g, 'chua co nguoi thuc hien chua giao'],
  [/\bchua co nguoi nhan\b/g, 'chua co nguoi thuc hien chua giao'],
  [/\bkhong giao viec cho ai\b/g, 'chua co nguoi thuc hien tao cong viec'],
  [/\bbo trong nguoi nhan viec\b/g, 'chua co nguoi thuc hien tao cong viec'],
  [/\bkhong chon nhan vien\b/g, 'chua co nguoi thuc hien khong chon nguoi'],
  [/\bkhong co nguoi phu trach\b(?=(?:.*cong viec)|$)/g, 'khong co nguoi phu trach chua co nguoi thuc hien'],
  [/\bcong viec\b([^.?!]{0,60})\bnguoi phu trach\b/g, 'cong viec$1nguoi phu trach nguoi thuc hien'],
  [/\blay du lieu tu dau\b/g, 'lay du lieu so lieu tu dau'],
  [/\bnhanh hoi tu\b/g, 'nhanh hoi tu hai duong noi hoi tu'],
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
  { label: 'lưu', re: /\b(?:luu|ghi nhan|ghi lai)\b/ },
  { label: 'tạo mới', re: /\b(?:tao|them moi|lap|khoi tao)\b/ },
  { label: 'chỉnh sửa', re: /\b(?:sua|chinh sua|cap nhat|doi)\b/ },
  { label: 'xóa', re: /\b(?:xoa|go bo)\b/ },
  { label: 'duyệt', re: /\b(?:duyet|phe duyet)\b/ },
  { label: 'hủy', re: /\b(?:huy|tu choi)\b/ },
  { label: 'khôi phục', re: /\bkhoi phuc\b/ },
  { label: 'tính toán', re: /\b(?:tinh|cong thuc|tru di|cong them|chia cho)\b/ },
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
  { canonicalVi: 'Google Translate', module: 'integration_omnichannel', strongRe: /\b(?:google translate|dich tu dong)\b/ },
  { canonicalVi: 'Vận chuyển & Kế toán tích hợp', module: 'integration_omnichannel', strongRe: /\b(?:misa|safebooks|hilo|easyinvoice|ghn|giao hang nhanh|ghtk|vnpost|viettel post|lalamove|ahamove|ems|nhat tin|spx|ship60|j t express|jt express|giao van|hang giao van|don vi van chuyen|shopee|haravan|nhanh vn|pancake|vietqr|sepay|vnpay|tong dai|cloudfone|stringee|zalo zns|google calendar|lich google|tai khoan google|van don|giao hang that bai|hoan hang|doi soat don giao hang|social crm|mang xa hoi|da kenh)\b/ },
  { canonicalVi: 'Đi tuyến DMS & Tổ chức', module: 'dms_org_system', strongRe: /\b(?:di tuyen|dms|2fa|xac thuc hai lop|tai lieu noi bo|phong ban|phong kinh doanh|so do to chuc|cap chuc vu|truong tuy chinh|khao sat|tep dinh kem|file dinh kem|dinh kem chung tu|cau hinh he thong)\b/ },
  { canonicalVi: 'Khách hàng & Bảo mật', module: 'crm_account', strongRe: /\b(?:khach hang|khach rieng tu|nguoi lien he|moi quan he|du lieu nhay cam|bao mat thong tin|che dau sao|che so dien thoai|an so dien thoai|bi an so dien thoai|an email|che email)\b/ },
];

const CHANNEL_PATTERNS: ReadonlyArray<{ type: ChannelType; re: RegExp }> = [
  { type: 'export_excel', re: /\b(?:xuat excel|export excel|tai file excel|xuat file excel|xuat tep excel|file excel xuat)\b/ },
  { type: 'import_excel', re: /\b(?:nhap excel|import excel|nhap tep excel|upload.*excel|tai len.*excel)\b/ },
  { type: 'pdf_print', re: /\b(?:mau in|in pdf|xuat pdf|bien tron|in phieu|in don)\b/ },
  { type: 'open_api', re: /\b(?:open api|api getfly|rest api|goi api|api key)\b/ },
  { type: 'mobile', re: /\b(?:app mobile|ung dung di dong|dien thoai di dong|mobile app)\b/ },
  { type: 'autofly', re: /\b(?:autofly)\b/ },
  { type: 'report', re: /\b(?:bao cao|thong ke)\b/ },
  { type: 'dashboard', re: /\b(?:dashboard|bang dieu khien)\b/ },
  { type: 'webhook', re: /\b(?:webhook)\b/ },
  { type: 'email_channel', re: /\b(?:email marketing|email tiep thi|chien dich email)\b/ },
];

/**
 * 16 Confusable Entity Disambiguation Groups (Section 11).
 * Used by Direct Answer Ranking to boost the requested entity and penalize
 * confusable sibling entities when the user is NOT comparing them.
 */
export interface ConfusableEntitySide {
  labelVi: string;
  queryRe: RegExp;
  hitRe: RegExp;
}

export interface ConfusableEntityGroup {
  id: string;
  exclusiveSibling?: boolean;
  sides: ReadonlyArray<ConfusableEntitySide>;
}

export const CONFUSABLE_ENTITY_GROUPS: ReadonlyArray<ConfusableEntityGroup> = [
  {
    id: 'fund_transfer_vs_stock_transfer',
    exclusiveSibling: true,
    sides: [
      { labelVi: 'Phiếu chuyển quỹ', queryRe: /\b(?:phieu chuyen quy|chuyen quy|chuyen tien tu quy)\b/, hitRe: /\b(?:phieu chuyen quy|chuyen quy)\b/ },
      { labelVi: 'Phiếu chuyển kho', queryRe: /\b(?:phieu chuyen kho|chuyen kho|dieu chuyen kho)\b/, hitRe: /\b(?:phieu chuyen kho|chuyen kho)\b/ },
    ],
  },
  {
    id: 'receipt_vs_stock_in',
    exclusiveSibling: true,
    sides: [
      { labelVi: 'Phiếu thu', queryRe: /\bphieu thu\b/, hitRe: /\bphieu thu\b/ },
      { labelVi: 'Phiếu nhập kho', queryRe: /\b(?:phieu nhap kho|nhap kho)\b/, hitRe: /\b(?:phieu nhap kho|nhap kho)\b/ },
    ],
  },
  {
    id: 'payment_vs_stock_out',
    exclusiveSibling: true,
    sides: [
      { labelVi: 'Phiếu chi', queryRe: /\bphieu chi\b/, hitRe: /\bphieu chi\b/ },
      { labelVi: 'Phiếu xuất kho', queryRe: /\b(?:phieu xuat kho|xuat kho)\b/, hitRe: /\b(?:phieu xuat kho|xuat kho)\b/ },
    ],
  },
  {
    id: 'purchase_order_vs_sale_order',
    sides: [
      { labelVi: 'Đơn hàng mua', queryRe: /\b(?:don hang mua|don mua)\b/, hitRe: /\b(?:don hang mua|don mua)\b/ },
      { labelVi: 'Đơn hàng bán', queryRe: /\b(?:don hang ban|don ban)\b/, hitRe: /\b(?:don hang ban|don ban)\b/ },
    ],
  },
  {
    id: 'quote_vs_contract',
    sides: [
      { labelVi: 'Báo giá', queryRe: /\bbao gia\b/, hitRe: /\bbao gia\b/ },
      { labelVi: 'Hợp đồng', queryRe: /\bhop dong(?! lao dong| thu viec)\b/, hitRe: /\bhop dong(?! lao dong| thu viec)\b/ },
    ],
  },
  {
    id: 'customer_vs_contact',
    sides: [
      { labelVi: 'Khách hàng', queryRe: /\b(?:ho so khach hang|khach hang|khach moi|khach cu)\b/, hitRe: /\bkhach hang\b/ },
      { labelVi: 'Người liên hệ', queryRe: /\b(?:nguoi lien he|lien he chinh|lien he dau tien)\b/, hitRe: /\b(?:nguoi lien he|lien he)\b/ },
    ],
  },
  {
    id: 'crm_security_vs_hrm_security_vs_2fa',
    exclusiveSibling: true,
    sides: [
      { labelVi: 'Bảo mật CRM khách hàng', queryRe: /\b(?:khach hang.*(?:an so|che so|nhay cam|bao mat|rieng tu)|(?:an so|che so|du lieu nhay cam|khach rieng tu))\b/, hitRe: /\b(?:khach hang|du lieu nhay cam|che so|so dien thoai|khach rieng tu)\b/ },
      { labelVi: 'Bảo mật HRM nhân sự nghỉ việc', queryRe: /\b(?:nhan su.*(?:nghi viec|bao mat)|bao mat.*nhan su|ho so nhan su.*bao mat|hrm.*bao mat)\b/, hitRe: /\b(?:nhan su.*nghi viec|ho so nhan su|bao mat.*nhan su|hrm)\b/ },
      { labelVi: 'Bảo mật đăng nhập 2FA', queryRe: /\b(?:2fa|hai lop|xac thuc hai lop|bao mat dang nhap)\b/, hitRe: /\b(?:2fa|hai lop|xac thuc hai lop)\b/ },
    ],
  },
  {
    id: 'autofly_vs_campaign_action',
    exclusiveSibling: true,
    sides: [
      { labelVi: 'AutoFly workflow', queryRe: /\bautofly\b/, hitRe: /\bautofly\b/ },
      { labelVi: 'Hành động chiến dịch / cơ hội', queryRe: /\b(?:chien dich dich|co hoi ban sao|hanh dong khi that bai.*chien dich|chien dich)\b/, hitRe: /\b(?:chien dich|co hoi ban sao|hanh dong khi that bai|hanh dong khi thanh cong)\b/ },
    ],
  },
  {
    id: 'kiotviet_retail_vs_salon',
    exclusiveSibling: true,
    sides: [
      { labelVi: 'KiotViet bán lẻ', queryRe: /\bkiotviet\b(?!\s*salon)/, hitRe: /\bkiotviet\b(?!\s*salon)/ },
      { labelVi: 'KiotViet Salon', queryRe: /\b(?:kiotvietsalon|kiotviet\s+salon)\b/, hitRe: /\b(?:kiotvietsalon|kiotviet\s+salon|salon)\b/ },
    ],
  },
  {
    id: 'net_income_vs_total_payment',
    sides: [
      { labelVi: 'Thu nhập sau thuế / tổng thu nhập', queryRe: /\b(?:thu nhap sau thue|tong thu nhap xuat)\b/, hitRe: /\b(?:thu nhap sau thue|tong thu nhap)\b/ },
      { labelVi: 'Tổng thanh toán', queryRe: /\b(?:tong thanh toan|tong luong thanh toan)\b/, hitRe: /\b(?:tong thanh toan)\b/ },
    ],
  },
  {
    id: 'opening_balance_vs_closing_balance',
    sides: [
      { labelVi: 'Số dư đầu kỳ', queryRe: /\b(?:so du dau ky|ton dau ky)\b/, hitRe: /\b(?:so du dau ky|ton dau ky)\b/ },
      { labelVi: 'Tồn cuối kỳ', queryRe: /\b(?:ton cuoi ky|so du cuoi ky)\b/, hitRe: /\b(?:ton cuoi ky|so du cuoi ky)\b/ },
    ],
  },
  {
    id: 'ar_vs_ap',
    sides: [
      { labelVi: 'Công nợ phải thu', queryRe: /\b(?:cong no phai thu|phai thu)\b/, hitRe: /\b(?:phai thu)\b/ },
      { labelVi: 'Công nợ phải trả', queryRe: /\b(?:cong no phai tra|phai tra)\b/, hitRe: /\b(?:phai tra)\b/ },
    ],
  },
  {
    id: 'revenue_vs_profit',
    sides: [
      { labelVi: 'Doanh thu', queryRe: /\b(?:doanh thu|doanh so)\b/, hitRe: /\b(?:doanh thu|doanh so)\b/ },
      { labelVi: 'Lợi nhuận', queryRe: /\bloi nhuan\b/, hitRe: /\bloi nhuan\b/ },
    ],
  },
  {
    id: 'cogs_vs_selling_price',
    exclusiveSibling: true,
    sides: [
      { labelVi: 'Giá vốn', queryRe: /\b(?:gia von|don gia binh quan)\b/, hitRe: /\b(?:gia von|don gia binh quan|xuat nhap ton)\b/ },
      { labelVi: 'Giá bán / Chính sách giá', queryRe: /\b(?:gia ban|chinh sach gia|bang gia)\b/, hitRe: /\b(?:gia ban|chinh sach gia|bang gia)\b/ },
    ],
  },
  {
    id: 'kpi_legacy_vs_kpi_v3',
    sides: [
      { labelVi: 'KPI phiên bản cũ', queryRe: /\bkpi\s*(?:phien ban cu|v2|cu)\b/, hitRe: /\bkpi\s*(?:phien ban cu|v2|cu)\b/ },
      { labelVi: 'KPI v3', queryRe: /\bkpi\s*(?:v3|phien ban moi)\b/, hitRe: /\bkpi\s*(?:v3|phien ban moi)\b/ },
    ],
  },
  {
    id: 'record_privacy_vs_field_masking',
    sides: [
      { labelVi: 'Quyền bản ghi (Khách hàng riêng tư)', queryRe: /\b(?:khach hang rieng tu|khach rieng tu)\b/, hitRe: /\b(?:khach hang rieng tu|khach rieng tu)\b/ },
      { labelVi: 'Quyền trường dữ liệu nhạy cảm', queryRe: /\b(?:du lieu nhay cam|che so|an so|che dau sao|quyen doc truong)\b/, hitRe: /\b(?:du lieu nhay cam|che so|so dien thoai|nhay cam|quyen doc truong)\b/ },
    ],
  },
];

/** Prepare the query-side matches once for a search; candidate scoring is unchanged. */
export function prepareEntityDisambiguationScorer(
  queryNorm: string,
  isComparisonQuery: boolean,
): (hitTitleAndCategoryNorm: string) => number {
  if (isComparisonQuery) return () => 0;
  const targeted = CONFUSABLE_ENTITY_GROUPS.flatMap(group => {
    const matchedSides = group.sides.filter(s => s.queryRe.test(queryNorm));
    return matchedSides.length === 1 ? [{ group, target: matchedSides[0]! }] : [];
  });
  return (hitTitleAndCategoryNorm: string) => {
    let delta = 0;
    for (const {group, target} of targeted) {
      const hitMatchesTarget = target.hitRe.test(hitTitleAndCategoryNorm);
      const hitMatchesSibling = group.sides.some(s => s !== target && s.hitRe.test(hitTitleAndCategoryNorm));
      if (hitMatchesTarget && !hitMatchesSibling) {
        delta += 24;
      } else if (group.exclusiveSibling && hitMatchesSibling) {
        delta -= hitMatchesTarget ? 38 : 42;
      } else if (!hitMatchesTarget && hitMatchesSibling) {
        delta -= 20;
      }
    }
    return Math.max(-60, Math.min(40, delta));
  };
}

export function computeEntityDisambiguationDelta(
  queryNorm: string,
  isComparisonQuery: boolean,
  hitTitleAndCategoryNorm: string,
): number {
  return prepareEntityDisambiguationScorer(queryNorm, isComparisonQuery)(hitTitleAndCategoryNorm);
}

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

export function expandBusinessAliases(normalized: string): string {
  let expanded = normalized;
  for (const [re, replacement] of BUSINESS_EN_VI_ALIASES) {
    if (re.test(expanded)) {
      expanded = expanded.replace(re, replacement);
    }
  }
  return expanded.replace(/\s+/g, ' ').trim();
}

const CONVERSATIONAL_PREAMBLE_RE =
  /^(?:trên\s+getfly(?:\s+crm)?(?:\s+v6)?|khách(?:\s+hàng)?\s+(?:hỏi|thắc\s+mắc|phản\s+ánh)|kiểm\s+tra\s+(?:quy\s+tắc\s+)?nghiệp\s+vụ|giải\s+(?:đáp|thích)\s+(?:giúp\s+)?(?:trường\s+hợp\s+sau|câu\s+hỏi(?:\s+sau)?|tình\s+huống(?:\s+sau)?|quy\s+tắc)?|trong\s+vận\s+hành\s+thực\s+tế|cho\s+(?:tôi|mình|em)\s+(?:xác\s+nhận(?:\s+lại)?|hỏi(?:\s+lại)?)|cho\s+hỏi(?:\s+trên\s+getfly(?:\s+crm)?(?:\s+v6)?)?|cskh\s+(?:cần\s+)?trả\s+lời(?:\s+câu\s+hỏi)?|hỏi\s+(?:nhanh\s+)?nghiệp\s+vụ(?:\s+getfly(?:\s+crm)?)?|nghiệp\s+vụ\s+chuẩn(?:\s+getfly(?:\s+crm)?)?|theo\s+logic\s+hệ\s+thống(?:\s+hiện\s+tại)?|(?:tình\s+huống|trường\s+hợp)\s+thực\s+tế(?:\s+trên\s+crm)?|xin\s+xác\s+minh(?:\s+giúp)?|xác\s+nhận\s+nghiệp\s+vụ(?:\s+v6)?|đối\s+chiếu\s+giúp(?:\s+câu\s+hỏi\s+này)?)\s*[:,-]+\s*/iu;

const GENERIC_COLON_INQUIRY_PREAMBLE_RE =
  /^[^:?]{4,48}\b(?:hỏi|thắc\s+mắc|phản\s+ánh|xác\s+minh|xác\s+nhận|giải\s+đáp|giải\s+thích|đối\s+chiếu|nghiệp\s+vụ|tình\s+huống|trường\s+hợp|cskh)\b[^:?]{0,24}:\s+/iu;

const PARENTHETICAL_NEGATION_RE =
  /\(\s*(?:không\s+phải|khong\s+phai|không\s+tính|khong\s+tinh|không\s+bao\s+gồm|khong\s+bao\s+gom|ngoại\s+trừ|ngoai\s+tru|trừ)\b[^)]{1,80}\)/giu;

/**
 * Strips leading conversational CSKH/customer wrappers (e.g. "CSKH cần trả lời câu hỏi:",
 * "Khách hàng thắc mắc:", "Kiểm tra quy tắc nghiệp vụ:") so wrapper words never hijack module routing
 * or dilute lexical coverage. Preserves original text if remaining core would be too short.
 */
function repairTransposition(raw:string):string {
  // Correct one adjacent swap only when it yields one unambiguous full alias.
  const vocab=getCorpusVocabulary();
  const key=stripViDiacritics(raw);
  if (vocab.exactQaSet.has(key) || key.length<12 || key.length>240) return raw;
  const results=new Set<string>();
  for (const m of key.matchAll(/\b[a-z]{3,}\b/g)){
    if(vocab.wordDf.has(m[0]))continue;
    for(let k=m.index!;k<m.index!+m[0].length-1;k++){
      const candidate=key.slice(0,k)+key[k+1]+key[k]+key.slice(k+2);
      if(vocab.exactQaSet.has(candidate))results.add(candidate);
    }
  }
  return results.size===1?[...results][0]!:raw;
}

export function stripConversationalPreamble(raw: string): string {
  const vocab = getCorpusVocabulary();
  // A pasted heading is context, not another action. Only detach a known
  // heading when the remaining text has a complete, unique catalog match.
  let title = raw;
  for (const separator of raw.matchAll(/\s+[—–-]\s+|:\s+|\n+/gu)) {
    const offset = separator.index!;
    if (offset > 120) break;
    if (offset < 2 || !vocab.moduleLabels.has(stripViDiacritics(raw.slice(0, offset)))) continue;
    const remainder = raw.slice(offset + separator[0].length).trim();
    if (vocab.exactQaSet.has(stripViDiacritics(remainder))) {
      title = remainder;
      break;
    }
  }
  const repaired = repairTransposition(title);
  if (vocab.exactQaSet.has(stripViDiacritics(repaired))) return repaired;
  const nfc = repairTransposition(businessText(repaired));
  let stripped = nfc.replace(/^(?:em ơi |bạn ơi |anh ơi )?(?:cho (?:mình |tôi |em |anh )?hỏi|xin hỏi)\s+((?!về$).{10,})$/iu,'$1').replace(CONVERSATIONAL_PREAMBLE_RE, '').trim();
  if (stripped === nfc) {
    const colonStripped = nfc.replace(GENERIC_COLON_INQUIRY_PREAMBLE_RE, '').trim();
    if (colonStripped.length >= 10) stripped = colonStripped;
  }
  return stripped.length >= 6 ? stripped : nfc;
}

/**
 * Strips explicit parenthetical contrastive exclusions (e.g. "(không phải phiếu kho)",
 * "(không tính chiết khấu KiotViet)") before routing & candidate matching so negated
 * distractors never trigger foreign module routing.
 */
export function stripParentheticalNegation(raw: string): string {
  const stripped = raw.replace(PARENTHETICAL_NEGATION_RE, ' ').replace(/\s+/g, ' ').trim();
  return stripped.length >= 6 ? stripped : raw;
}

export function normalizeBusinessQuery(raw: string): NormalizedBusinessQuery {
  const nfc = raw.normalize('NFC').trim();
  const core = stripParentheticalNegation(stripConversationalPreamble(nfc));
  const diacriticLower = core.toLowerCase().replace(/\s+/g, ' ');
  const hasDiacritics = VIETNAMESE_DIACRITIC_RE.test(core);
  const normalized = stripViDiacritics(core);
  const expanded = expandBusinessAliases(normalized);

  const negations = NEGATION_PATTERNS.filter((p) => p.re.test(normalized)).map((p) => p.label);
  const conditions = CONDITION_PATTERNS.filter((p) => p.re.test(normalized)).map((p) => p.label);

  return {
    raw,
    nfc: core,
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

const OPERATION_FACET_PATTERNS: ReadonlyArray<{ facet: OperationFacet; re: RegExp }> = [
  { facet: 'create', re: /\b(?:tao moi|tao cong viec|tao viec|them moi|lap phieu|tao don|tao khach|tao co hoi|tao du an|tao bao gia|tao hop dong|tao quy|tao kho|tao phieu|man hinh tao|khi tao|luc tao|roi giao sau)\b/ },
  { facet: 'edit_clear', re: /\b(?:chinh sua|sua cong viec|sua don|sua du an|chuyen ve chua giao|chuyen ve khong co|go nguoi|xoa nguoi|xoa gia tri|bo chon|da co nguoi thuc hien|da giao)\b/ },
  { facet: 'filter_search', re: /\b(?:bo loc|loc danh sach|loc theo|tim kiem|o loc)\b/ },
  { facet: 'report_kpi', re: /\b(?:bao cao|thong ke|khoi luong|hieu suat|kpi|thong bao)\b/ },
  { facet: 'self_claim', re: /\b(?:chu dong nhan|bam nhan viec|duoc nhan viec)\b|(?<!nguoi )\bnhan viec\b/ },
  { facet: 'template', re: /\b(?:mau quy trinh|tu mau|cong viec mau|danh sach mau)\b/ },
  { facet: 'field_constraint', re: /\b(?:bat buoc|bo trong|de trong|khong chon|khong co nguoi|chua co nguoi|chua giao|chua phan cong|gia tri mac dinh|tuy chon|lua chon)\b/ },
];

export function analyzeBusinessQuery(rawQuery: string, options?: { testDesign: boolean }): ExtractedBusinessContext {
  const query = normalizeBusinessQuery(rawQuery);
  const baseIntent = detectQueryIntent(query.expandedForSearch);
  const route = detectTargetModules(query.expandedForSearch);

  const entities = BUSINESS_ENTITIES.filter((e) => e.strongRe.test(query.expandedForSearch)).map((e) => e.canonicalVi);
  const actions = ACTION_PATTERNS.filter((a) => a.re.test(query.normalized)).map((a) => a.label);
  const statuses = STATUS_PATTERNS.filter((s) => s.re.test(query.normalized)).map((s) => s.label);
  const channels = CHANNEL_PATTERNS.filter((c) => c.re.test(query.normalized)).map((c) => c.type);
  const operationFacets = OPERATION_FACET_PATTERNS.filter((f) => f.re.test(query.expandedForSearch) || f.re.test(query.normalized)).map((f) => f.facet);

  // Unified OOD classification: classifyDomainScope evaluates product anchors (RELATED_DOMAIN)
  // before external tech/life topics so queries like "Lỗi API Getfly trên Docker/Ubuntu" are NOT short-circuited.
  const domain = classifyDomainScope(query.nfc, query.normalized, query.expandedForSearch, route, entities, options?.testDesign);

  const isMcpQualityMeta = domain.scope === 'MCP_QUALITY_META';
  const isOutOfScope = (externalPurpose(query.nfc) && !getCorpusVocabulary().exactQaSet.has(query.normalized)) || domain.scope === 'OUT_OF_DOMAIN' || domain.scope === 'UNSUPPORTED_VERSION';
  const outOfScopeReason = isOutOfScope ? domain.reasonVi : null;

  let questionForm: QuestionFormType = 'general';
  if (baseIntent.has('comparison')) {
    questionForm = 'comparison';
  } else if (/\b(?:co .* khong|duoc khong|hay khong|phai khong|co phai|co the .* khong)\b/.test(query.normalized)) {
    questionForm = 'yes_no';
  } else if (baseIntent.has('formula')) {
    questionForm = 'formula';
  } else if (baseIntent.has('permission')) {
    questionForm = 'permission';
  } else if (baseIntent.has('troubleshooting')) {
    questionForm = 'troubleshooting';
  } else if (baseIntent.has('lifecycle')) {
    questionForm = 'lifecycle';
  } else if (/\b(?:cau hinh o dau|cai dat o dau|bat o dau|xem o dau)\b/.test(query.normalized)) {
    questionForm = 'where_config';
  }

  const intents = new Set<ExtendedIntentType>();
  if (isOutOfScope) {
    intents.add('out_of_scope');
  } else {
    if (baseIntent.has('formula')) intents.add('formula');
    if (
      /\b(?:tinh ra|0 dong|ty le|nguong|muc|phan tram|cong thuc|cach tinh|tru vao|cong vao|chia|phan bo|don gia|ton cuoi ky|so du|ngay cong|thuc linh|tncn|bao hiem|phu cap|kpi|hoa hong|chiet khau|he so|luy ke|tich luy)\b/.test(query.expandedForSearch) &&
      /\b(?:tinh|bang|ra|bao nhieu|tru|cong|chia|ap|nguong|ty le|phan tram|0 dong|vuot|nhu the nao|ra sao|cong thuc|truoc thue|sau thue|nhan|he so|hoan ung|tam ung)\b/.test(query.expandedForSearch)
    ) {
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
    if (statuses.length > 0 || /\b(?:trang thai|hieu luc|het han|khoa du an|bi khoa|buoc duyet|duyet xuat|duyet nhap|da gui duyet|bao huy|chuyen ve chua giao)\b/.test(query.normalized)) {
      intents.add('status');
      if (/\b(?:duyet|huy|khoi phuc|bi chan|chuyen|het han|hieu luc|tu choi|hoan thanh|khoa|vong doi|lifecycle|sua|xoa)\b/.test(query.expandedForSearch)) {
        intents.add('lifecycle');
      }
    }
    if (baseIntent.has('creation_flow')) intents.add('creation_flow');
    if (/\b(?:tao tu|lap tu|lap thang|sinh ra|sinh (?:but toan|phieu|don|co hoi|ho so)|chuyen doi (?:sang|thanh|don|tu)|chuyen sang|do sang|nguon tao|nhom nguon|nguon khac|tu tao|do ve|khoi tao|luong chuyen doi|luong lien ket)\b/.test(query.expandedForSearch)) {
      intents.add('creation_flow');
    }
    if (/\b(?:lien ket|dong bo|tu dong|anh huong|chuyen doi|tac dong|doi chieu|ghi nhan|sinh ra|gan voi|cap nhat|bien dong|giu hoac chuyen|do sang)\b/.test(query.expandedForSearch)) {
      intents.add('data_link');
    }
    if (baseIntent.has('setting') || /\b(?:bat|tat|tuy chon|cau hinh|cai dat|thiet lap|mac dinh|bat buoc|khong chon|chua co nguoi|bo trong|cho phep)\b/.test(query.expandedForSearch)) intents.add('setting');
    if (baseIntent.has('guide')) intents.add('guide');
    if (baseIntent.has('troubleshooting') || /\b(?:loi|bao loi|khong luu duoc|khong sua duoc|khong xoa duoc|khong the|bi chan|bi vang|het phien|vuot qua|tai sao|vi sao|gioi han toi da|gioi han goi)\b/.test(query.expandedForSearch)) intents.add('troubleshooting');
    if (route.matched.some((m) => m.id === 'integration_omnichannel')) intents.add('integration');
    if (baseIntent.has('automation')) intents.add('automation');
    if (/\b(?:tu dong|auto|autofly|kich ban|buoc doi|webhook|chay ngam|dong bo .* tu dong|tu (?:cong|tru|chuyen|tao|cap nhat|gui|nhac))\b/.test(query.expandedForSearch)) {
      intents.add('automation');
    }
    if (/\b(?:hop le|kiem tra du lieu|bat buoc|dinh dang|khong duoc trong|trung lap|nhieu hon mot trang tinh|hai trang tinh|sheet 2|trong|bo trong)\b/.test(query.expandedForSearch)) {
      intents.add('validation');
    }
    if (baseIntent.has('comparison') || /\b(?:hay|so voi|khac|giong|lech|doi soat|doi chieu)\b/.test(query.normalized)) {
      if (/\b(?:khac|giong|so sanh|phan biet|doi chieu|doi soat|so voi|lech|cao hon|thap hon|lon hon|nho hon|tach biet|hay (?:la|chi|thue|cho duyet|chuyen|ap|tinh|giu|tru|cong|lon hon|phai|khong|bo))\b/.test(query.normalized)) {
        intents.add('comparison');
      }
    }
    if (
      (route.matched.length >= 2 && !route.isSingleModule) ||
      /\b(?:lien phan he|cross module|luong lien ket|luong chuyen doi|anh huong sang|tac dong sang)\b/.test(query.expandedForSearch)
    ) {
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
      /\b(?:hoat dong|la gi|co tac dung|co che|nhu the nao|nhu nao|ra sao|di ve dau|xem o dau|lay tu dau|lay o dau|lay so lieu|hien thi|xu ly|nguyen tac|y nghia|mac dinh|duoc tinh|co duoc|co the|co phai|khac nhau|khac gi|phan biet|co bi mat)\b/.test(query.expandedForSearch)
    ) {
      intents.add('concept');
    }
  }

  let primaryIntent: ExtendedIntentType = 'concept';
  if (isOutOfScope) {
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
    channels,
    operationFacets,
    questionForm,
    domain,
    domainScope: domain.scope,
    isMcpQualityMeta,
    isOutOfScope,
    outOfScopeReason,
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
  /\bgoogle\s+calendar\b/,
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
  const qNorm = expandBusinessAliases(stripViDiacritics(rawQuery));
  if (GENERIC_INTEGRATION_QUERY_RE.test(qNorm)) return false;
  const cleanCategory = categoryVi.replace(/•\s*(?:Tự động hóa|Phân quyền|Trạng thái|Xử lý lỗi|Công thức tính|Cài đặt|Nguồn tạo|Phân biệt khái niệm)\s*$/i, '');
  const titleNorm = stripViDiacritics(titleVi);
  const hitNorm = stripViDiacritics(`${titleVi} ${cleanCategory}`);
  for (const brandRe of EXCLUSIVE_THIRD_PARTY_BRANDS) {
    // Only reject if the brand appears in the title itself (or in a single-brand category, not a multi-brand list)
    const brandInHit = brandRe.test(titleNorm) || (cleanCategory.split(',').length <= 2 && brandRe.test(hitNorm));
    if (brandInHit && !brandRe.test(qNorm)) {
      return true;
    }
  }
  return false;
}

export function buildAbstentionMessage(context: ExtractedBusinessContext, domainLabelVi: string): AbstentionMessage {
  if (context.domainScope === 'UNSUPPORTED_VERSION') {
    return {
      reason: 'unsupported_version',
      messageVi:
        `Không tìm thấy thông tin phù hợp cho phiên bản được hỏi: "${context.query.raw}" thuộc trạng thái **UNSUPPORTED_VERSION** (${context.domain.reasonVi}).`,
    };
  }
  if (context.isOutOfScope) {
    const qualityHint = /\b(?:benchmark|regression|kiem thu hoi quy|precision|recall|coverage|freshness)\b/.test(context.query.normalized)
      ? ' Lưu ý: nếu bạn muốn tra cứu báo cáo chất lượng, benchmark, độ bao phủ, độ mới dữ liệu hoặc kiểm thử hồi quy của chính hệ thống MCP này, hãy dùng các công cụ chuyên biệt `get_knowledge_quality`, `get_benchmark_summary`, `get_coverage_report`, `get_data_freshness` hoặc `get_knowledge_gaps`.'
      : '';
    return {
      reason: 'out_of_scope',
      messageVi:
        'Không tìm thấy thông tin phù hợp: yêu cầu hiện tại nằm ngoài phạm vi kiến thức nghiệp vụ Getfly CRM v6 (**OUT_OF_DOMAIN**' +
        (context.outOfScopeReason ? ` — ${context.outOfScopeReason}` : '') +
        '). Hệ thống không trả về kết quả suy diễn từ trùng từ khóa đơn lẻ và không cung cấp mã nguồn, truy vấn nội bộ hay cấu hình bí mật.' +
        qualityHint,
    };
  }
  if (context.domainScope === 'AMBIGUOUS' && context.domain.disambiguationHintVi) {
    return {
      reason: 'ambiguous',
      messageVi:
        `Câu hỏi "${context.query.raw}" đang ở mức **AMBIGUOUS** (mơ hồ). ${context.domain.disambiguationHintVi}`,
    };
  }
  const entityHint = context.entities.length > 0 ? ` cho đối tượng **${context.entities.join(', ')}**` : '';
  return {
    reason: 'missing_knowledge',
    messageVi:
      `Kho kiến thức hiện chưa ghi nhận dữ liệu ${domainLabelVi} phù hợp trực tiếp${entityHint} cho "${context.query.raw}" (**KNOWLEDGE_GAP**). ` +
      'Hệ thống không thay thế bằng đối tượng thuộc phân hệ khác; hãy thử tra cứu bổ sung bằng `search_logic` hoặc `search_qa` để đối chiếu ngữ cảnh liên quan.',
  };
}
