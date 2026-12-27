import { fieldExperiments, permissionExperiments } from './experiment-rules.js';
import { boundaryExamples, validationExamples } from './outcomes.js';
import { ruleExamples } from './rule-examples.js';
import { z } from 'zod';
const item = z.string().min(1);
export const testCaseSchema = z
    .object({
    id: item,
    title: item,
    priority: z.enum(['P0', 'P1', 'P2']),
    type: item,
    preconditions: z.array(item).min(1),
    test_data: z.record(item),
    steps: z.array(item).min(1),
    expected_results: z.array(item).min(1),
    business_rule_ids: z.array(item),
    source_fact_id: item,
    scope: item,
    status: z.literal('GENERATED_NOT_EXECUTED'),
    evidence: z.array(item).min(1),
    execution_status: z.literal('NOT_EXECUTED'),
})
    .strict();
export function examplesFor(f) {
    const b = f.business;
    if (!b || !['ANSWER_FOUND', 'PARTIAL_ANSWER'].includes(f.status))
        return [];
    const profile = f.review?.profile;
    if (profile?.examples?.length)
        return profile.examples;
    if (profile?.boundary)
        return boundaryExamples(f);
    const reviewed = ruleExamples(f);
    if (reviewed.length)
        return reviewed;
    if (f.evidence[0]?.source_type === 'permission_rule')
        return permissionExperiments(b);
    if (b.validation.length && f.evidence[0]?.source_type === 'business_rule')
        return fieldExperiments(b, f.query);
    const examples = validationExamples(b.entity, b.action, b.validation);
    for (const permission of f.review?.permissions ?? []) {
        examples.push({
            type: 'permission',
            title: 'Thiếu quyền · ' + permission,
            given: 'Bản ghi ' + b.entity + ' thuộc phạm vi xem. Các điều kiện khác đã thỏa.',
            input: 'Tài khoản A thiếu quyền ' + permission,
            action: 'Dùng tài khoản A yêu cầu ' + b.action + '.',
            expected: 'Không đạt điều kiện quyền cho thao tác ' + b.action + '. ' + permission,
        });
    }
    for (const block of b.blocking)
        examples.push({
            type: 'negative',
            title: 'Kiểm tra chặn · ' + b.action,
            given: 'Bản ghi thử ' + b.entity + ' trong phạm vi được phép kiểm tra.',
            input: block,
            action: 'Yêu cầu ' + b.action + ' và kiểm tra trạng thái sau thao tác.',
            expected: 'Thao tác bị chặn theo điều kiện đã nêu. ' + block,
        });
    for (const transition of b.transitions) {
        const parts = transition.split(/\s*(?:→|->)\s*/);
        if (parts.length === 2 && parts.every(Boolean))
            examples.push({
                type: 'transition',
                title: transition,
                given: 'Trạng thái ban đầu ' + parts[0],
                input: b.entity + ' mẫu A01',
                action: 'Thực hiện bước chuyển ' + transition,
                expected: 'Trạng thái ghi nhận sau thao tác là ' + parts[1],
            });
    }
    if (!examples.length && f.procedure)
        return [...f.procedure.examples];
    return examples;
}
export function selectedExamples(f, limit) {
    const kind = f.constraints?.type;
    return examplesFor(f)
        .filter((e) => !kind ||
        e.type === kind ||
        (kind === 'permission' && /quyền|phân quyền/.test(e.action + ' ' + e.title)))
        .slice(0, f.constraints?.requested ?? limit);
}
export function scenarios(f) {
    const b = f.business;
    if (!b)
        return [];
    const examples = selectedExamples(f, 10);
    if (!examples.length &&
        !f.constraints?.requested &&
        f.constraints?.objective !== 'QA_TESTER' &&
        f.evidence.length &&
        ['ANSWER_FOUND', 'PARTIAL_ANSWER'].includes(f.status))
        examples.push({
            type: 'regression',
            title: 'Kiểm tra tài liệu, chưa xác minh kết quả chạy sản phẩm',
            given: 'Chỉ đối chiếu nội dung công khai về ' + b.scope,
            input: f.evidence[0].title_vi,
            action: 'Đọc mục ' + b.evidence_id + ' và so với mô tả hiện hành.',
            expected: 'Nội dung tài liệu cần đối chiếu — ' + f.coreSummaryVi,
        });
    const counts = new Map();
    return examples.map((e) => {
        const index = (counts.get(e.type) ?? 0) + 1;
        counts.set(e.type, index);
        const code = e.type === 'positive' ? 'POS' : e.type === 'negative' ? 'NEG' : e.type.toUpperCase();
        const ref = f.evidence.find((r) => r.evidence_id === (e.source ?? b.evidence_id));
        return {
            id: 'TC-' + code + '-' + String(index).padStart(2, '0'),
            title: e.title,
            type: e.type,
            priority: e.type === 'negative' ? 'P0' : 'P1',
            preconditions: [e.given],
            test_data: { source: 'Giả lập', value: e.input },
            steps: e.sequence ?? [e.action],
            expected_results: [e.expected],
            scope: b.scope,
            source_fact_id: b.fact_id,
            business_rule_ids: ref.rule_id ? [ref.rule_id] : [],
            evidence: [ref.evidence_id],
            execution_status: 'NOT_EXECUTED',
            status: 'GENERATED_NOT_EXECUTED',
        };
    });
}
