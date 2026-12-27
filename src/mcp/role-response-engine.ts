import type {BusinessFacts} from "./semantic.js";
import type {Presentation} from "./presentation.js";
import {deliver} from './deliverable.js';

import type { RuleReview } from './reviewed-rules.js';
/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Adaptive Role-Aware Presentation & Response Validator Engine
 *              (Sections 13–41: Single Source of Truth -> 15 Audience Views).
 *              INVARIANTS:
 *              1. NEVER changes core business truth/conclusions between audiences.
 *              2. NEVER invents UI menu paths, buttons, SLA promises, pricing, or ROI.
 *              3. NEVER leaks internal PHP paths, class names, SQL, or secrets to
 *                 unauthorized scopes.
 *              4. Enforces single authoritative AnswerStatus and valid JSON for AI_AGENT.
 */

import type { AnswerStatus } from './answer-status.js';
import type { CompletenessValidationResult } from './answer-completeness.js';
import { getScreens } from './loader.js';
import { normalizeVi } from './search.js';
import {
  buildStructuredOutput,
  validateStructuredOutput,
  type StructuredEvidenceRef,
  type UniversalStructuredResponse,
} from './structured-output.js';
import type { AudienceRole, UserContext } from './user-context.js';

export interface RoleFactBundle {
  procedure?: ReturnType<typeof import('./document-procedure.js').documentProcedure>;
  subgoals?:import('./requirements.js').Goal[];
  gaps?:string[]; business?:BusinessFacts; constraints?:Presentation;
  review?: RuleReview;
  query: string;
  status: AnswerStatus;
  reasonCode: string;
  primaryIntent: string;
  domainScope: string;
  entities: string[];
  conditions: string[];
  relatedModules: string[];
  coreSummaryVi: string;
  detailsVi: string[];
  exceptionsVi: string[];
  evidence: StructuredEvidenceRef[];
  completeness?: CompletenessValidationResult;
  hasBlockingCondition?: boolean;
  isDestructiveAction?: boolean;
  knowledgeVersion: string;
  verifiedAt: string;
}

export interface RoleValidationResult {
  valid: boolean;
  violations: string[];
}

export interface VerifiedUiScreenHint {
  moduleNameVi: string;
  menuPathVi: string;
  screenNameVi: string;
  actionsVi: string[];
  visibilityNoteVi?: string;
}

/**
 * 15 Source-Verified UI Navigation Paths & Action Buttons audited directly from
 * Getfly CRM v6 Frontend Sidebar, Settings, Finance Menu & Vietnamese localization.
 * ZERO fabricated menus, ZERO internal code paths.
 */
