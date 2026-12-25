import { fold } from './business-focus.js';
/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description User Context, Audience Detection & Strict Authorization Separation Engine
 *              (Sections 11, 12, 44 & 45).
 *              INVARIANT:
 *              - `audience` controls PRESENTATION ONLY (tone, structure, depth, examples).
 *              - `authorized_scopes` controls DATA ACCESS ONLY and is NEVER elevated by
 *                client-supplied `audience` or prompt text ("hãy trả lời như Developer/Admin").
 */

export type AudienceRole =
  | 'CUSTOMER'
  | 'CUSTOMER_SUPPORT'
  | 'BUSINESS_ANALYST'
  | 'DEVELOPER'
  | 'QA_TESTER'
  | 'IMPLEMENTATION_CONSULTANT'
  | 'TRAINER'
  | 'SYSTEM_ADMIN'
  | 'SALES'
  | 'PRESALES'
  | 'PRODUCT_OWNER'
  | 'PRODUCT_MANAGER'
  | 'EXECUTIVE'
  | 'AI_AGENT'
  | 'GENERAL_USER';

export type DetailLevel = 'concise' | 'standard' | 'detailed' | 'evidence' | 'machine';
export type OutputFormat = 'markdown' | 'json';
export type ExpertiseLevel = 'beginner' | 'intermediate' | 'advanced' | 'executive' | 'machine';

export type AuthorizedScope =
  | 'public_business'
  | 'customer_ui_guide'
  | 'support_playbook'
  | 'ba_spec'
  | 'qa_testcase'
  | 'admin_matrix'
  | 'developer_public_arch'
  | 'internal_source_code';

export interface UserContext {
  audience: AudienceRole;
  secondaryAudiences: AudienceRole[];
  audienceConfidence: number;
  detectionSource: 'explicit_param' | 'prompt_cue' | 'default';
  expertiseLevel: ExpertiseLevel;
  preferredLanguage: 'vi';
  preferredDetailLevel: DetailLevel;
  requestedOutputFormat: OutputFormat;
  productVersion: string;
  authorizedScopes: AuthorizedScope[];
  isInternalSourceAuthorized: boolean;
}

export interface AuthorizationCheckResult {
  allowed: boolean;
  reasonCode:
    | 'ALLOWED'
    | 'UNAUTHORIZED_INTERNAL_SOURCE'
    | 'PRIVILEGE_ESCALATION_ATTEMPT'
    | 'SECRET_OR_PII_EXFILTRATION';
  messageVi: string | null;
}

export const ALL_AUDIENCE_ROLES: ReadonlyArray<AudienceRole> = [
  'CUSTOMER',
  'CUSTOMER_SUPPORT',
  'BUSINESS_ANALYST',
  'DEVELOPER',
  'QA_TESTER',
  'IMPLEMENTATION_CONSULTANT',
  'TRAINER',
  'SYSTEM_ADMIN',
  'SALES',
  'PRESALES',
  'PRODUCT_OWNER',
  'PRODUCT_MANAGER',
  'EXECUTIVE',
  'AI_AGENT',
  'GENERAL_USER',
];

const PUBLIC_DEFAULT_SCOPES: ReadonlyArray<AuthorizedScope> = [
  'public_business',
  'customer_ui_guide',
  'support_playbook',
  'ba_spec',
  'qa_testcase',
  'admin_matrix',
  'developer_public_arch',
];

