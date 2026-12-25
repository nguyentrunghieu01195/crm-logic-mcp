/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Adaptive Multi-Intent & Conditional Knowledge Graph 2.0 Reasoning Engine
 *              (Sections 8 & 9).
 *              - Classifies every query into 8 complexity classes (SIMPLE_LOOKUP .. COMPLEX_SCENARIO).
 *              - NEVER triggers bloated cross-module graph output on single-rule or single-calculation
 *                queries (e.g. "Phiếu thu trước ngày chốt số dư đầu kỳ có tính tồn quỹ cuối kỳ không?").
 *              - Enforces Conditional Blocking Priority: when a requested action is BLOCKED, explicitly
 *                concludes that NO side effects occur unless blocking conditions are cleared first.
 */

import { getBusinessGraph } from './loader.js';
import { formatConditionalLifecycleMarkdown, matchConditionalLifecycle } from './lifecycle-engine.js';
import type { ExtractedBusinessContext } from './query-pipeline.js';

export type QueryComplexityClass =
  | 'SIMPLE_LOOKUP'
  | 'SINGLE_RULE'
  | 'SINGLE_CALCULATION'
  | 'CONDITIONAL_QUERY'
  | 'MULTI_INTENT'
  | 'CROSS_MODULE'
  | 'COMPLEX_SCENARIO'
  | 'AMBIGUOUS_QUERY';

export interface MultiIntentSynthesis {
  complexity: QueryComplexityClass;
  triggered: boolean;
  detectedSubIntentsVi: string[];
  markdownLines: string[];
}

function normText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const IMPACT_DOMAINS: ReadonlyArray<{ id: string; labelVi: string; pattern: RegExp }> = [
  { id: 'inventory', labelVi: 'Tồn kho / Xuất nhập kho', pattern: /\b(?:ton kho|xuat kho|nhap kho|phieu kho)\b/ },
  { id: 'liability', labelVi: 'Công nợ', pattern: /\b(?:cong no|phai thu|phai tra)\b/ },
  { id: 'fund', labelVi: 'Quỹ tiền / Phiếu thu chi', pattern: /\b(?:quy tien|ton quy|phieu thu|phieu chi|thanh toan)\b/ },
  { id: 'accounting', labelVi: 'Hạch toán / Báo cáo tài chính', pattern: /\b(?:hach toan|bao cao tai chinh|nhat ky chung|can doi tai khoan)\b/ },
  { id: 'kpi', labelVi: 'KPI / Báo cáo doanh thu', pattern: /\b(?:kpi|doanh thu|loi nhuan)\b/ },
  { id: 'automation', labelVi: 'Automation / Thông báo', pattern: /\b(?:automation|autofly|kich hoat)\b/ },
];

export function classifyQueryComplexity(
  rawQuery: string,
  ctx: ExtractedBusinessContext,
): { complexity: QueryComplexityClass; impactHits: string[] } {
  if (ctx.domainScope === 'AMBIGUOUS') {
    return { complexity: 'AMBIGUOUS_QUERY', impactHits: [] };
  }

  const qNorm = normText(rawQuery);
  const impactHits = IMPACT_DOMAINS.filter((d) => d.pattern.test(qNorm)).map((d) => d.labelVi);
  const asksConsequence = /\b(?:thay doi the nao|anh huong gi|tac dong|he qua|bi anh huong|thay doi ra sao|anh huong den)\b/.test(qNorm);
  const asksAction = /\b(?:huy|xoa|duyet|khoa|chot|sua|khoi phuc|nghi viec)\b/.test(qNorm);
  const hasMultipleConditions =
    (qNorm.match(/\b(?:va|dong thoi|sau do|nhung|con|hoac|vua)\b/g)?.length ?? 0) >= 2;
  const asksSingleYesNoFormula =
    /\b(?:co tinh|co cong|co tru|co duoc tinh|tinh the nao|cong thuc)\b/.test(qNorm) && !asksConsequence;

  // Single-module calculation / rule / cutoff check -> NEVER escalate to Multi-Intent Reasoning!
  if (asksSingleYesNoFormula && impactHits.length <= 1) {
    return { complexity: 'SINGLE_CALCULATION', impactHits };
  }

  // Complex scenario: action + multiple conditions + >= 2 distinct downstream impact domains
  if (asksAction && impactHits.length >= 2 && (asksConsequence || hasMultipleConditions)) {
    return { complexity: 'COMPLEX_SCENARIO', impactHits };
  }

  // Cross-module consequence query explicitly asking impact across >= 2 domains
  if (asksConsequence && (impactHits.length >= 2 || (asksAction && ctx.route.matched.length >= 2))) {
    return { complexity: 'CROSS_MODULE', impactHits };
  }

  // Multi-intent: explicitly asks about >= 3 distinct impact domains together
  if (impactHits.length >= 3) {
    return { complexity: 'MULTI_INTENT', impactHits };
  }

  if (/\b(?:khi|neu|truoc|sau|da|chua)\b/.test(qNorm)) {
    return { complexity: 'CONDITIONAL_QUERY', impactHits };
  }

  if (ctx.intents.includes('formula')) {
    return { complexity: 'SINGLE_CALCULATION', impactHits };
  }

  if (ctx.intents.includes('permission') || ctx.intents.includes('validation') || ctx.intents.includes('lifecycle')) {
    return { complexity: 'SINGLE_RULE', impactHits };
  }

  return { complexity: 'SIMPLE_LOOKUP', impactHits };
}