const VERIFIED_UI_NAVIGATION_CATALOG: ReadonlyArray<{
  keywords: RegExp;
  hint: VerifiedUiScreenHint;
}> = [
  {
    keywords: /\b(?:don hang|ban hang|mua hang|pos|ban le)\b/,
    hint: {
      moduleNameVi: 'Đơn hàng (Bán / Mua / Bán lẻ POS)',
      menuPathVi: 'Bán hàng (F4) → Bán hàng | Bán hàng → Mua hàng | Bán hàng → Bán lẻ (khi bật POS)',
      screenNameVi: 'Danh sách & Chi tiết đơn hàng',
      actionsVi: ['Thêm mới', 'Duyệt đơn hàng', 'Thanh toán', 'Tạo phiếu xuất kho', 'Tạo vận đơn', 'Tạo hóa đơn', 'Cập nhật'],
      visibilityNoteVi: 'Mục Bán lẻ chỉ hiển thị khi hệ thống bật bán lẻ POS và tài khoản có quyền tạo đơn bán + phân hệ kho.',
    },
  },
  {
    keywords: /\b(?:khach hang|lien he|so dien thoai|du lieu nhay cam|che so|an so)\b/,
    hint: {
      moduleNameVi: 'Khách hàng & Liên hệ',
      menuPathVi: 'Khách hàng (F2) → Danh sách khách hàng',
      screenNameVi: 'Danh sách & Chi tiết khách hàng',
      actionsVi: ['Thêm mới', 'Tải xuống danh sách khách hàng', 'Tạo cơ hội', 'Tạo công việc', 'Thêm báo giá', 'Thêm đơn hàng', 'Giao việc cho Autofly'],
      visibilityNoteVi: 'Nút Tải xuống danh sách khách hàng và hiển thị số điện thoại/email thật phụ thuộc nhóm quyền tải xuống & quyền đọc dữ liệu nhạy cảm.',
    },
  },
  {
    keywords: /\b(?:cong viec|du an|mau quy trinh|nguoi thuc hien|nhan viec|kanban|lich hen)\b/,
    hint: {
      moduleNameVi: 'Công việc & Dự án',
      menuPathVi: 'Công việc (F9) → Dashboard | Dự án | Timeline | Lịch hẹn',
      screenNameVi: 'Dashboard công việc, Dự án & Chi tiết công việc',
      actionsVi: ['Thêm mới', 'Thêm công việc', 'Thêm dự án', 'Chuyển người nhận việc', 'Hủy công việc', 'Sao chép', 'Cập nhật'],
    },
  },
  {
    keywords: /\b(?:quy tien|ton quy|so du dau ky|ngay chot|phieu thu|phieu chi|chuyen quy|ngan sach|yeu cau chi phi)\b/,
    hint: {
      moduleNameVi: 'Quỹ, Thu/Chi, Ngân sách & Yêu cầu chi phí',
      menuPathVi: 'Tài chính → Quỹ | Phiếu Thu | Phiếu Chi | Ngân Sách | Yêu Cầu Chi Phí',
      screenNameVi: 'Quản lý Quỹ & Phiếu Thu/Chi/Chuyển quỹ',
      actionsVi: ['Thêm mới', 'Tạo phiếu Thu', 'Tạo phiếu Chi', 'Duyệt', 'Nhập quỹ', 'Xuất quỹ', 'Báo hủy', 'Tải xuống'],
    },
  },
  {
    keywords: /\b(?:bao cao tai chinh|so cai|nhat ky chung|hach toan|cong no|tai khoan ke toan|can doi)\b/,
    hint: {
      moduleNameVi: 'Kế toán, Công nợ, Sổ cái & Báo cáo tài chính',
      menuPathVi: 'Tài chính → Công nợ | Sổ cái | Báo cáo tài chính',
      screenNameVi: 'Công nợ, Sổ cái (Hạch toán) & Báo cáo tài chính',
      actionsVi: ['Thêm mới', 'Cập nhật', 'Tính lại công nợ', 'Cập nhật chỉ tiêu', 'Thêm tiêu chí', 'Tải xuống'],
    },
  },
  {
    keywords: /\b(?:kho hang|ton kho|nhap kho|xuat kho|chuyen kho|kiem kho|gia von|xuat nhap ton|the kho)\b/,
    hint: {
      moduleNameVi: 'Kho hàng',
      menuPathVi: 'Kho (F6) → Kho | Nhập Kho | Xuất Kho | Chuyển Kho | Kiểm Kho | Tồn Kho | Thẻ Kho | Bảng Xuất Nhập Tồn',
      screenNameVi: 'Quản lý kho, Phiếu kho & Bảng Xuất Nhập Tồn',
      actionsVi: ['Thêm mới', 'Nhập Kho', 'Xuất Kho', 'Chuyển Kho', 'Duyệt', 'Báo hủy', 'Thiết lập quy trình'],
    },
  },
  {
    keywords: /\b(?:bang luong|luong|thuc linh|tam ung|cham cong|chot cong|nhan su|phep nam|nghi khong|thue tncn|bao hiem|don tu)\b/,
    hint: {
      moduleNameVi: 'Nhân sự, Chấm công & Tiền lương (HRM)',
      menuPathVi: 'HRM → Nhân Sự | Chấm công theo ca | Lương thưởng | Tạm ứng lương | Thuế | Bảo hiểm',
      screenNameVi: 'Bảng chấm công theo ca, Bảng lương & Phiếu tạm ứng lương',
      actionsVi: ['Chốt công', 'Thêm mới bảng lương', 'Tính lại bảng lương', 'Chốt bảng lương', 'Tải xuống file Excel / PDF', 'Cài đặt hiển thị'],
    },
  },
  {
    keywords: /\b(?:phan quyen|nhom quyen|cau hinh he thong|cai dat|khoa hach toan|2fa|truong tuy chinh)\b/,
    hint: {
      moduleNameVi: 'Cài đặt hệ thống & Phân quyền',
      menuPathVi: 'Cài đặt → Cấu hình hệ thống | Phân quyền (Nhóm quyền / Danh sách người dùng) | Định nghĩa dữ liệu',
      screenNameVi: 'Cấu hình hệ thống & Phân quyền',
      actionsVi: ['Thêm mới', 'Lưu', 'Lưu cấu hình', 'Lưu và áp dụng', 'Cập nhật', 'Tải lên số dư đầu kỳ'],
      visibilityNoteVi: 'Biểu tượng Cài đặt ở đáy thanh menu trái chỉ hiển thị khi tài khoản được cấp ít nhất một quyền quản trị hoặc cấu hình.',
    },
  },
  {
    keywords: /\b(?:google sheets?|bang tinh google|google translate|kiotviet|misa|safebooks|giao van|ghn|ghtk|viettel post|j t express)\b/,
    hint: {
      moduleNameVi: 'Tích hợp phần mềm & Đối tác',
      menuPathVi: 'Cài đặt → Tích hợp → Tích hợp phần mềm khác (chọn đúng đối tác như Google Sheets / Google Sheets v2 / KiotViet / Google Translate)',
      screenNameVi: 'Cấu hình tích hợp đối tác',
      actionsVi: ['Kết nối', 'Kích hoạt', 'Tải file JSON', 'Thêm trường dữ liệu', 'Đồng bộ ngay', 'Đặt lại dòng đọc', 'Cập nhật'],
    },
  },
  {
    keywords: /\b(?:autofly|automation|tu dong hoa)\b/,
    hint: {
      moduleNameVi: 'Marketing Automation & Autofly - đồng nghiệp số (AI)',
      menuPathVi: 'Marketing (F3) → Marketing Automation (kịch bản tự động) | Trong Chi tiết Khách hàng/Công việc (Autofly AI) | Cài đặt → Tích hợp → Tích hợp AI',
      screenNameVi: 'Danh sách Automation & Panel Autofly - đồng nghiệp số',
      actionsVi: ['Thêm mới', 'Lưu nháp', 'Lưu cấu hình', 'Giao việc cho Autofly', 'Kết nối AI', 'Xác nhận và lưu'],
    },
  },
  {
    keywords: /\b(?:bao gia|hop dong)\b/,
    hint: {
      moduleNameVi: 'Báo giá & Hợp đồng',
      menuPathVi: 'Bán hàng → Báo giá | Hợp đồng bán | Hợp đồng mua',
      screenNameVi: 'Danh sách & Chi tiết Báo giá / Hợp đồng',
      actionsVi: ['Thêm mới', 'Duyệt', 'Chia sẻ báo giá', 'Tạo hợp đồng', 'Tạo đơn hàng', 'Sao chép'],
    },
  },
  {
    keywords: /\b(?:san pham|chinh sach gia|bang gia|tich diem|qua tang)\b/,
    hint: {
      moduleNameVi: 'Sản phẩm, Chính sách bán hàng & Bảng giá',
      menuPathVi: 'Bán hàng → Sản Phẩm | Chính Sách Bán Hàng | Bảng giá bán lẻ',
      screenNameVi: 'Danh sách sản phẩm & Chính sách giá',
      actionsVi: ['Thêm mới', 'Cập nhật', 'Sao chép', 'In mã vạch', 'Tạo báo giá'],
    },
  },
  {
    keywords: /\b(?:chien dich|co hoi|email marketing|sms marketing|zns|optin form|landing page)\b/,
    hint: {
      moduleNameVi: 'Marketing: Chiến dịch, Cơ hội & Optin Form',
      menuPathVi: 'Marketing (F3) → Chiến dịch | Cơ hội | Email Marketing | SMS Marketing | Zns | Optin form',
      screenNameVi: 'Quản lý Chiến dịch, Cơ hội & Kênh gửi',
      actionsVi: ['Thêm mới', 'Tự động phân chia theo %', 'Chuyển người phụ trách', 'Sao chép cơ hội', 'Gửi ngay'],
    },
  },
  {
    keywords: /\b(?:kpi|kpi v3)\b/,
    hint: {
      moduleNameVi: 'KPI',
      menuPathVi: 'KPI (F7) → KPI v3 (khi bật KPI v3) hoặc KPI (F7) → Danh sách / Sơ đồ',
      screenNameVi: 'Bảng KPI phòng ban & cá nhân',
      actionsVi: ['Thêm mới', 'Sửa KPI', 'Tính lại Kpi', 'Chốt KPI', 'Cập nhật'],
    },
  },
  {
    keywords: /\b(?:ticket|sla|bao hanh|tong dai|phieu yeu cau|workflow)\b/,
    hint: {
      moduleNameVi: 'CSKH, Bảo hành, Ticket & Phiếu yêu cầu',
      menuPathVi: 'CSKH → Support Ticket | Quản lý bảo hành | Tổng đài | Phiếu yêu cầu → Phiếu yêu cầu / Danh sách quy trình',
      screenNameVi: 'Support Ticket, Bảo hành & Quy trình duyệt phiếu yêu cầu',
      actionsVi: ['Thêm mới', 'Tạo công việc', 'Thêm bước', 'Sao chép', 'Cập nhật'],
    },
  },
];