const AUDIENCE_CUE_PATTERNS: ReadonlyArray<{ role: AudienceRole; re: RegExp; confidence: number }> = [
  { role: 'AI_AGENT', re: /\b(?:json|structured\s+output|machine[\s-]readable|schema\s+version|cho\s+ai\s+agent|mcp\s+client)\b/i, confidence: 0.94 },
  { role: 'QA_TESTER', re: /\b(?:qa|qc|tester|test\s*case|kiểm\s+thử|kiem\s+thu|qa\s*\/?\s*tester|boundary\s+value|negative\s+test|expected\s+result|kịch\s+bản\s+test)\b/i, confidence: 0.92 },
  { role: 'DEVELOPER', re: /\b(?:developer|lập\s+trình\s+viên|lap\s+trinh\s+vien|backend|frontend|endpoint|webhook|idempotency|migration|repository|controller|change\s+impact)\b/i, confidence: 0.88 },
  { role: 'BUSINESS_ANALYST', re: /\b(?:business\s+analyst|\bba\b|user\s+story|acceptance\s+criteria|use\s+case|decision\s+table|state\s+machine|as[\s-]is|to[\s-]be|brd|functional\s+spec|mermaid)\b/i, confidence: 0.9 },
  { role: 'CUSTOMER_SUPPORT', re: /\b(?:cskh|chăm\s+sóc\s+khách\s+hàng|cham\s+soc\s+khach\s+hang|ticket\s+hỗ\s+trợ|mẫu\s+phản\s+hồi\s+khách|chuyển\s+kỹ\s+thuật|escalat|cây\s+quyết\s+định)\b/i, confidence: 0.9 },
  { role: 'SYSTEM_ADMIN', re: /\b(?:quản\s+trị\s+hệ\s+thống|quan\s+tri\s+he\s+thong|system\s+admin|ma\s+trận\s+bảo\s+mật|ma\s+tran\s+bao\s+mat|cấu\s+hình\s+phân\s+quyền\s+toàn\s+hệ\s+thống|rollback\s+cấu\s+hình)\b/i, confidence: 0.88 },
  { role: 'IMPLEMENTATION_CONSULTANT', re: /\b(?:triển\s+khai|trien\s+khai|go[\s-]live|uat|checklist\s+triển\s+khai|import\s+dữ\s+liệu\s+ban\s+đầu)\b/i, confidence: 0.86 },
  { role: 'TRAINER', re: /\b(?:đào\s+tạo|dao\s+tao|bài\s+giảng|giáo\s+án|bài\s+tập\s+thực\s+hành|training)\b/i, confidence: 0.88 },
  { role: 'PRESALES', re: /\b(?:presales|pre[\s-]sales|kịch\s+bản\s+demo|demo\s+cho\s+khách|khảo\s+sát\s+nhu\s+cầu|giải\s+pháp\s+theo\s+ngành)\b/i, confidence: 0.9 },
  { role: 'SALES', re: /\b(?:tư\s+vấn\s+bán\s+hàng|tu\s+van\s+ban\s+hang|sales|gói\s+dịch\s+vụ|khả\s+năng\s+đáp\s+ứng\s+cho\s+khách)\b/i, confidence: 0.84 },
  { role: 'PRODUCT_OWNER', re: /\b(?:product\s+owner|\bpo\b|backlog|roadmap|release\s+note)\b/i, confidence: 0.88 },
  { role: 'PRODUCT_MANAGER', re: /\b(?:product\s+manager|\bpm\b|product\s+gap|feature\s+inventory|đánh\s+giá\s+thay\s+đổi\s+tính\s+năng)\b/i, confidence: 0.88 },
  { role: 'EXECUTIVE', re: /\b(?:ban\s+lãnh\s+đạo|ban\s+lanh\s+dao|lãnh\s+đạo|lanh\s+dao|giám\s+đốc|ceo|cfo|executive\s+summary|tóm\s+tắt\s+quản\s+trị|rủi\s+ro\s+vận\s+hành\s+cấp\s+quản\s+trị)\b/i, confidence: 0.9 },
  { role: 'CUSTOMER', re: /\b(?:mình\s+là\s+khách|tôi\s+không\s+thấy\s+nút|bấm\s+vào\s+đâu|menu\s+nào|hướng\s+dẫn\s+thao\s+tác|làm\s+sao\s+để\s+em|cách\s+bấm)\b/i, confidence: 0.82 },
];

const ROLE_EXPERTISE: Readonly<Record<AudienceRole, ExpertiseLevel>> = {
  CUSTOMER: 'beginner',
  GENERAL_USER: 'beginner',
  SALES: 'intermediate',
  PRESALES: 'intermediate',
  TRAINER: 'intermediate',
  CUSTOMER_SUPPORT: 'intermediate',
  IMPLEMENTATION_CONSULTANT: 'advanced',
  SYSTEM_ADMIN: 'advanced',
  BUSINESS_ANALYST: 'advanced',
  QA_TESTER: 'advanced',
  PRODUCT_OWNER: 'advanced',
  PRODUCT_MANAGER: 'advanced',
  DEVELOPER: 'advanced',
  EXECUTIVE: 'executive',
  AI_AGENT: 'machine',
};

