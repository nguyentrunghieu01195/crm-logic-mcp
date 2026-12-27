import { presentation } from './presentation.js';
import { z } from 'zod';
import { fold } from './business-focus.js';
import { ALL_AUDIENCE_ROLES } from './user-context.js';
const aliases = {
    auto: undefined,
    end_user: 'CUSTOMER',
    support: 'CUSTOMER_SUPPORT',
    business_analyst: 'BUSINESS_ANALYST',
    qa: 'QA_TESTER',
    developer: 'DEVELOPER',
    product_owner: 'PRODUCT_OWNER',
    administrator: 'SYSTEM_ADMIN',
    presales: 'PRESALES',
    implementation: 'IMPLEMENTATION_CONSULTANT',
    executive: 'EXECUTIVE',
    ai_agent: 'AI_AGENT',
};
export const audienceInput = z.enum([...ALL_AUDIENCE_ROLES, ...Object.keys(aliases)]);
export const outputInput = z.enum([
    'auto',
    'json',
    'plain_text',
    'markdown',
    'table',
    'decision_table',
    'test_cases',
    'checklist',
    'step_by_step',
    'support_message',
    'executive_summary',
    'acceptance_criteria',
    'troubleshooting_tree',
    'demo_script',
    'uat_checklist',
]);
export const contextInput = z.union([
    z.string().max(2400),
    z
        .object({
        history: z.array(z.string().max(800)).max(8).optional(),
        entity: z.string().max(150).optional(),
        action: z.string().max(100).optional(),
        conditions: z.array(z.string().max(200)).max(12).optional(),
        current_state: z.array(z.string().max(150)).max(8).optional(),
        audience: audienceInput.optional(),
    })
        .strict(),
]);
export const options = {
    requested_count: z.number().int().min(1).max(100).nullable().optional(),
    audience: audienceInput.optional(),
    context: contextInput.optional(),
    response_format: outputInput.optional(),
    detail_level: z.enum(['concise', 'standard', 'detailed', 'evidence', 'machine']).optional(),
    intent: z.string().max(60).optional(),
    include_related_modules: z.boolean().optional(),
    include_evidence: z.boolean().optional(),
    include_exceptions: z.boolean().optional(),
};
export function resolveAlias(s) {
    if (!s)
        return;
    return ALL_AUDIENCE_ROLES.find((r) => r === s) ?? aliases[s];
}
const declarations = [
    [/^(?:khach hang|nguoi dung|moi dung|getfly moi)\b/, 'CUSTOMER'],
    [/^(?:cskh|ho tro|support)\b/, 'CUSTOMER_SUPPORT'],
    [/^(?:ba|business analyst)\b/, 'BUSINESS_ANALYST'],
    [/^(?:qa|qc|tester)\b/, 'QA_TESTER'],
    [/^(?:developer|lap trinh vien|dev)\b/, 'DEVELOPER'],
    [/^(?:po|product owner)\b/, 'PRODUCT_OWNER'],
    [/^(?:admin|quan tri (?:vien|he thong))\b/, 'SYSTEM_ADMIN'],
    [/^(?:pre-?sales)\b/, 'PRESALES'],
    [/^(?:tu van trien khai|trien khai|dao tao)\b/, 'IMPLEMENTATION_CONSULTANT'],
    [/^(?:ceo|cfo|lanh dao|giam doc)\b/, 'EXECUTIVE'],
    [/^(?:ai agent|mcp client)\b/, 'AI_AGENT'],
];
export function declaredRole(raw) {
    const q = fold(raw).trim();
    const d = q.match(/^(?:(?:toi|minh|em|anh) (?:la |phu trach |lam )?|voi (?:vai tro|tu cach) (?:la )?|tra loi nhu )(.+)/);
    return d ? declarations.find(([re]) => re.test(d[1]))?.[1] : undefined;
}
const objectives = [
    [/\b(?:test ?cases?|kich ban kiem thu)\b/, 'QA_TESTER'],
    [/\b(?:decision table|bang quyet dinh|bang dieu kien)\b/, 'BUSINESS_ANALYST'],
    [/\b(?:checklist uat|uat checklist|bai tap thuc hanh)\b/, 'IMPLEMENTATION_CONSULTANT'],
    [/\b(?:soan tin nhan|mau (?:tra loi|phan hoi)|soan (?:phan hoi|tra loi))\b.*\bkhach\b/, 'CUSTOMER_SUPPORT'],
    [/\b(?:kich ban demo|demo script)\b/, 'PRESALES'],
    [/\b(?:tom tat quan tri|executive summary)\b/, 'EXECUTIVE'],
];
const presentations = {
    decision_table: 'BUSINESS_ANALYST',
    test_cases: 'QA_TESTER',
    support_message: 'CUSTOMER_SUPPORT',
    executive_summary: 'EXECUTIVE',
    step_by_step: 'CUSTOMER',
    acceptance_criteria: 'PRODUCT_OWNER',
    troubleshooting_tree: 'CUSTOMER_SUPPORT',
    demo_script: 'PRESALES',
    uat_checklist: 'IMPLEMENTATION_CONSULTANT',
};
export function requestsPresentation(q) {
    return Boolean(presentation(q).objective ||
        declaredRole(q) ||
        objectives.some(([p]) => p.test(fold(q))) ||
        /\b(?:json|ai agent|tung buoc|checklist|lap bang so sanh)\b/.test(fold(q)) ||
        (/\bgoogle sheets?\b/.test(fold(q)) &&
            /\b(?:co hoi|chien dich|so dong)\b/.test(fold(q)) &&
            /\b(?:v\d+|phien ban \d+|ban cu)\b/.test(fold(q))));
}
const family = (s) => fold(s)
    .match(/\b(?:don (?:hang )?ban|don (?:hang )?mua|bang luong|cham cong|hop dong|bao gia|cong viec|tich hop|google sheets?|kiotviet|autofly|truong tuy chinh|ton quy|phieu thu|phieu chi)\b/)?.[0]
    ?.replace('hang ', '');
