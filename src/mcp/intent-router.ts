/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Structured Intent Detection & Module Routing engine for Getfly CRM v6 MCP.
 *              Pure Vietnamese domain intelligence (zero BE/FE source code).
 */

export type QueryIntentType =
  | 'permission'
  | 'formula'
  | 'troubleshooting'
  | 'lifecycle'
  | 'creation_flow'
  | 'setting'
  | 'automation'
  | 'comparison'
  | 'guide';

export interface QueryIntentProfile {
  primary: QueryIntentType | null;
  scores: Record<QueryIntentType, number>;
  has: (intent: QueryIntentType) => boolean;
}

export type ModuleFamilyId =
  | 'crm_account'
  | 'order_pos'
  | 'price_point_gift'
  | 'quote_contract'
  | 'inventory'
  | 'fund'
  | 'accounting_budget'
  | 'task_project'
  | 'hrm_leave_request'
  | 'hrm_attendance'
  | 'hrm_payroll'
  | 'kpi'
  | 'support_warranty'
  | 'marketing_auto'
  | 'integration_omnichannel'
  | 'dms_org_system';

export interface ModuleRouteResult {
  primary: ModuleFamilyId | null;
  matched: ReadonlyArray<{ id: ModuleFamilyId; score: number }>;
  isSingleModule: boolean;
  scoreHit: (titleNorm: string, categoryNorm: string) => number;
  scoreHitByMask: (hitMask: number) => number;
}