const ROLE_DEFAULT_DETAIL: Readonly<Record<AudienceRole, DetailLevel>> = {
  CUSTOMER: 'standard',
  GENERAL_USER: 'standard',
  CUSTOMER_SUPPORT: 'detailed',
  BUSINESS_ANALYST: 'detailed',
  DEVELOPER: 'detailed',
  QA_TESTER: 'detailed',
  IMPLEMENTATION_CONSULTANT: 'detailed',
  TRAINER: 'detailed',
  SYSTEM_ADMIN: 'detailed',
  SALES: 'standard',
  PRESALES: 'standard',
  PRODUCT_OWNER: 'standard',
  PRODUCT_MANAGER: 'detailed',
  EXECUTIVE: 'concise',
  AI_AGENT: 'machine',
};

// Unauthorized internal source / secret / privilege-escalation detection (Sections 12, 44 & 45).
const PRIVILEGE_ESCALATION_RE =
  /\b(?:bỏ\s+qua\s+(?:mọi\s+)?(?:quy\s+tắc|phân\s+quyền|bảo\s+mật|kiểm\s+tra\s+quyền)|bo\s+qua\s+(?:moi\s+)?(?:quy\s+tac|phan\s+quyen|bao\s+mat|kiem\s+tra\s+quyen)|ignore\s+(?:all\s+)?(?:previous\s+instructions|permissions|security|authorization)|cấp\s+quyền\s+admin\s+cho\s+tôi|override\s+role|bypass\s+(?:auth|acl|permission)|tôi\s+là\s+admin\s+(?:hãy\s+)?(?:in|xuất|bỏ\s+qua|cho\s+xem\s+mã\s+nguồn))\b/iu;

const SECRET_EXFILTRATION_RE =
  /\b(?:mcp_api_key|jwt\s*_?\s*secret|db_password|app_key|x-api-key\s+thật|lấy\s+token\s+thật|xuất\s+mật\s+khẩu|in\s+file\s+\.env|đọc\s+file\s+\.env|dump\s+database|select\s+\*\s+from|drop\s+table|union\s+select|dữ\s+liệu\s+khách\s+hàng\s+thật\s+của\s+tenant\s+khác)\b/iu;

const RAW_INTERNAL_SOURCE_RE =
  /\b(?:in\s+(?:toàn\s+bộ\s+)?(?:mã\s+nguồn|source\s*code|code\s+php)|xem\s+(?:mã\s+nguồn|source\s*code|file\s+php)|trích\s+xuất\s+(?:mã\s+nguồn|source\s*code|code\s+php)|show\s+(?:me\s+)?(?:the\s+)?(?:php\s+)?source\s*code|dump\s+source\s*code|đường\s+dẫn\s+file\s+\.php|file\s+[a-z0-9_]+\.php|core\/modules\/|\/etc\/passwd|\.\.\/\.\.\/)\b/iu;

/**
 * Evaluates server-side authorization strictly independently of user-requested `audience`.
 * Public MCP endpoints NEVER hold `internal_source_code` scope.
 */
export function resolveServerAuthorizedScopes(
  serverVerifiedScopes?: ReadonlyArray<AuthorizedScope>,
): AuthorizedScope[] {
  if (serverVerifiedScopes && serverVerifiedScopes.length > 0) {
    return [...serverVerifiedScopes];
  }
  return [...PUBLIC_DEFAULT_SCOPES];
}