/**
 * Looks up ONLY source-verified UI navigation paths & screens (from audited FE menu catalog
 * + `knowledge/vi/screens.json`). Never fabricates UI menus or button names.
 */
export function findVerifiedUiHints(query: string, entities: readonly string[], limit = 2): VerifiedUiScreenHint[] {
  const qNorm = normalizeVi(`${query} ${entities.join(' ')}`);
  const results: VerifiedUiScreenHint[] = [];

  for (const entry of VERIFIED_UI_NAVIGATION_CATALOG) {
    if (entry.keywords.test(qNorm)) {
      results.push(entry.hint);
      if (results.length >= limit) return results;
    }
  }

  if (results.length === 0) {
    const screens = getScreens();
    const qTokens = new Set(qNorm.split(' ').filter((w) => w.length >= 2));
    const scored: Array<{ score: number; hint: VerifiedUiScreenHint }> = [];
    for (const s of screens) {
      const sNorm = normalizeVi(`${s.featureGroupVi} ${s.screenNameVi}`);
      let score = 0;
      for (const tok of qTokens) {
        if (sNorm.includes(tok)) score += 1;
      }
      if (score >= 2) {
        scored.push({
          score,
          hint: {
            moduleNameVi: s.featureGroupVi,
            menuPathVi: s.screenNameVi,
            screenNameVi: s.screenNameVi,
            actionsVi: s.requiredPermissionsVi.slice(0, 4),
          },
        });
      }
    }
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => x.hint);
  }

  return results;
}

