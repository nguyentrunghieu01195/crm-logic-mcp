/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Answer Completeness Validator (Section 5).
 *              Extracts explicit Answer Requirements (target channels, entities, fields, actions)
 *              from the query and verifies EACH requirement against the accepted candidates.
 *              Prevents returning ANSWER_FOUND when a required channel (e.g. API alongside Excel,
 *              or API alone) is missing from the retrieved evidence!
 */

import type { AnswerStatus } from './answer-status.js';
import type { StructuredQuerySemantics } from './query-semantics.js';

export type RequirementStatus =
  | 'VERIFIED'
  | 'PARTIALLY_VERIFIED'
  | 'NOT_FOUND'
  | 'CONFLICTED'
  | 'NOT_APPLICABLE';

export interface AnswerRequirement {
  kind: 'channel' | 'impact_domain' | 'field' | 'action';
  labelVi: string;
  patterns: RegExp[];
  status: RequirementStatus;
}

export interface CompletenessValidationResult {
  requirements: AnswerRequirement[];
  verifiedCount: number;
  missingRequirements: AnswerRequirement[];
  coverageRatio: number;
  recommendedStatus: AnswerStatus;
  missingNoteVi: string | null;
}

const CHANNEL_EVIDENCE_PATTERNS: Readonly<Record<string, RegExp[]>> = {
  Excel: [/\b(?:excel|xuất\s+excel|xuat\s+excel|tệp\s+excel|file\s+excel|xuất\s+dữ\s+liệu|xuất\s+khách\s+hàng|xuất\s+báo\s+giá|csv|xlsx)\b/i],
  API: [/\b(?:api|open\s*api|public\s*api|rest\s*api|webhook|api\s+công\s+khai|api\s+nội\s+bộ|gọi\s+api|qua\s+api)\b/i],
  Mobile: [/\b(?:mobile|điện\s+thoại|ứng\s+dụng\s+di\s+động|app\s+di\s+động|trên\s+app|di\s+động|ios|android)\b/i],
  Web: [/\b(?:web|máy\s+tính|giao\s+diện|màn\s+hình|trình\s+duyệt)\b/i],
  Automation: [/\b(?:automation|autofly|tự\s+động\s+hóa|kịch\s+bản|sơ\s+đồ)\b/i],
  Integration: [/\b(?:google\s+sheets?|kiotviet|google\s+translate|misa|safebooks|ecount|shopee|haravan|pancake|nhanh\.?vn|tổng\s+đài|zalo|ghn|ghtk|viettel\s+post|vnpost|j&t|lalamove|ahamove|ship60|tích\s+hợp)\b/i],
};

const IMPACT_DOMAIN_EVIDENCE_PATTERNS: Readonly<Record<string, RegExp[]>> = {
  'Báo cáo tài chính': [/\b(?:báo\s+cáo\s+tài\s+chính|bảng\s+cân\s+đối|nhật\s+ký\s+chung|hạch\s+toán|tài\s+khoản\s+kế\s+toán|bút\s+toán|doanh\s+thu|lợi\s+nhuận)\b/i],
  'Tồn kho': [/\b(?:tồn\s+kho|xuất\s+kho|nhập\s+kho|phiếu\s+kho|hoàn\s+trả)\b/i],
  'Công nợ': [/\b(?:công\s+nợ|phải\s+thu|phải\s+trả|thanh\s+toán)\b/i],
  'Quỹ tiền': [/\b(?:quỹ\s+tiền|tồn\s+quỹ|phiếu\s+thu|phiếu\s+chi|số\s+dư\s+đầu\s+kỳ|ngày\s+chốt)\b/i],
  'Hạch toán': [/\b(?:hạch\s+toán|bút\s+toán|nhật\s+ký\s+chung|khóa\s+hạch\s+toán)\b/i],
};

const STRICT_ACCESS_CHANNELS: ReadonlySet<string> = new Set([
  'API',
  'Excel',
  'Mobile',
  'Web',
  'Automation',
  'Integration',
]);

const FIELD_EVIDENCE_PATTERNS: Readonly<Record<string, RegExp[]>> = {
  'Số điện thoại': [/\b(?:số\s+điện\s+thoại|điện\s+thoại|sđt|dữ\s+liệu\s+nhạy\s+cảm|che\s+số|dấu\s+sao)\b/i],
  Email: [/(?<![\p{L}\p{N}])(?:email|thư\s+điện\s+tử|dữ\s+liệu\s+nhạy\s+cảm)(?![\p{L}\p{N}])/iu],
  'Người thực hiện / Người phụ trách': [/\b(?:người\s+thực\s+hiện|người\s+phụ\s+trách|người\s+giao\s+việc|chưa\s+có\s+người\s+thực\s+hiện|chưa\s+giao)\b/i],
  'Số dư đầu kỳ / Ngày chốt': [/\b(?:số\s+dư\s+đầu\s+kỳ|ngày\s+chốt|mốc\s+chốt|tồn\s+quỹ)\b/i],
  'Giá vốn / Chiết khấu / Thuế': [/\b(?:giá\s+vốn|bình\s+quân|chiết\s+khấu|thuế|vat|tncn)\b/i],
  'Lương / Tạm ứng / Phép năm': [/\b(?:lương|thực\s+lĩnh|tạm\s+ứng|hoàn\s+ứng|nghỉ\s+không\s+lương|phép\s+năm)\b/i],
};