export function synthesizeMultiIntentReasoning(
  rawQuery: string,
  ctx: ExtractedBusinessContext,
): MultiIntentSynthesis {
  const { complexity, impactHits } = classifyQueryComplexity(rawQuery, ctx);

  // Adaptive Reasoning Gate (Section 8): ONLY activate for genuinely complex / cross-module queries
  if (complexity !== 'COMPLEX_SCENARIO' && complexity !== 'CROSS_MODULE' && complexity !== 'MULTI_INTENT') {
    return { complexity, triggered: false, detectedSubIntentsVi: [], markdownLines: [] };
  }

  const qNorm = normText(rawQuery);
  const lifecycleMatch = matchConditionalLifecycle(rawQuery);
  const graph = getBusinessGraph();
  const matchedFlows = graph.flows.filter((flow) =>
    flow.aliasesVi.some((a) => qNorm.includes(normText(a))),
  );

  if (!lifecycleMatch && matchedFlows.length === 0) {
    return { complexity, triggered: false, detectedSubIntentsVi: [], markdownLines: [] };
  }

  // Knowledge Graph 2.0 Conditional Blocking Priority (Section 9):
  // Detect if the user's scenario already contains a known blocking state (e.g. "xuất kho một phần" + "hủy")
  const hasOrderPartialShipBlock =
    lifecycleMatch?.profile.lifecycleId === 'don-hang-ban' &&
    /\bhuy\b/.test(qNorm) &&
    /\b(?:xuat\s+kho\s+mot\s+phan|dang\s+giao\s+hang|da\s+hoan\s+thanh)\b/.test(qNorm) &&
    !/\bda\s+hoan\s+tra\b/.test(qNorm);

  const subIntents = [
    'Bước 1: Kiểm tra điều kiện chặn thao tác trước khi suy diễn hệ quả',
    ...impactHits.map((d) => `Bước 2: Phân tích tác động có điều kiện lên ${d}`),
  ];

  const lines: string[] = [
    `### Tổng hợp suy luận đa ý định & liên phân hệ (Độ phức tạp: \`${complexity}\`)`,
    `- **Các ý được tách để đối chiếu**: ${subIntents.join(' | ')}`,
  ];

  if (hasOrderPartialShipBlock) {
    lines.push(
      '- **KẾT LUẬN TRỰC TIẾP (ĐIỀU KIỆN CHẶN)**: Thao tác **hủy đơn hàng bán BỊ HỆ THỐNG CHẶN** do đơn đang thuộc điều kiện chặn (đã xuất kho một phần / chưa hoàn trả hàng, hoặc đang giao/đã hoàn thành). **Vì thao tác hủy chưa thành công nên KHÔNG phát sinh các thay đổi hủy đơn lên tồn kho, công nợ hay quỹ tiền tại thời điểm này.**',
      '- **Hệ quả giả định (CHỈ áp dụng SAU KHI hoàn tất nhập kho hoàn trả hàng để mở khóa điều kiện hủy)**: Các tác động liên phân hệ dưới đây chỉ xảy ra khi thao tác hủy được hệ thống chấp nhận thành công.',
    );
  } else {
    lines.push(
      '- **Nguyên tắc suy luận có điều kiện**: Chỉ kết luận các hệ quả liên phân hệ xảy ra khi thao tác chính vượt qua toàn bộ điều kiện quyền hạn và điều kiện chặn.',
    );
  }
  lines.push('');

  if (lifecycleMatch) {
    lines.push(...formatConditionalLifecycleMarkdown(lifecycleMatch.profile, lifecycleMatch.matchedTransitions));
  }

  if (matchedFlows.length > 0) {
    const flow = matchedFlows[0]!;
    lines.push(`#### Đồ thị quan hệ có điều kiện: ${flow.sourceEntityVi} (${flow.moduleVi})`);
    if (flow.directImpactsVi && flow.directImpactsVi.length > 0) {
      lines.push('- **Tác động trực tiếp (khi thao tác thành công)**: ' + flow.directImpactsVi.join('; '));
    }
    if (flow.indirectImpactsVi && flow.indirectImpactsVi.length > 0) {
      lines.push('- **Tác động gián tiếp (phụ thuộc chứng từ liên kết)**: ' + flow.indirectImpactsVi.join('; '));
    }
    if (flow.configDependentImpactsVi && flow.configDependentImpactsVi.length > 0) {
      lines.push('- **Tác động phụ thuộc cấu hình**: ' + flow.configDependentImpactsVi.join('; '));
    }
    lines.push('- **Chuỗi liên kết có điều kiện**: ' + flow.downstreamChainVi.join(' → '));
    lines.push('');
  }

  return {
    complexity,
    triggered: true,
    detectedSubIntentsVi: subIntents,
    markdownLines: lines,
  };
}