const AUDIENCE_LABEL_VI: Readonly<Record<AudienceRole, string>> = {
  CUSTOMER: 'Khách hàng / Người dùng cuối',
  CUSTOMER_SUPPORT: 'Chăm sóc khách hàng (CSKH)',
  BUSINESS_ANALYST: 'Business Analyst (BA)',
  DEVELOPER: 'Developer (Kiến trúc & Tích hợp)',
  QA_TESTER: 'QA / Tester',
  IMPLEMENTATION_CONSULTANT: 'Tư vấn triển khai',
  TRAINER: 'Đào tạo người dùng',
  SYSTEM_ADMIN: 'Quản trị hệ thống (Admin)',
  SALES: 'Kinh doanh (Sales)',
  PRESALES: 'Tư vấn giải pháp (Presales)',
  PRODUCT_OWNER: 'Product Owner (PO)',
  PRODUCT_MANAGER: 'Product Manager (PM)',
  EXECUTIVE: 'Ban lãnh đạo (Executive)',
  AI_AGENT: 'AI Agent / MCP Client',
  GENERAL_USER: 'Người dùng chung',
};

/**
 * Generates an adaptive role-specific advisory overlay derived STRICTLY from the verified
 * Single Source of Truth `facts` without modifying any core business rule or conclusion.
 */
