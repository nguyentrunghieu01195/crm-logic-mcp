/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Multi-Intent & Cross-Module Reasoning Engine (Sections IX & X).
 *              Decomposes complex multi-condition queries into precondition checks
 *              (blocking conditions FIRST) followed by evidence-backed Knowledge Graph
 *              cross-module impacts — never assuming an action succeeds if blocked.
 */

import { getBusinessGraph } from './loader.js';
import { formatConditionalLifecycleMarkdown, matchConditionalLifecycle } from './lifecycle-engine.js';
import type { ExtractedBusinessContext } from './query-pipeline.js';

export interface MultiIntentSynthesis {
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

const IMPACT_DOMAINS: ReadonlyArray<{ labelVi: string; pattern: RegExp }> = [
  { labelVi: 'Tồn kho / Xuất nhập kho', pattern: /\b(?:ton kho|xuat kho|nhap kho|phieu kho)\b/ },
  { labelVi: 'Công nợ', pattern: /\b(?:cong no|phai thu|phai tra)\b/ },
  { labelVi: 'Quỹ tiền / Phiếu thu chi', pattern: /\b(?:quy tien|ton quy|phieu thu|phieu chi|thanh toan)\b/ },
  { labelVi: 'Hạch toán / Báo cáo tài chính', pattern: /\b(?:hach toan|bao cao tai chinh|nhat ky chung|so du)\b/ },
  { labelVi: 'KPI / Báo cáo doanh thu', pattern: /\b(?:kpi|doanh thu|loi nhuan|bao cao)\b/ },
  { labelVi: 'Automation / Thông báo', pattern: /\b(?:automation|autofly|thong bao|kich hoat)\b/ },
];

export function synthesizeMultiIntentReasoning(
  rawQuery: string,
  ctx: ExtractedBusinessContext,
): MultiIntentSynthesis {
  const qNorm = normText(rawQuery);
  const impactHits = IMPACT_DOMAINS.filter((d) => d.pattern.test(qNorm)).map((d) => d.labelVi);
  const asksConsequence = /\b(?:thay doi the nao|anh huong gi|tac dong|he qua|bi anh huong|co doi khong|ra sao)\b/.test(qNorm);
  const asksActionState = /\b(?:huy|xoa|duyet|khoa|chot|sua|khoi phuc|nghi viec)\b/.test(qNorm);
  const hasMultipleDomains = impactHits.length >= 2 || (asksConsequence && asksActionState && ctx.route.matched.length >= 2);

  if (!hasMultipleDomains) {
    return { triggered: false, detectedSubIntentsVi: [], markdownLines: [] };
  }

  const lifecycleMatch = matchConditionalLifecycle(rawQuery);
  const graph = getBusinessGraph();
  const matchedFlows = graph.flows.filter((flow) =>
    flow.aliasesVi.some((a) => qNorm.includes(normText(a))),
  );

  if (!lifecycleMatch && matchedFlows.length === 0) {
    return { triggered: false, detectedSubIntentsVi: [], markdownLines: [] };
  }

  const subIntents = [
    'Kiểm tra điều kiện trạng thái & điều kiện chặn thao tác (ưu tiên trước hệ quả)',
    ...impactHits.map((d) => `Phân tích tác động lên: ${d}`),
  ];

  const lines: string[] = [
    '### Tổng hợp suy luận đa ý định & liên phân hệ (Multi-Intent Reasoning)',
    `- **Các ý được tách để đối chiếu**: ${subIntents.join(' | ')}`,
    '- **Nguyên tắc kiểm chứng**: Luôn xác định thao tác có bị hệ thống CHẶN hay không trước khi mô tả hệ quả liên phân hệ.',
    '',
  ];

  if (lifecycleMatch) {
    lines.push(...formatConditionalLifecycleMarkdown(lifecycleMatch.profile, lifecycleMatch.matchedTransitions));
  }

  if (matchedFlows.length > 0) {
    const flow = matchedFlows[0]!;
    lines.push(`#### Chuỗi quan hệ đồ thị nghiệp vụ: ${flow.sourceEntityVi} (${flow.moduleVi})`);
    if (flow.directImpactsVi && flow.directImpactsVi.length > 0) {
      lines.push('- **Tác động trực tiếp**: ' + flow.directImpactsVi.join('; '));
    }
    if (flow.indirectImpactsVi && flow.indirectImpactsVi.length > 0) {
      lines.push('- **Tác động gián tiếp**: ' + flow.indirectImpactsVi.join('; '));
    }
    if (flow.configDependentImpactsVi && flow.configDependentImpactsVi.length > 0) {
      lines.push('- **Tác động phụ thuộc cấu hình**: ' + flow.configDependentImpactsVi.join('; '));
    }
    lines.push('- **Chuỗi liên kết**: ' + flow.downstreamChainVi.join(' → '));
    lines.push('');
  }

  return {
    triggered: true,
    detectedSubIntentsVi: subIntents,
    markdownLines: lines,
  };
}