function mergeTurn(previous, turn) {
    if (!previous)
        return turn;
    const q = fold(turn);
    if (/^(?:doi chu de|cau hoi moi|bo qua (?:ngu canh|chuyen cu))\b/.test(q))
        return turn;
    // A later explicit version replaces the version of the same integration.
    const version = q.match(/\b(?:v\s*|phien ban )(\d+)\b/);
    if (version && !/so sanh|khac|doi chieu/.test(q) && /google sheets?|kiotviet/.test(fold(previous))) {
        if (/google sheets?|kiotviet/.test(q) && family(turn) !== family(previous))
            return turn;
        previous = previous.replace(/\b(?:v\s*|phiên bản |phien ban )\d+\b|bản cũ/giu, '');
    }
    if (/^(?:con|the|vay|neu) /.test(q) &&
        /\b(?:kanban|lich|form day du|ngan keo|api|web|mobile|automation)\b/.test(q) &&
        !/so sanh|khac gi/.test(q))
        previous = previous.replace(/(?:qua |trên |bằng |ở )?(?:API|web|mobile|Automation|Kanban|form đầy đủ|ngăn kéo|Lịch)(?![\p{L}])/giu, '');
    const current = family(turn);
    if (current &&
        current !== family(previous) &&
        !/^(?:(?:vay|the|neu|con|nhung|voi|thi|khi|ma|duoc|va|de|cho|o|phai|da|se) |.*(?:nay|do) (?:thi|co))/.test(q) &&
        !/\b(?:khac gi so|so sanh|doi chieu voi)$/.test(fold(previous)))
        return turn;
    if (current &&
        /^(?:con |the |vay )/.test(q) &&
        /don (?:ban|mua)/.test(current) &&
        current !== family(previous))
        return (/\bhuy\b/.test(fold(previous)) ? 'Hủy ' : '') + turn;
    // A newly supplied quantity replaces the earlier state, but retains the order type.
    if (/\b(?:moi|da|chua) xuat(?: kho)?(?: mot nua| mot phan| het| toan bo| thi|$)/.test(q)) {
        const prior = fold(previous);
        if (/\bxuat kho\b/.test(prior) && !/\bdon (?:hang )?ban\b/.test(prior))
            previous = previous.replace(/đơn hàng(?! (?:bán|mua))/iu, 'đơn hàng bán');
        previous = previous.replace(/(?:đã |chưa |mới )?xuất kho(?: một phần| một nửa| hết| toàn bộ)?/giu, '');
        turn = turn
            .replace(/xuất(?! kho)(?= một| hết| thì| toàn)/giu, 'xuất kho')
            .replace(/một nửa/giu, 'một phần');
    }
    if (/\b(?:da|chua) (?:thu tien|thanh toan)\b/.test(q))
        previous = previous.replace(/(?:đã|chưa) (?:thu tiền|thanh toán)(?: một phần)?/giu, '');
    return (previous + ' ' + turn).replace(/\s+/g, ' ').trim();
}
export function planRequest(turn, opts) {
    const c = opts.context;
    const turns = typeof c === 'string'
        ? [c]
        : c
            ? [
                c.entity,
                c.action,
                ...(c.current_state ?? []),
                ...(c.conditions ?? []),
                ...(c.history ?? []),
            ].filter((s) => !!s)
            : [];
    const raw = [...turns, turn].join(' ');
    const q = fold(turn);
    const constraints = presentation(turn);
    if (opts.requested_count != null)
        constraints.requested = opts.requested_count;
    const format = opts.response_format ?? 'auto';
    if (format === 'step_by_step' && !constraints.required.includes('steps'))
        constraints.required.push('steps');
    const objective = presentations[format] ??
        presentations[opts.intent ?? ''] ??
        constraints.objective ??
        objectives.find(([re]) => re.test(q))?.[1];
    if (objective === 'QA_TESTER' || objective === 'IMPLEMENTATION_CONSULTANT')
        constraints.objective = objective;
    const requested = opts.outputFormat ??
        (format === 'auto'
            ? constraints.wantsJson
                ? 'json'
                : undefined
            : format === 'json'
                ? 'json'
                : 'markdown');
    const audience = objective ??
        resolveAlias(opts.audience) ??
        declaredRole(turn) ??
        (typeof c === 'object' ? resolveAlias(c.audience) : undefined) ??
        turns.map(declaredRole).reverse().find(Boolean);
    const question = turns.reduce(mergeTurn, '');
    const cleaned = constraints.business;
    const onlyFormat = !!question &&
        /^(?:viet |cho |lap )?(?:toi )?(?:test case|bang quyet dinh|json|cua truong hop nay|truong hop nay|tinh huong nay)/.test(fold(cleaned));
    return {
        raw,
        question: onlyFormat ? question : mergeTurn(question, cleaned),
        audience,
        format,
        requested,
        constraints,
    };
}