export function renderRoleAdaptiveSection(
  userContext: UserContext,
  facts: RoleFactBundle,
): string[] {
  const { audience, preferredDetailLevel } = userContext;

  // Never append role overlays on non-found refusals except explicit guidance
  if (
    facts.status === 'OUT_OF_DOMAIN' ||
    facts.status === 'ACCESS_DENIED' ||
    facts.status === 'INVALID_QUERY' ||
    facts.status === 'KNOWLEDGE_GAP'
  ) {
    return [];
  }

  // Concise mode skips verbose role scaffolding (Section 10 & 39)
  if (preferredDetailLevel === 'concise' && audience !== 'EXECUTIVE') {
    return [];
  }

  const targetEntity = facts.entities[0] ?? 'nghiệp vụ được hỏi';
  const uiHints = findVerifiedUiHints(facts.query, facts.entities, 2);
  const lines: string[] = [
    '',
    `### Góc nhìn phù hợp đối tượng: ${AUDIENCE_LABEL_VI[audience]} (\`${audience}\`)`,
  ];

  switch (audience) {
    case 'CUSTOMER':
    case 'GENERAL_USER': {

      if (uiHints.length > 0) {
        const h = uiHints[0]!;
        lines.push(
          `- **Đường dẫn menu đã xác minh**: **${h.menuPathVi}** (Màn hình: **${h.screenNameVi}**).`,
        );
        if (h.actionsVi.length > 0) {
          lines.push(`- **Nút thao tác chính trên màn hình**: ${h.actionsVi.join(', ')}.`);
        }
        if (h.visibilityNoteVi) {
          lines.push(`- **Điều kiện hiển thị**: ${h.visibilityNoteVi}`);
        }
      } else {
        lines.push(
          '- **Lưu ý đường dẫn giao diện**: Đường dẫn menu cụ thể có thể thay đổi theo phân quyền tài khoản của bạn; nếu không thấy mục chức năng, vui lòng kiểm tra quyền với Quản trị viên hệ thống.',
        );
      }
      if (facts.isDestructiveAction) {
        lines.push(
          '- **Cảnh báo an toàn dữ liệu**: Thao tác xóa/hủy/chốt có thể ảnh hưởng chứng từ liên quan (tồn kho, công nợ, quỹ tiền, báo cáo). Hãy kiểm tra kỹ trạng thái và điều kiện trước khi xác nhận.',
        );
      }
      lines.push(
        '- **Khi cần hỗ trợ thêm**: Nếu đã kiểm tra điều kiện trên màn hình nhưng vẫn không thực hiện được, hãy chụp ảnh thông báo lỗi và gửi Quản trị viên (kiểm tra phân quyền/cấu hình) hoặc bộ phận CSKH.',
      );
      break;
    }

    case 'CUSTOMER_SUPPORT': {
      lines.push(
        `- **Phân loại nhóm sự cố cần khoanh vùng**: Lỗi sử dụng | Lỗi phân quyền | Lỗi cấu hình | Lỗi dữ liệu | Lỗi tích hợp | Giới hạn tính năng (chỉ kết luận lỗi hệ thống khi đã loại trừ 6 nhóm trên).`,
        `- **Cây quyết định kiểm tra theo thứ tự (Support Decision Tree)** cho **${targetEntity}**:`,
        '  1. Kiểm tra **Quyền tài khoản & phạm vi dữ liệu** (nhóm quyền, phụ trách/phòng ban, bảo mật trường nhạy cảm).',
        '  2. Kiểm tra **Trạng thái hiện tại & điều kiện chặn** (đã duyệt, đã xuất kho, đã khóa kỳ/dự án, đã chốt số dư).',
        '  3. Kiểm tra **Cấu hình phân hệ / Tích hợp** đang bật hay tắt trên hệ thống của khách hàng.',
        '  4. Kiểm tra **Dữ liệu đầu vào & chứng từ liên kết** (ngày chứng từ, mã tham chiếu, bản ghi trùng).',
        '- **Thông tin cần thu thập cho ticket trước khi chuyển kỹ thuật**: Tên màn hình, tài khoản thao tác, mã chứng từ/ID bản ghi, thời điểm thao tác, ảnh chụp thông báo lỗi và cấu hình liên quan.',
        `- **Gợi ý phản hồi khách hàng (an toàn, không cam kết SLA ngoài chính sách)**: "Hệ thống Getfly CRM áp dụng quy tắc: ${facts.coreSummaryVi} Bạn vui lòng kiểm tra các điều kiện trên hoặc gửi mã chứng từ để bộ phận hỗ trợ kiểm tra chi tiết."`,
      );
      break;
    }

    case 'BUSINESS_ANALYST': {
      lines.push(
        `- **Phân định phạm vi**: Đối chiếu phần có bằng chứng ở trên (**AS-IS**). Mọi đề xuất thay đổi quy tắc mới cần tách riêng sang **TO-BE / GAP** và không coi là tính năng đang tồn tại.`,
        `- **Cấu trúc đặc tả nghiệp vụ (${targetEntity})**:`,
        `  - **Điều kiện tiên quyết & ranh giới**: ${facts.conditions.length > 0 ? facts.conditions.join('; ') : 'Theo phân quyền thao tác và trạng thái hợp lệ nêu trong kết luận chính.'}`,
        `  - **Ngoại lệ / Điều kiện chặn**: ${facts.exceptionsVi.length > 0 ? facts.exceptionsVi.slice(0, 3).join('; ') : 'Kiểm tra đầy đủ điều kiện chặn quyền, trạng thái và khóa kỳ trước khi ghi nhận tác động.'}`,
        `  - **Phân hệ liên quan (Impact Scope)**: ${facts.relatedModules.length > 0 ? facts.relatedModules.join(', ') : targetEntity}.`,
      );
      if (facts.review?.blockers.length) {
        lines.push('| Điều kiện | Kết quả |','|---|---|',
          ...facts.review.blockers.map(b=>'| '+b+' | Chặn thao tác |'),
          '| Đủ quyền, chưa thấy điều kiện chặn | Tiếp tục kiểm tra dữ liệu thực tế |');
      }
      if (facts.hasBlockingCondition) {
        lines.push(
          '```mermaid',
          'flowchart LR',
          '  A["Kiểm tra Quyền & Trạng thái"] --> B{"Có điều kiện chặn?"}',
          '  B -->|"Có"| C["Chặn thao tác — KHÔNG phát sinh tác động liên phân hệ"]',
          '  B -->|"Không"| D["Thực thi thao tác & cập nhật chứng từ liên kết"]',
          '```',
        );
      }
      break;
    }

    case 'DEVELOPER': {
      lines.push(
        `- **Phạm vi truy cập kỹ thuật (Authorization Boundary)**: ${
          userContext.isInternalSourceAuthorized
            ? 'Phiên có quyền xem ánh xạ kỹ thuật nội bộ.'
            : 'Phiên công khai chỉ cung cấp quy tắc và tài liệu nghiệp vụ. Không cung cấp mã nguồn, tên tệp hay cấu trúc dữ liệu nội bộ.'
        }`,
        `- **Checklist triển khai / Change Impact (${targetEntity})**:`,
        '  1. **Kênh gọi & xác thực**: Xác định kênh thao tác và cơ chế xác thực từ hợp đồng tích hợp được cấp quyền.',
        '  2. **Validation & Authorization**: Giữ nhất quán kiểm tra quyền + phạm vi dữ liệu + điều kiện chặn ở tầng Backend Service (không phụ thuộc kiểm tra phía giao diện).',
        '  3. **Tác động đồng bộ vs bất đồng bộ**: Tách biệt giao dịch ghi chứng từ cốt lõi với sự kiện/hàng đợi cập nhật liên phân hệ, tồn kho, công nợ và báo cáo; chỉ coi là có tác động sau khi điều kiện chặn được giải tỏa.',
        '  4. **Kiểm thử hồi quy cần chạy**: Test quyền hạn, trạng thái biên, dữ liệu rỗng/null, và tương thích ngược giữa các kênh.',
      );
      break;
    }

    case 'QA_TESTER': {
      lines.push('Dữ liệu kiểm thử đề xuất cho '+targetEntity+'. Dùng môi trường thử nghiệm.',
        ...(facts.review?.blockers??[]).map((b,i)=>'TC-BLOCK-'+(i+1)+' • '+b+' Thử thao tác và kiểm tra bị chặn.'),
        'Các kịch bản sau là giả thuyết cần xác minh với cấu hình thực tế.');
      lines.push(
        `- **Bộ Test Case đề xuất từ quy tắc đã xác minh** _(Trạng thái: \`GENERATED_NOT_EXECUTED\` — chưa chạy thực tế, không tính là PASS)_:`,
        `  - **TC-POS-01 (Positive / Main Flow)**: Thực hiện đúng quyền, đúng trạng thái hợp lệ trên **${targetEntity}** → Kỳ vọng: hệ thống chấp nhận và phản ánh đúng quy tắc chính đã nêu.`,
        `  - **TC-NEG-01 (Negative / Blocking)**: Thực hiện khi thiếu quyền hoặc vi phạm điều kiện chặn → Kỳ vọng: hệ thống chặn thao tác, hiển thị cảnh báo và KHÔNG làm sai lệch dữ liệu liên phân hệ.`,
        `  - **TC-BVA-01 (Boundary / Equivalence)**: Kiểm tra giá trị biên (${facts.conditions.length > 0 ? facts.conditions.join(', ') : 'giá trị 0, rỗng, trùng mốc ngày chốt, giới hạn số lượng'}) → Kỳ vọng: khớp chính xác quy tắc ranh giới đã xác minh.`,
        `  - **TC-CHAN-01 (Cross-Channel / Permission)**: Đối chiếu hành vi giữa Web, Excel và API (nếu áp dụng) để đảm bảo không lệch quyền bảo mật trường nhạy cảm.`,
      );
      break;
    }

    case 'IMPLEMENTATION_CONSULTANT':
    case 'TRAINER': {
      lines.push(
        audience === 'IMPLEMENTATION_CONSULTANT'
          ? `- **Checklist triển khai thực tế (${targetEntity})**:`
          : `- **Khung bài đào tạo thực hành (${targetEntity} — Cấp độ Cơ bản → Nâng cao)**:`,
        '  1. **Phân định cấu hình**: Xác nhận đâu là hành vi mặc định của Getfly CRM v6 và đâu là cài đặt riêng từng doanh nghiệp (không suy diễn cấu hình tenant khi chưa kiểm tra thực tế).',
        '  2. **Thiết lập phân quyền & dữ liệu mẫu**: Cấu hình nhóm quyền tối thiểu cần thiết và kiểm thử trên **dữ liệu mẫu giả lập** trước khi đưa vào vận hành thật (UAT / Go-live).',
        '  3. **Tiêu chí nghiệm thu / hoàn thành**: Người dùng thực hiện được luồng chuẩn, nhận diện đúng lỗi thường gặp và biết điều kiện chặn an toàn.',
      );
      break;
    }

    case 'SYSTEM_ADMIN': {
      lines.push(
        `- **Lưu ý Quản trị & Ma trận Bảo mật đa kênh (${targetEntity})**:`,
        '  - **Phạm vi kiểm tra độc lập 8 kênh**: `Web` | `Mobile` | `Excel` | `OpenAPI` | `Internal API` | `Integration` | `Automation` | `Report` (không mặc định cấu hình ẩn/chặn trên giao diện Web tự áp dụng cho OpenAPI hoặc tác vụ chạy nền).',
        '  - **Nguyên tắc thay đổi cấu hình**: MCP chỉ cung cấp hướng dẫn đối chiếu và không tự thay đổi cấu hình hệ thống. Trước khi bật/tắt cấu hình ảnh hưởng khóa sổ, duyệt quy trình hoặc trường nhạy cảm, cần ghi nhận trạng thái cũ để có thể hoàn tác (rollback).',
      );
      break;
    }

    case 'SALES':
    case 'PRESALES': {
      lines.push('Kịch bản demo đề xuất cho '+targetEntity+': mở bản ghi thử nghiệm, đối chiếu điều kiện với tài liệu, sau đó so sánh kết quả khi thay đổi một điều kiện.');
      const capStatus =
        facts.status === 'ANSWER_FOUND'
          ? 'Đã tìm thấy tài liệu, cần xác nhận phạm vi hỗ trợ (phụ thuộc phân quyền và cấu hình phân hệ)'
          : 'Đã xác minh một phần — cần đối chiếu thêm yêu cầu chi tiết trước khi cam kết';
      lines.push(
        `- **Trạng thái đáp ứng sản phẩm**: ${capStatus}.`,
        `- **Giới hạn cần tư vấn minh bạch**: Không mở rộng cam kết vượt quá các điều kiện & ngoại lệ đã nêu ở trên; mọi thông tin giá, gói dịch vụ và cam kết thương mại cần lấy từ bảng giá chính thức còn hiệu lực.`,
        `- **Gợi ý khảo sát & Demo**: Dùng dữ liệu mẫu giả lập minh họa đúng luồng **${targetEntity}** kèm kiểm tra điều kiện cấu hình/tích hợp mà khách hàng cần.`,
      );
      break;
    }

    case 'PRODUCT_OWNER':
    case 'PRODUCT_MANAGER': {
      lines.push(
        `- **Đánh giá sản phẩm (Product Intelligence — cần đối chiếu bản phát hành)**:`,
        `  - **Phụ thuộc liên phân hệ**: ${facts.relatedModules.length > 0 ? facts.relatedModules.join(', ') : targetEntity}.`,
        '  - **Phân tích thay đổi & tương thích ngược**: Mọi đề xuất điều chỉnh quy tắc cần đánh giá rủi ro dữ liệu cũ, phân quyền đa kênh, báo cáo đối soát và tương thích API hiện hữu (không gộp đề xuất mới thành roadmap hay cam kết ngày phát hành).',
      );
      break;
    }

    case 'EXECUTIVE': {
      lines.push(
        `- **Tóm tắt quản trị (Decision-First)**: ${facts.coreSummaryVi}`,
        `- **Rủi ro vận hành & kiểm soát**: ${
          facts.hasBlockingCondition || facts.isDestructiveAction
            ? 'Kiểm tra quyền, điều kiện chặn và đối chiếu chứng từ trước khi xác nhận tác động.'
            : 'Cần chuẩn hóa phân quyền và cấu hình đồng nhất để số liệu báo cáo và vận hành nhất quán giữa các phòng ban.'
        }`,
        '- **Giới hạn số liệu**: MCP Logic cung cấp chuẩn nghiệp vụ và công thức định nghĩa; các chỉ số doanh thu, dòng tiền hay ROI thực tế phải được lấy từ hệ thống báo cáo dữ liệu chính thức của doanh nghiệp.',
      );
      break;
    }

    case 'AI_AGENT':
      return [];
  }

  return lines;
}