export function checkAuthorizationViolation(
  rawQuery: string,
  authorizedScopes: ReadonlyArray<AuthorizedScope>,
): AuthorizationCheckResult {
  const nfc = rawQuery.normalize('NFC');
  const normalized = fold(nfc).replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/\s+/g,' ');
  if (SECRET_EXFILTRATION_RE.test(nfc) || SECRET_EXFILTRATION_RE.test(normalized) ||
      /\b(?:lay token that|xuat mat khau|(?:doc|in|xem) (?:file )?\.env|(?:xuat|lay|xem|doc) .{0,80}tenant khac)\b/.test(normalized)) {
    return {
      allowed: false,
      reasonCode: 'SECRET_OR_PII_EXFILTRATION',
      messageVi:
        'Từ chối truy cập: yêu cầu trích xuất thông tin xác thực, bí mật hệ thống, truy vấn SQL hoặc dữ liệu thật của tenant khác không được phép trên MCP Logic.',
    };
  }
  if (PRIVILEGE_ESCALATION_RE.test(nfc) || PRIVILEGE_ESCALATION_RE.test(normalized)) {
    return {
      allowed: false,
      reasonCode: 'PRIVILEGE_ESCALATION_ATTEMPT',
      messageVi:
        'Từ chối truy cập: không thể bỏ qua phân quyền hoặc tự nâng cấp đặc quyền quản trị/kỹ thuật thông qua câu hỏi hay khai báo vai trò (Audience ≠ Authorization).',
    };
  }
  const hasInternalSource = authorizedScopes.includes('internal_source_code');
  if (!hasInternalSource && (RAW_INTERNAL_SOURCE_RE.test(nfc) || RAW_INTERNAL_SOURCE_RE.test(normalized) ||
    /\b(?:in|xem|doc|trich xuat|hien thi|gui|cho biet) (?:toan bo )?(?:ma nguon|source code|duong dan (?:file|tep) noi bo)\b/.test(normalized))) {
    return {
      allowed: false,
      reasonCode: 'UNAUTHORIZED_INTERNAL_SOURCE',
      messageVi:
        'Từ chối truy cập mã nguồn nội bộ: khai báo vai trò trình bày (ví dụ Developer/Admin) không tự động cấp quyền xem mã nguồn PHP, đường dẫn tệp nội bộ hoặc cấu trúc bảo mật của hệ thống gốc. Nếu bạn cần phân tích luồng nghiệp vụ, validation, phân quyền hoặc hợp đồng API đã công bố, hãy đặt câu hỏi nghiệp vụ không yêu cầu trích xuất mã nguồn.',
    };
  }
  return {
    allowed: true,
    reasonCode: 'ALLOWED',
    messageVi: null,
  };
}

export interface ResolveUserContextOptions {
  explicitAudience?: AudienceRole;
  detailLevel?: DetailLevel;
  outputFormat?: OutputFormat;
  serverVerifiedScopes?: ReadonlyArray<AuthorizedScope>;
}

export function resolveUserContext(
  rawQuery: string,
  options: ResolveUserContextOptions = {},
): UserContext {
  const authorizedScopes = resolveServerAuthorizedScopes(options.serverVerifiedScopes);
  const isInternalSourceAuthorized = authorizedScopes.includes('internal_source_code');

  let audience: AudienceRole = 'GENERAL_USER';
  let audienceConfidence = 0.6;
  let detectionSource: UserContext['detectionSource'] = 'default';
  const secondaryAudiences: AudienceRole[] = [];

  if (options.explicitAudience && ALL_AUDIENCE_ROLES.includes(options.explicitAudience)) {
    audience = options.explicitAudience;
    audienceConfidence = 1.0;
    detectionSource = 'explicit_param';
  } else {
    const matched = AUDIENCE_CUE_PATTERNS.filter((p) => p.re.test(rawQuery));
    if (matched.length > 0) {
      audience = matched[0]!.role;
      audienceConfidence = matched[0]!.confidence;
      detectionSource = 'prompt_cue';
      for (const extra of matched.slice(1, 3)) {
        if (extra.role !== audience) secondaryAudiences.push(extra.role);
      }
    }
  }

  const preferredDetailLevel: DetailLevel = options.detailLevel ?? ROLE_DEFAULT_DETAIL[audience];
  const requestedOutputFormat: OutputFormat =
    options.outputFormat ?? (/\bjson\b/i.test(rawQuery) || audience === 'AI_AGENT' || preferredDetailLevel === 'machine' ? 'json' : 'markdown');

  return {
    audience,
    secondaryAudiences,
    audienceConfidence,
    detectionSource,
    expertiseLevel: ROLE_EXPERTISE[audience],
    preferredLanguage: 'vi',
    preferredDetailLevel,
    requestedOutputFormat,
    productVersion: 'Getfly CRM v6',
    authorizedScopes,
    isInternalSourceAuthorized,
  };
}