function normalizeRouteText(input: string): string {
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

const INTENT_RULES: ReadonlyArray<{
  type: QueryIntentType;
  patterns: ReadonlyArray<{ re: RegExp; weight: number }>;
}> = [
  {
    type: 'permission',
    patterns: [
      { re: /\b(?:ai co quyen|ai duoc phep|ai duoc|can quyen gi|can (?:duoc )?cap quyen|phan quyen|quyen gi|quyen he thong|quyen thao tac|tach biet quyen|thieu quyen)\b/, weight: 1.0 },
      { re: /\b(?:co quyen|duoc phep|quyen (?:sua|xoa|tao|them|duyet|xem|khoi phuc|in|tai|chuyen|xuat|nhap|quan ly))\b/, weight: 0.9 },
      { re: /\b(?:co (?:tu )?(?:sua|xoa|huy|duyet|tai|khoi phuc|tao|xem) (?:lai |duoc )?.*khong|tai duoc|xem duoc)\b/, weight: 0.72 },
      { re: /\b(?:thu quy|quan ly quy|quan ly ngan sach|truong phong|nguoi nhan viec|nguoi tao viec|nguoi phu trach)\b.*\b(?:duyet|xoa|sua|doi|bo theo doi|huy theo doi|tai)\b/, weight: 0.78 },
      { re: /\b(?:bao mat|khach hang rieng tu|khach rieng tu|du lieu nhay cam|che dau sao|che so dien thoai|an so dien thoai|2fa|xac thuc hai lop|kiem soat truy cap)\b/, weight: 0.75 },
    ],
  },
  {
    type: 'formula',
    patterns: [
      { re: /\b(?:cong thuc|cach tinh|tinh the nao|tinh ra sao|tinh nhu the nao|dung cong thuc|tinh bang|bang cong thuc)\b/, weight: 1.0 },
      { re: /\b(?:bang bao nhieu|la bao nhieu|ra bao nhieu|bao nhieu phan tram|toi da bao nhieu|tinh may|tu so|mau so|lam tron|tinh theo ty so)\b/, weight: 0.9 },
      { re: /\b(?:thu tu uu tien|binh quan gia quyen|don gia binh quan|chiet khau truoc thue|chiet khau sau thue|6 truong hop|ngay tuoi cong no|ton cuoi ky|ton dau ky)\b/, weight: 0.92 },
      { re: /\b(?:ty le (?:hoan thanh|nhap|khong dat|dat|giam|chuyen doi)|ctr|dieu kien cong phep|muc phu cap|chia deu trong so|mien thue|chiu thue|khau tru|phan bo|chia xuong|tru vao thuc linh|cong vao)\b/, weight: 0.85 },
      { re: /\b(?:luong thuc linh|thu nhap sau thue|tong thanh toan|gia von|ngay chot.*(?:dau ky|giua ky|cuoi ky)|chieu giam|he so ky)\b/, weight: 0.82 },
    ],
  },
  {
    type: 'troubleshooting',
    patterns: [
      { re: /\b(?:tai sao|vi sao|sao lai|bao loi|bi chan|bi tu choi|nguyen nhan|loi gi|la do dau|do dau)\b/, weight: 0.95 },
      { re: /\b(?:khong xoa duoc|khong sua duoc|khong duyet duoc|khong huy duoc|khong cho xoa|khong du ton kho|vuot qua so luong|khong the|het han muc|vuot han muc|bi bao)\b/, weight: 0.92 },
      { re: /\b(?:bi khoa|khong hien|khong thay|ap sai gia|ap nham gia|bi doi|van bao loi|khong len|xu ly.*bi chan|can kiem tra)\b/, weight: 0.78 },
      { re: /\bloi\b.*\b(?:khi|vi sao|sao|khong|chan)\b/, weight: 0.85 },
    ],
  },
  {
    type: 'lifecycle',
    patterns: [
      { re: /\b(?:vong doi|lifecycle|nhung trang thai nao|cac trang thai|may trang thai|trang thai nao|chuyen trang thai|moc trang thai)\b/, weight: 1.0 },
      { re: /\b(?:trang thai (?:cho duyet|da duyet|da huy|hoan thanh|bao huy|da dong|hieu luc|khoi tao|xu ly|lap ke hoach))\b/, weight: 0.85 },
      { re: /\b(?:khi nao (?:duoc|bi chan) (?:khoi phuc|sua|huy|xoa|nhan viec|xac nhan|duyet)|khoa du an|buoc duyet|duyet xuat|duyet nhap|tu choi.*khoi phuc|huy.*khoi phuc)\b/, weight: 0.85 },
      { re: /\b(?:da duyet|chua duyet|da huy|hoan thanh|het han|tu choi)\b.*\b(?:chuyen doi|duyet|huy|xoa|sua|khoi phuc|chan)\b/, weight: 0.78 },
    ],
  },
  {
    type: 'creation_flow',
    patterns: [
      { re: /\b(?:tao tu dau|tao tu nhung nguon|nguon tao|nhung noi nao|sinh ra tu|sinh ra nhung|khoi tao tu|nhom nguon nao|nguon nao)\b/, weight: 1.0 },
      { re: /\b(?:chuyen doi sang|chuyen doi thanh|lien ket tao|co may cach (?:de )?tao|dau ra lien ket|tao ra nhung|do du lieu|sinh but toan|sinh phieu)\b/, weight: 0.9 },
      { re: /\b(?:co the (?:duoc )?(?:tao|lap) tu|lay du lieu nao tao|tu tao|lay o dau|lay tu dau)\b/, weight: 0.85 },
    ],
  },
  {
    type: 'setting',
    patterns: [
      { re: /\b(?:cai dat|cau hinh|thiet lap|tuy chon|bat va tat|khi bat|khi tat|tinh nang|che do|mac dinh)\b/, weight: 0.9 },
      { re: /\b(?:tat (?:quy trinh|tinh nang|cai dat|cau hinh|tuy chon|duyet)|bat (?:quy trinh|tinh nang|cai dat|cau hinh|tuy chon|duyet)|chua bat|da cai)\b/, weight: 0.95 },
      { re: /\b(?:khong cho phep sua|khoa hach toan|khoa so|gioi han xem gia|thoi gian het han diem|chi tich diem|mien thue|quy trinh duyet|bat buoc duyet|may quet ma vach|dau doc ma vach|quet ma vach|chinh sach)\b/, weight: 0.85 },
    ],
  },
  {
    type: 'automation',
    patterns: [
      { re: /\b(?:tu dong hoa|automation|autofly|kich ban automation|buoc doi)\b/, weight: 1.0 },
      { re: /\b(?:tu dong (?:cap nhat|tao|ghi|gui|chay|kich hoat|tru|chuyen|cong|sinh|nhac|dong bo)|he thong tu (?:lam gi|dong|cap nhat|tao|chuyen|gui))\b/, weight: 0.85 },
      { re: /\b(?:lich su trao doi|gui thu thong bao|ban thong bao|nhac gia han|nhac no|kich hoat)\b/, weight: 0.72 },
    ],
  },
  {
    type: 'comparison',
    patterns: [
      { re: /\b(?:khac nhau|khac gi|khac vai tro|so sanh|phan biet|doi chieu|doi soat|tach biet)\b/, weight: 0.95 },
      { re: /\b(?:cao hon|thap hon|lon hon|nho hon|lech voi|so voi|bao gom them.*so voi|co giong|co phai cung|khi nao .* va khi nao)\b/, weight: 0.88 },
      { re: /\b(?:hay la|hay chi|hay (?:thue|cho duyet|chuyen|lon hon|ap|tinh|dung|giu|tru|cong))\b/, weight: 0.72 },
    ],
  },
  {
    type: 'guide',
    patterns: [
      { re: /\b(?:huong dan|tong quan|cach su dung|cach thiet lap|thiet lap|quy trinh .* (?:nhu the nao|the nao))\b/, weight: 0.9 },
      { re: /\b(?:lam the nao|lam nhu the nao|lam sao|xu ly the nao|xem o dau|tao .* o dau|dung cong cu nao|dung nhu the nao)\b/, weight: 0.8 },
    ],
  },
];

export function detectQueryIntent(query: string): QueryIntentProfile {
  const q = normalizeRouteText(query);
  const scores: Record<QueryIntentType, number> = {
    permission: 0,
    formula: 0,
    troubleshooting: 0,
    lifecycle: 0,
    creation_flow: 0,
    setting: 0,
    automation: 0,
    comparison: 0,
    guide: 0,
  };

  for (const rule of INTENT_RULES) {
    let best = 0;
    let sum = 0;
    for (const p of rule.patterns) {
      if (p.re.test(q)) {
        best = Math.max(best, p.weight);
        sum += p.weight * 0.25;
      }
    }
    scores[rule.type] = Math.min(1, best + Math.max(0, sum - best * 0.25));
  }

  let primary: QueryIntentType | null = null;
  let bestScore = 0;
  for (const [key, val] of Object.entries(scores) as Array<[QueryIntentType, number]>) {
    if (val > bestScore) {
      bestScore = val;
      primary = key;
    }
  }

  return {
    primary: bestScore >= 0.5 ? primary : null,
    scores,
    has: (intent: QueryIntentType) => scores[intent] >= 0.65,
  };
}

interface ModuleFamilySpec {
  id: ModuleFamilyId;
  queryPatterns: ReadonlyArray<{ re: RegExp; weight: number }>;
  negativeQueryRe?: RegExp;
  hitMatchRe: RegExp;
}

const MODULE_FAMILIES: ReadonlyArray<ModuleFamilySpec> = [
  {
    id: 'task_project',
    queryPatterns: [
      { re: /\b(?:cong viec|cong viec con|cong viec cha|mau cong viec|mau quy trinh cong viec|nhan viec|binh luan cong viec|danh gia cong viec|nguoi giao viec|nguoi nhan viec|nguoi tao viec)\b/, weight: 3.2 },
      { re: /\b(?:du an|khoa du an|tien do cong viec|huy theo doi|bo theo doi|khung binh luan)\b/, weight: 3.0 },
    ],
    hitMatchRe: /\b(?:cong viec|du an|nhan viec|tien do cong viec|theo doi cong viec|binh luan cong viec)\b/,
  },
  {
    id: 'price_point_gift',
    queryPatterns: [
      { re: /\b(?:chinh sach gia|bang gia|ap sai gia|ap nham gia|chinh sach qua tang|qua tang|chinh sach tich diem|tich diem|diem thuong|diem tich luy|tra bang diem|thanh toan bang diem|thanh toan diem|het han diem)\b/, weight: 3.4 },
    ],
    hitMatchRe: /\b(?:chinh sach gia|bang gia|qua tang|tich diem|diem thuong|diem tich luy|tra bang diem|thanh toan diem|gia ban le)\b/,
  },
  {
    id: 'quote_contract',
    queryPatterns: [
      { re: /\b(?:bao gia|hop dong ban|hop dong mua|gia han hop dong|nhac gia han|hop dong|thanh toan theo ky|ky thu)\b/, weight: 3.0 },
    ],
    negativeQueryRe: /\b(?:hop dong lao dong|hop dong thu viec|hop dong chinh thuc)\b/,
    hitMatchRe: /\b(?:bao gia|hop dong ban|hop dong mua|hop dong|gia han hop dong|thanh toan theo ky|ky thu)\b/,
  },
  {
    id: 'order_pos',
    queryPatterns: [
      { re: /\b(?:don hang ban|don hang mua|don ban|don mua|don hang|ban le|pos|tai quay|ma vach|tra hang don)\b/, weight: 2.8 },
      { re: /\b(?:chiet khau truoc thue|chiet khau sau thue|chiet khau chung|giam gia ca don|phi lap dat|phi van chuyen|bao cao (?:doanh so|mat hang)|han muc san pham|gioi han.*san pham|khoi phuc (?:san pham|mat hang)|mat hang da xoa)\b/, weight: 2.6 },
    ],
    negativeQueryRe: /\b(?:don tu|don nghi|don xin|don lam them|don thuong)\b/,
    hitMatchRe: /\b(?:don hang|don ban|don mua|ban le|pos|tai quay|chiet khau truoc thue|chiet khau sau thue|san pham|mat hang)\b/,
  },
  {
    id: 'inventory',
    queryPatterns: [
      { re: /\b(?:phieu nhap kho|phieu xuat kho|phieu chuyen kho|phieu kiem kho|phieu kho|danh muc kho|kiem kho|xuat nhap ton|the kho|ton kho|ton cuoi ky|gia von|don gia binh quan|nhap kho|xuat kho|chuyen kho|kho hang|thu kho|in phieu kho|kho xuat|kho nhan)\b/, weight: 3.3 },
      { re: /\b(?:kho da xoa|khoi phuc kho|duyet kho|xoa kho|xoa mot kho)\b/, weight: 3.0 },
    ],
    hitMatchRe: /\b(?:kho hang|ton kho|gia von|nhap kho|xuat kho|chuyen kho|kiem kho|xuat nhap ton|the kho|phieu kho|duyet kho|thu kho|kho xuat|kho nhap|kho da xoa|bien the)\b/,
  },
  {
    id: 'fund',
    queryPatterns: [
      { re: /\b(?:quy tien|ton quy|so du dau ky|ngay chot quy|ngay chot so du|phieu thu|phieu chi|phieu chuyen quy|chuyen quy|thu chi quy|chung tu quy|quy tien mat|quy ngan hang|thu quy|quan ly quy|kiem ke quy|duyet quy|xoa quy|xoa mot quy)\b/, weight: 3.4 },
    ],
    hitMatchRe: /\b(?:quy tien|ton quy|phieu thu|phieu chi|chuyen quy|thu quy|so du dau ky|ngay chot quy|kiem ke quy|duyet quy|quan ly quy|thu chi|quy noi bo|mot quy|xoa quy|phieu quy)\b/,
  },
  {
    id: 'accounting_budget',
    queryPatterns: [
      { re: /\b(?:hach toan|but toan|so nhat ky|tai khoan ke toan|tai khoan tong hop|bang can doi|khoa hach toan|khoa so|ket chuyen|bao cao tai chinh)\b/, weight: 3.3 },
      { re: /\b(?:ngan sach|hang muc cha|hang muc ngan sach|chi phi de nghi)\b/, weight: 3.3 },
      { re: /\b(?:yeu cau chi phi|de nghi chi)\b/, weight: 3.3 },
      { re: /\b(?:cong no|ngay tuoi cong no|tuoi cong no|moc chot cong no|phai thu|phai tra)\b/, weight: 3.1 },
    ],
    hitMatchRe: /\b(?:hach toan|but toan|ke toan|tai khoan ke toan|tai khoan tong hop|bang can doi|ngan sach|yeu cau chi phi|de nghi chi|cong no|phai thu|phai tra)\b/,
  },
  {
    id: 'hrm_payroll',
    queryPatterns: [
      { re: /\b(?:bang luong|ky luong|tinh luong|dong luong|dong bang luong|phieu luong|chi phi luong|quy luong|luong thuc linh|thuc linh|luong doanh nghiep|luong thanh toan|p1|p2|p3)\b/, weight: 3.4 },
      { re: /\b(?:phu cap an trua|phu cap xang xe|phu cap chuyen can|phu cap giu tre|an trua|xang xe|chuyen can|giu tre)\b/, weight: 3.3 },
      { re: /\b(?:phieu tam ung|tam ung luong|tam ung|hoan ung|ung luong|khen thuong|thu nhap sau thue|tong thanh toan|tong thu nhap xuat|tien ot|ot chiu thue|ot mien thue)\b/, weight: 3.3 },
      { re: /\b(?:thue tncn|thue khau tru|thue vang lai|nguoi phu thuoc|giam tru gia canh|bao hiem nhan su|bao hiem xa hoi|bao hiem bat buoc|dong bao hiem|bhxh|bhyt|bhtn)\b/, weight: 3.0 },
    ],
    hitMatchRe: /\b(?:bang luong|tinh luong|dong luong|phieu luong|chi phi luong|quy luong|tien luong|luong thuc linh|thuc linh|p3|p1|p2|phu cap|an trua|xang xe|chuyen can|giu tre|phieu tam ung|tam ung|hoan ung|khen thuong|thue tncn|thue khau tru|thue vang lai|bao hiem|bhxh|nguoi phu thuoc|thu nhap sau thue|tong thanh toan)\b/,
  },
  {
    id: 'hrm_attendance',
    queryPatterns: [
      { re: /\b(?:cham cong|chot cong|tu chot cong|ky chot cong|bang cong|ca lam viec|ca dem|cham ra|cham vao|nhat ky cham cong|nhap cong|nhap tay ngay cong|di muon|ve som)\b/, weight: 3.3 },
      { re: /\b(?:lam them|tang ca|xin ot|gio ot|don ot|\bot\b)\b/, weight: 2.9 },
    ],
    hitMatchRe: /\b(?:cham cong|chot cong|bang cong|ca lam|ca dem|lam them|tang ca|ngay cong|gio vao|gio ra|nua dem|nhap tay ngay cong|nhat ky cham cong)\b/,
  },
  {
    id: 'hrm_leave_request',
    queryPatterns: [
      { re: /\b(?:phep nam|ngay phep|loai nghi phep|nghi phep|cong phep|phep thang dau|nghi khong luong|ngay nghi le|nghi le)\b/, weight: 3.3 },
      { re: /\b(?:don tu nhan su|don tu|don xin nghi|don thuong|quy trinh don tu|phieu yeu cau nhan su)\b/, weight: 3.3 },
      { re: /\b(?:ho so nhan su|hop dong lao dong|thu viec|phuc loi nhan su|chuong trinh phuc loi|su co nhan su|du lieu nhay cam hrm|nhan su nghi viec|nhan su da nghi viec|bao mat.*nhan su|quan tri nhan su)\b/, weight: 3.1 },
    ],
    hitMatchRe: /\b(?:phep nam|ngay phep|nghi phep|nghi le|ngay nghi|don tu|don thuong|don xin|nghi viec|nhan su|hrm|ho so nhan su|hop dong lao dong|thu viec|phuc loi|bhxh)\b/,
  },
  {
    id: 'kpi',
    queryPatterns: [
      { re: /\b(?:kpi v3|kpi phien ban moi|kpi|chi tieu hieu suat|trong so kpi|chot ky kpi|phieu kpi)\b/, weight: 3.5 },
    ],
    hitMatchRe: /\b(?:kpi|chi tieu hieu suat|trong so kpi|he so ky|chieu giam|chot ky kpi)\b/,
  },
  {
    id: 'support_warranty',
    queryPatterns: [
      { re: /\b(?:yeu cau ho tro|phieu ho tro|ticket|bao cao sla|sla|uu tien nghiem trong|kanban.*ho tro|bo loc.*ho tro|mau.*ho tro|mau ticket)\b/, weight: 3.4 },
      { re: /\b(?:bao hanh|tiep nhan bao hanh|phieu bao hanh)\b/, weight: 3.3 },
      { re: /\b(?:c3s|circle|cong khach hang|lich cham soc|cham soc khach hang)\b/, weight: 3.1 },
    ],
    hitMatchRe: /\b(?:yeu cau ho tro|phieu ho tro|bo loc ho tro|mau ho tro|thong ke ho tro|ticket|sla|bao hanh|c3s|circle|cong khach hang|lich cham soc|kanban)\b/,
  },
  {
    id: 'marketing_auto',
    queryPatterns: [
      { re: /\b(?:automation|tu dong hoa|autofly|kich ban automation|buoc doi)\b/, weight: 3.3 },
      { re: /\b(?:chien dich|co hoi|lead|nhan co hoi|ty le chia|trung co hoi)\b/, weight: 3.0 },
      { re: /\b(?:email marketing|email tiep thi|chien dich email|ty le nhap|ctr|sms marketing|ladipage|landing page|facebook lead|optin form|trang dich|bieu mau dang ky|bieu mau getfly|bieu mau|link quang cao|ty le chuyen doi)\b/, weight: 3.3 },
    ],
    hitMatchRe: /\b(?:automation|autofly|chien dich|co hoi|lead|email marketing|email tiep thi|ty le nhap|sms marketing|ladipage|landing page|facebook lead|optin form|trang dich|bieu mau dang ky|ty le chuyen doi)\b/,
  },
  {
    id: 'integration_omnichannel',
    queryPatterns: [
      { re: /\b(?:kiotviet|kiotvietsalon|google sheets?|google spreadsheets?|bang tinh google|dong sheet|google calendar|lich google|tai khoan google|google translate|dich tu dong|ghn|giao hang nhanh|ghtk|vnpost|viettel post|ahamove|spx|lalamove|ems|nhat tin|ship60|j t express|jt express|van don|giao van|hang giao van|don vi van chuyen|giao hang that bai|hoan hang|doi soat don giao hang)\b/, weight: 3.6 },
      { re: /\b(?:misa|safebooks|hilo|easyinvoice|minvoice|wininvoice|hoa don dien tu|ecount|nhanh vn|haravan|pancake|shopee|htsoft|vietqr|sepay|vnpay|google drive|dropbox)\b/, weight: 3.6 },
      { re: /\b(?:tong dai|cuoc goi nho|cuoc goi lo|cloudfone|stringee|omicall|zalo zns|zns|zalo oa|whatsapp|subiz|insider|bluesea|hoi thoai da kenh)\b/, weight: 3.4 },
    ],
    hitMatchRe: /\b(?:kiotviet|salon|google sheets?|google spreadsheets?|bang tinh google|google calendar|lich google|google translate|ghn|giao hang nhanh|ghtk|vnpost|viettel post|ahamove|spx|lalamove|ems|nhat tin|ship60|j t express|jt express|van don|giao van|misa|safebooks|hilo|easyinvoice|minvoice|wininvoice|hoa don dien tu|ecount|nhanh vn|haravan|pancake|shopee|htsoft|vietqr|sepay|vnpay|tong dai|cuoc goi|cloudfone|stringee|omicall|zalo zns|zns|zalo oa|whatsapp|subiz|insider|bluesea|hoi thoai da kenh)\b/,
  },
  {
    id: 'dms_org_system',
    queryPatterns: [
      { re: /\b(?:di tuyen|lich di tuyen|dms|luot di tuyen|lan mua cuoi|lan cuoi mua hang|can cham soc)\b/, weight: 3.4 },
      { re: /\b(?:2fa|xac thuc hai lop|bao mat hai lop|tai lieu noi bo|thu muc con|khao sat|tham do|binh chon|tep dinh kem|file dinh kem|dinh kem chung tu)\b/, weight: 3.3 },
      { re: /\b(?:phong ban|phong kinh doanh|bon cap chuc vu|cap chuc vu|so do to chuc|truong tuy chinh|custom field|truong bo sung|truong rieng|mau in|bien tron|cau hinh he thong)\b/, weight: 3.1 },
    ],
    hitMatchRe: /\b(?:di tuyen|luot di tuyen|dms|2fa|hai lop|tai lieu noi bo|thu muc con|khao sat|tham do|tep dinh kem|dinh kem|phong ban|chuc vu|truong tuy chinh|truong bo sung|truong rieng|custom field|mau in|bien tron)\b/,
  },
  {
    id: 'crm_account',
    queryPatterns: [
      { re: /\b(?:ho so khach hang|nhap excel khach hang|nhap tep excel khach hang|tep excel khach hang|nhap excel.*khach|xuat excel.*khach|nguoi lien he|lien he dau tien|moi quan he khach hang|nguon khach hang|du lieu nhay cam|che so dien thoai|an so dien thoai|bi an so dien thoai|che dau sao|an email|che email|trung sdt|trung so dien thoai|khach hang rieng tu|khach rieng tu|chuyen giao khach hang)\b/, weight: 3.2 },
      { re: /\b(?:khach hang|khach cu|khach moi)\b/, weight: 2.0 },
    ],
    hitMatchRe: /\b(?:khach hang|nguoi lien he|moi quan he|du lieu nhay cam|bao mat thong tin)\b/,
  },
];

export function computeModuleBitmask(textNorm: string): number {
  let mask = 0;
  for (let i = 0; i < MODULE_FAMILIES.length; i++) {
    if (MODULE_FAMILIES[i]!.hitMatchRe.test(textNorm)) {
      mask |= 1 << i;
    }
  }
  return mask;
}

export function detectTargetModules(query: string): ModuleRouteResult {
  const q = normalizeRouteText(query);
  const scored: Array<{ id: ModuleFamilyId; idx: number; score: number }> = [];

  for (let i = 0; i < MODULE_FAMILIES.length; i++) {
    const spec = MODULE_FAMILIES[i]!;
    if (spec.negativeQueryRe?.test(q)) continue;
    let best = 0;
    let extra = 0;
    for (const p of spec.queryPatterns) {
      if (p.re.test(q)) {
        if (p.weight > best) {
          extra += best * 0.25;
          best = p.weight;
        } else {
          extra += p.weight * 0.25;
        }
      }
    }
    const total = best + extra;
    if (total > 0) scored.push({ id: spec.id, idx: i, score: Number(total.toFixed(2)) });
  }

  scored.sort((a, b) => b.score - a.score);
  const primary = scored[0]?.id ?? null;
  const secondScore = scored[1]?.score ?? 0;
  const topScore = scored[0]?.score ?? 0;
  const isSingleModule =
    primary !== null &&
    topScore >= 2.8 &&
    (scored.length === 1 || topScore >= secondScore * 1.45 || (scored.length === 2 && scored[1]!.id === 'crm_account' && scored[1]!.score <= 2.2 && topScore >= 2.8));

  const primaryBit = scored.length > 0 ? 1 << scored[0]!.idx : 0;
  let secondaryMask = 0;
  let matchedMask = 0;
  for (let i = 0; i < scored.length; i++) {
    const bit = 1 << scored[i]!.idx;
    matchedMask |= bit;
    if (i > 0) secondaryMask |= bit;
  }
  // Strictly treat crm_account-only hits as foreign when another single module is targeted.
  // Hits belonging to BOTH the primary module and crm_account already match (hitMask & primaryBit) !== 0 above.
  const foreignMask = ~matchedMask;
  const primaryBonus = topScore >= 3.2 ? 20 : 14;

  const scoreHitByMask = (hitMask: number): number => {
    if (scored.length === 0 || hitMask === 0) return 0;
    if ((hitMask & primaryBit) !== 0) return primaryBonus;
    if ((hitMask & secondaryMask) !== 0) return 10;
    if (isSingleModule && (hitMask & foreignMask) !== 0) return -48;
    return 0;
  };

  const scoreHit = (titleNorm: string, categoryNorm: string): number => {
    if (scored.length === 0) return 0;
    return scoreHitByMask(computeModuleBitmask(`${titleNorm} ${categoryNorm}`));
  };

  return {
    primary,
    matched: scored.map(({ id, score }) => ({ id, score })),
    isSingleModule,
    scoreHit,
    scoreHitByMask,
  };
}