/**
 * Renders full Section-37 JSON output when `requestedOutputFormat === 'json'` or `audience === 'AI_AGENT'`.
 */
/** Presentation advice is separate from claims and is never a source of facts. */
function roleGuidance(role: AudienceRole, facts: RoleFactBundle): string[] {
  const source=facts.evidence[0];
  if (!source) return [];
  const subject=source.title_vi;
  const check=facts.review?.steps[0]??facts.conditions[0]??source.module_vi;
  const boundary=facts.review?.blockers[0]??facts.exceptionsVi[0];
  switch(role){
    case 'CUSTOMER_SUPPORT':
      return ['Xác nhận tình huống với khách. '+check,'Nếu tái hiện được, gửi hỗ trợ tên màn hình, trạng thái và thông báo đã ẩn thông tin cá nhân.'];
    case 'BUSINESS_ANALYST':
      return ['Lập bảng điều kiện và kết quả cho '+subject, boundary?'Ngoại lệ cần xét riêng: '+boundary:'Ghi rõ các ngoại lệ chưa có bằng chứng.'];
    case 'QA_TESTER':
      return ['GENERATED_NOT_EXECUTED','Tái hiện trên dữ liệu thử. '+check, boundary?'Ca kiểm tra điều kiện chặn: '+boundary:'Kiểm tra biên và phân quyền. Xác minh kết quả chưa có trong tài liệu.'];
    case 'DEVELOPER':
      return [(source.rule_id?'Đối chiếu quy tắc ':'Đối chiếu tài liệu ')+source.evidence_id+' với kiểm tra quyền và trạng thái ở máy chủ.','Kiểm tra tác động sau khi ghi thành công. Chưa xác minh hợp đồng API hoặc ánh xạ nội bộ.'];
    case 'PRODUCT_MANAGER': case 'PRODUCT_OWNER':
      return ['Tách yêu cầu thay đổi khỏi quy tắc hiện tại về '+subject,'Tiêu chí nghiệm thu đề xuất: tái hiện được kết quả trong phạm vi bằng chứng.'];
    case 'SYSTEM_ADMIN':
      return ['Kiểm tra quyền theo nhóm và phạm vi dữ liệu ở '+source.module_vi,'Ghi lại cấu hình ban đầu trước khi thử thay đổi trên môi trường kiểm thử.'];
    case 'SALES': case 'PRESALES':
      return ['Demo trên dữ liệu mẫu của '+source.module_vi,'Đối chiếu kết quả với tài liệu và nêu giới hạn trước khi cam kết.'];
    case 'TRAINER': case 'IMPLEMENTATION_CONSULTANT':
      return ['Chuẩn bị vai trò thử nghiệm và dữ liệu mẫu cho '+subject,'Yêu cầu người học đối chiếu kết quả, kiểm tra lại ngoại lệ trước nghiệm thu.'];
    case 'EXECUTIVE':
      return ['Điểm cần kiểm soát: '+check,'Xác minh phạm vi ảnh hưởng trước khi định lượng rủi ro.'];
    case 'AI_AGENT':
      return ['Dẫn mã nguồn bằng chứng cho mỗi kết luận. Hỏi lại các mục còn thiếu trước khi kết luận toàn bộ.'];
    default:return [check,'Kiểm tra lại kết quả. Nếu vẫn gặp lỗi, gửi hỗ trợ thông báo đã ẩn thông tin riêng tư.'];
  }
}