export function validateAnswerCompleteness(
  semantics: StructuredQuerySemantics,
  candidateTexts: readonly string[],
  currentStatus: AnswerStatus,
): CompletenessValidationResult {
  if (
    currentStatus === 'OUT_OF_DOMAIN' ||
    currentStatus === 'INVALID_QUERY' ||
    currentStatus === 'KNOWLEDGE_GAP' ||
    currentStatus === 'AMBIGUOUS_QUERY' ||
    currentStatus === 'ACCESS_DENIED' ||
    candidateTexts.length === 0
  ) {
    return {
      requirements: [],
      verifiedCount: 0,
      missingRequirements: [],
      coverageRatio: currentStatus === 'ANSWER_FOUND' ? 1 : 0,
      recommendedStatus: currentStatus,
      missingNoteVi: null,
    };
  }

  const combined = candidateTexts.join('\n');
  const requirements: AnswerRequirement[] = [];

  for (const ch of semantics.requestedChannels) {
    const pats = CHANNEL_EVIDENCE_PATTERNS[ch];
    if (!pats) continue;
    const hit = pats.some((re) => re.test(combined));
    requirements.push({
      kind: 'channel',
      labelVi: `Kênh truy cập ${ch}`,
      patterns: pats,
      status: hit ? 'VERIFIED' : 'NOT_FOUND',
    });
  }

  for (const dom of semantics.requestedImpactDomains) {
    const pats = IMPACT_DOMAIN_EVIDENCE_PATTERNS[dom];
    if (!pats) continue;
    const hit = pats.some((re) => re.test(combined));
    requirements.push({
      kind: 'impact_domain',
      labelVi: `Tác động nghiệp vụ (${dom})`,
      patterns: pats,
      status: hit ? 'VERIFIED' : 'NOT_FOUND',
    });
  }

  for (const fld of semantics.requestedFields) {
    const pats = FIELD_EVIDENCE_PATTERNS[fld];
    if (!pats) continue;
    const hit = pats.some((re) => re.test(combined));
    requirements.push({
      kind: 'field',
      labelVi: `Trường/khái niệm (${fld})`,
      patterns: pats,
      status: hit ? 'VERIFIED' : 'NOT_FOUND',
    });
  }

  if (requirements.length === 0) {
    return {
      requirements: [],
      verifiedCount: 0,
      missingRequirements: [],
      coverageRatio: 1,
      recommendedStatus: currentStatus,
      missingNoteVi: null,
    };
  }

  const verifiedReqs = requirements.filter((r) => r.status === 'VERIFIED');
  const missingReqs = requirements.filter((r) => r.status === 'NOT_FOUND');
  const missingChannels = missingReqs.filter((r) => r.kind === 'channel');
  const verifiedChannels = verifiedReqs.filter((r) => r.kind === 'channel');
  const coverageRatio = Number((verifiedReqs.length / requirements.length).toFixed(2));

  let recommendedStatus: AnswerStatus = currentStatus;
  let missingNoteVi: string | null = null;

  if (missingChannels.length > 0) {
    const missingLabels = missingChannels.map((m) => m.labelVi).join(', ');
    if (
      verifiedChannels.length === 0 &&
      semantics.requestedChannels.length === 1 &&
      STRICT_ACCESS_CHANNELS.has(semantics.requestedChannels[0]!)
    ) {
      recommendedStatus = 'INSUFFICIENT_EVIDENCE';
      missingNoteVi = `Chưa có bằng chứng xác minh trực tiếp cho ${missingLabels}; các mục tìm được chỉ thuộc kênh khác nên không kết luận thay cho ${missingLabels}.`;
    } else {
      recommendedStatus = 'PARTIAL_ANSWER';
      const verifiedLabels = verifiedReqs.map((v) => v.labelVi).join(', ');
      missingNoteVi = `Đã xác minh: ${verifiedLabels || 'một phần câu hỏi'}. Chưa đủ bằng chứng trực tiếp cho: ${missingLabels}.`;
    }
  } else if (missingReqs.length > 0 && verifiedReqs.length > 0 && currentStatus === 'ANSWER_FOUND') {
    recommendedStatus = 'PARTIAL_ANSWER';
    missingNoteVi = `Đã xác minh: ${verifiedReqs.map((v) => v.labelVi).join(', ')}. Còn thiếu bằng chứng trực tiếp cho: ${missingReqs.map((m) => m.labelVi).join(', ')}.`;
  }

  return {
    requirements,
    verifiedCount: verifiedReqs.length,
    missingRequirements: missingReqs,
    coverageRatio,
    recommendedStatus,
    missingNoteVi,
  };
}