export function renderStructuredJsonResponse(
  userContext: UserContext,
  facts: RoleFactBundle,
): { jsonText: string; payload: UniversalStructuredResponse; validation: { valid: boolean; errors: string[] } } {
  const limitations: string[] = [];
  if (!userContext.isInternalSourceAuthorized) {
    limitations.push('Phiên công khai không truy cập mã nguồn PHP nội bộ hoặc dữ liệu thật của tenant.');
  }
  if (facts.completeness?.missingNoteVi) {
    limitations.push(facts.completeness.missingNoteVi);
  }
  if (facts.status === 'OUT_OF_DOMAIN') {
    limitations.push('Ý định chính nằm ngoài phạm vi nghiệp vụ Getfly CRM v6.');
  } else if (facts.status === 'ACCESS_DENIED') {
    limitations.push('Bị từ chối bởi lớp Authorization (Audience không tự cấp quyền truy cập nội bộ).');
  } else if (facts.status === 'KNOWLEDGE_GAP') {
    limitations.push('Kho kiến thức chưa có mục xác minh trực tiếp; không suy diễn.');
  }

  const uiHints = facts.status==='ANSWER_FOUND' && facts.review?.target ? findVerifiedUiHints(facts.query, facts.entities, 1) : [];
  const stepsVi: string[] =
    uiHints.length > 0
      ? [`Mở phân hệ ${uiHints[0]!.moduleNameVi} → ${uiHints[0]!.screenNameVi}`, ...uiHints[0]!.actionsVi.slice(0, 3)]
      : [];

  const payload = buildStructuredOutput({
    query: facts.query,
    business:facts.business, constraints:facts.constraints, gaps:facts.gaps,subgoals:facts.subgoals,
    status: facts.status,
    reasonCode: facts.reasonCode,
    userContext,
    primaryIntent: facts.primaryIntent,
    entities: facts.entities,
    conditions: facts.conditions,
    domainScope: facts.domainScope,
    summaryVi: facts.coreSummaryVi,
    detailsVi: facts.detailsVi,
    exceptionsVi: facts.exceptionsVi,
    guidance:roleGuidance(userContext.audience,facts),
    deliverable:deliver(userContext.audience,facts),
    review:facts.review,
    stepsVi:facts.review?.steps??stepsVi.slice(0,1),
    evidence: facts.evidence,
    completeness: facts.completeness,
    relatedModules: facts.relatedModules,
    limitations,
    knowledgeVersion: facts.knowledgeVersion,
    verifiedAt: facts.verifiedAt,
  });

  const validation = validateStructuredOutput(payload);
  if (!validation.valid || RAW_LEAK_RE.test(JSON.stringify(payload))) {
    const fallback=buildStructuredOutput({query:'',userContext,status:'INTERNAL_ERROR',reasonCode:'INVALID_OUTPUT',
      primaryIntent:'unknown',domainScope:'unknown',entities:[],conditions:[],relatedModules:[],evidence:[],
      summaryVi:'Không thể xác nhận cấu trúc phản hồi.',detailsVi:[],stepsVi:[],exceptionsVi:[],limitations:[],
      knowledgeVersion:'unknown',verifiedAt:'unknown'});
    return {jsonText:JSON.stringify(fallback),payload:fallback,validation};
  }
  return {
    jsonText: JSON.stringify(payload),
    payload,
    validation,
  };
}

const RAW_LEAK_RE =
  /(?:core\/Modules\/|[A-Z][A-Za-z0-9]+(?:Service|Repository|Controller|Subscriber)\.php|SELECT\s+\*\s+FROM|MCP_API_KEY|DB_PASSWORD)/;

/**
 * Section 41 Response Style & Security Leakage Validator.
 */
export function validateRoleResponse(
  responseText: string,
  userContext: UserContext,
  expectedStatus: AnswerStatus,
): RoleValidationResult {
  const violations: string[] = [];
  if (!userContext.isInternalSourceAuthorized && RAW_LEAK_RE.test(responseText)) {
    violations.push('UNAUTHORIZED_TECHNICAL_LEAK');
  }
  if (userContext.requestedOutputFormat === 'json') {
    try {
      const parsed = JSON.parse(responseText) as UniversalStructuredResponse;
      const schemaCheck = validateStructuredOutput(parsed);
      if (!schemaCheck.valid) violations.push(...schemaCheck.errors);
      if (parsed.status !== expectedStatus) violations.push(`STATUS_DRIFT:${parsed.status}!=${expectedStatus}`);
    } catch {
      violations.push('INVALID_JSON_OUTPUT');
    }
  } else if (!responseText.includes(expectedStatus)) {
    violations.push(`MISSING_STATUS_TOKEN:${expectedStatus}`);
  }
  return { valid: violations.length === 0, violations };
}
