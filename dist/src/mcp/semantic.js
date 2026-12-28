import { fieldTargets } from './experiment-rules.js';
import { caseCount } from './case-count.js';
import { documentProcedure } from './document-procedure.js';
import { getPermissionRulesIndex, getBusinessRulesIndex, getModulesDirectory } from './loader.js';
import { participants, metrics, requestScope, scopeSchema } from './requirements.js';
import { targets } from './comparison.js';
import { canon, qaById, catalogHit, documentHit, topicEvidence, facetMatch } from './fact-catalog.js';
import { getCreationFlows, getQuestionAnswers, getPlaybookSections } from './loader.js';
import { reviewedRule } from './reviewed-rules.js';
import { externalPurpose, withoutModuleLabel } from './business-focus.js';
import { z } from 'zod';
export const businessSchema = z
    .object({
    fact_id: z.string().min(1),
    evidence_id: z.string().min(1),
    entity: z.string(),
    action: z.string(),
    required: z.array(z.string()),
    any_of: z.array(z.string()),
    blocking: z.array(z.string()),
    validation: z.array(z.string()),
    transitions: z.array(z.string()),
    scope: z.string(),
    state: z.array(z.string()),
    conditions: z.array(z.string()),
    allow: z.array(z.string()),
    exceptions: z.array(z.string()),
    logic: z.array(z.object({ operator: z.enum(['AND', 'OR', 'NOT']), terms: z.array(z.string()).min(1) })),
    conclusion: z.enum(['UNKNOWN', 'BLOCKED', 'ALLOWED', 'CONDITIONAL', 'NOT_APPLICABLE']),
    fact_type: z.string(),
    rule_id: z.string().nullable(),
    module_id: z.string().nullable(),
    feature_id: z.string().nullable(),
    actor: z.string().nullable(),
    scope_detail: scopeSchema,
    evidence_ids: z.array(z.string()),
    verification_status: z.string(),
    permissions: z.array(z.string()),
    configuration_dependencies: z.array(z.string()),
    preconditions: z.array(z.string()),
    inputs: z.array(z.string()),
    outputs: z.array(z.string()),
    expected_results: z.array(z.string()),
    postconditions: z.array(z.string()),
    formulas: z.array(z.string()),
    side_effects: z.array(z.string()),
    dependencies: z.array(z
        .object({
        relation: z.string(),
        target: z.string(),
        source: z.string(),
        condition: z.string().optional(),
        scope: scopeSchema,
    })
        .strict()),
    reason: z.string().min(1),
})
    .strict();
export const uniq = (a) => [...new Set(a.filter(Boolean))];
const qaSets = new WeakMap();
// Resolve a heading and a complete document title together. Never remove a module
// qualifier or use a title from another module. Ambiguous headings fall through.
const qualifiedIndex = new WeakMap();
export function moduleDocument(text) {
    const parts = text.match(/^([^:—•\n]{3,110})\s*(?:—|•|:)\s*(.{12,})$/u);
    if (!parts || externalPurpose(text) || /…|\.\.\./.test(text))
        return;
    const key = (heading, title) => canon(heading) + '|' + canon(title).replace(/^(?:khi|neu|trong|voi|tren getfly crm v6) /, '');
    const bank = getQuestionAnswers();
    let index = qualifiedIndex.get(bank);
    if (!index) {
        index = new Map();
        for (const row of bank) {
            const entry = key(row.moduleNameVi, row.questionVi);
            index.set(entry, index.has(entry) ? null : row.id);
        }
        qualifiedIndex.set(bank, index);
    }
    const id = index.get(key(parts[1], parts[2]));
    return id ? documentHit(id) : undefined;
}
export function knownQuestion(q) {
    const bank = getQuestionAnswers();
    let set = qaSets.get(bank);
    if (!set) {
        set = new Set(bank.flatMap((r) => [r.questionVi, ...(r.alternativeQuestionsVi ?? [])].map(canon)));
        qaSets.set(bank, set);
    }
    const key = canon(q);
    if (set.has(key))
        return true;
    // Preserve the general retriever's typo tolerance. An adjacent transposition
    // in a long known question does not imply a new business context.
    if (key.length >= 20 && key.length <= 220)
        for (let i = 1; i < key.length; i++) {
            if (key[i] === key[i - 1] || key[i] === ' ' || key[i - 1] === ' ')
                continue;
            if (set.has(key.slice(0, i - 1) + key[i] + key[i - 1] + key.slice(i + 1)))
                return true;
        }
    return false;
}
// Only discard a short conversational introduction when the remainder is a
// known question. A subject, channel, actor or state in the introduction stays.
export function standaloneQuestion(text) {
    if (knownQuestion(text) || externalPurpose(text))
        return text;
    const split = text.match(/^([^.!?:,\n]{2,68})[.!:,]\s+(.{14,})$/u);
    if (!split || !knownQuestion(split[2]))
        return text;
    const prefix = canon(split[1]);
    if (!/\b(?:chao|xin|hoi|ban|muon|giup|minh|toi|chung toi|tinh huong|dong nghiep|giai dap|giai thich|khach hoi)\b/.test(prefix))
        return text;
    if (/\b(?:neu|khi|da|dang cho|chua|khong|ngoai|tru|quyen|nhan vien|khach hang|don|phieu|kho|api|web|mobile|excel|cau hinh|trang thai|chi nhanh|phong ban|he thong|chi|sau khi|truoc khi|tat|bat|duyet|huy|xoa|thu|chi|nhap|xuat|v\d+|\d+)\b/.test(prefix))
        return text;
    return split[2];
}
export function directEvidence(question) {
    if (knownQuestion(question) || externalPurpose(question))
        return;
    const q = canon(question);
    if (/\b(?:khach hang|ho so khach)\b/.test(q) &&
        /\b(?:nut|cho nao|o dau|vi tri)\b/.test(q) &&
        /\bsua\b/.test(q) &&
        !/truong|nguon|xoa|mobile|lien he|api/.test(q))
        return reviewedRule(q);
    if (/^(?:quan ly )?cong no (?:cua )?khach (?:hang )?ban le$/.test(q))
        return reviewedRule('quan ly cong no');
    const explicit = catalogHit(question);
    if (explicit)
        return explicit;
    if (/\b(?:quan ly cong viec|tao (?:moi )?cong viec)\b/.test(q) &&
        !/nguoi|giao|thuc hien|quyen|api|lich|bao cao|trang thai|tu dong|automation|viec cha|viec con|tich hop/.test(q)) {
        const r = getPlaybookSections().find((x) => x.id === 'cong-viec-du-an-1');
        if (r)
            return {
                type: 'playbook',
                referenceId: r.id,
                titleVi: r.playbookTitleVi,
                categoryVi: 'Công việc',
                summaryVi: r.contentVi,
                score: 910,
                review: {
                    scope: 'Tạo công việc',
                    status: 'PARTIAL_ANSWER',
                    missing: ['Cần xác nhận trường bắt buộc theo màn hình tạo và thiết lập dự án.'],
                    steps: ['Kiểm tra quyền thêm công việc.', 'Xác nhận dự án đang mở và quyền giao việc.'],
                    permissions: ['Quyền thêm công việc.'],
                    related: ['Dự án'],
                    blockers: [],
                    verified: false,
                },
            };
    }
    if (/\b(?:cham soc khach hang tu dong|tu dong hoa (?:viec )?cham soc khach hang)\b/.test(q)) {
        const r = getPlaybookSections().find((x) => x.id === 'huong-dan-cham-soc-va-autofly-1');
        if (r)
            return {
                type: 'playbook',
                referenceId: r.id,
                titleVi: r.playbookTitleVi,
                categoryVi: 'Chăm sóc khách hàng',
                summaryVi: r.contentVi,
                score: 910,
                review: {
                    scope: 'Chăm sóc khách hàng',
                    status: 'PARTIAL_ANSWER',
                    missing: ['Chọn lịch chăm sóc, AutoFly hoặc Marketing Automation để xác định luồng demo.'],
                    steps: ['Phân biệt lịch chăm sóc và sự kiện tự động hóa.'],
                    permissions: [],
                    related: [],
                    blockers: [],
                    verified: false,
                },
            };
    }
    if (/(?:tu .{0,12}khach.*den .{0,10}don|tao va quan ly khach|thuc hanh.*(?:them|tao).*khach)/.test(q)) {
        const r = getCreationFlows().find((x) => x.id === (/\bdon\b/.test(q) ? 'don-hang-ban' : 'khach-hang'));
        if (r)
            return {
                type: 'creation_flow',
                referenceId: r.id,
                titleVi: r.entityNameVi,
                categoryVi: r.moduleNameVi,
                summaryVi: [r.entityNameVi, ...r.sourcesVi].join(' '),
                score: 900,
                review: {
                    scope: r.entityNameVi,
                    status: 'PARTIAL_ANSWER',
                    missing: ['Cần xác nhận các trường bắt buộc và cấu hình trước khi lưu.'],
                    steps: r.sourcesVi.slice(0, 1),
                    permissions: [],
                    blockers: [],
                    related: [],
                    verified: false,
                },
            };
    }
    const doc = topicEvidence(question) ?? facetMatch(question);
    if (doc) {
        const meta = doc === 'vi-025'
            ? {
                permissions: ['Quyền sửa khách hàng.'],
                required: ['Thuộc phạm vi xem tất cả hoặc nhánh phụ trách phù hợp.'],
                steps: [
                    'Mở hồ sơ cần sửa và kiểm tra người phụ trách.',
                    'Kiểm tra quyền sửa khách hàng và phạm vi bản ghi.',
                ],
                ...(/nut|cho nao/.test(q)
                    ? {
                        status: 'PARTIAL_ANSWER',
                        missing: ['Chưa xác minh vị trí nút sửa trên giao diện đang sử dụng.'],
                    }
                    : {}),
            }
            : undefined;
        if (doc === 'vi-030' && /dong bo/.test(q))
            return documentHit(doc, {
                status: 'PARTIAL_ANSWER',
                missing: ['Cần tên kết nối và phiên bản để xác minh cách xử lý trùng khi đồng bộ.'],
            });
        if (doc === 'vi-1321')
            return documentHit(doc, {
                status: 'PARTIAL_ANSWER',
                missing: ['Cần tên phiên bản, gian hàng và loại chứng từ để xác nhận giới hạn kết nối.'],
            });
        return documentHit(doc, meta);
    }
    if (/danh sach lua chon/.test(q) &&
        /khach hang/.test(q) &&
        /luu|ghi nhan/.test(q) &&
        !/truong tuy chinh/.test(q))
        return reviewedRule('truong tuy chinh ' + q);
    if (/chot/.test(q) && /phieu thu/.test(q) && /so du|quy/.test(q) && !/bao cao|cuoi ky/.test(q))
        return reviewedRule('cong thuc tinh ton quy hien tai');
    if (/\b(?:coc|khong lay|khong nhan)\b/.test(q))
        return reviewedRule(q);
    if (/quan ly cong no/.test(q) && !/\b(?:tinh|ngay|moc|tuoi)\b/.test(q))
        return reviewedRule('quan ly cong no');
    if (/\b(?:tao|them)(?: moi)? khach hang\b/.test(q))
        return reviewedRule(q);
    return undefined;
}
export function fullSource(hit) {
    if (hit.type !== 'playbook' || !hit.summaryVi.startsWith('Trích đoạn'))
        return hit.summaryVi;
    return getPlaybookSections().find((r) => r.id === hit.referenceId)?.contentVi ?? hit.summaryVi;
}
export function canonical(f, forTesting = false) {
    const ref = f.evidence[0];
    if (!ref)
        return;
    const id = ref.evidence_id, r = f.review;
    const required = [...(r?.required ?? [])], any_of = r?.choices ?? [], blocking = [...(r?.blockers ?? [])], allow = [], exceptions = [];
    const q = canon(f.query);
    let entity = r?.scope ?? ref.module_vi, action = r?.operation ?? ref.title_vi, conclusion = 'UNKNOWN', reason = 'Các điều kiện đã biết chưa đủ để quyết định trên bản ghi cụ thể.';
    if (id.startsWith('order.cancel.')) {
        action = 'Hủy ' + entity;
        required.push('Đơn còn hiệu lực.', 'Đơn thuộc phạm vi xem.', 'Có quyền hủy đúng loại đơn.');
        if (id !== 'order.cancel.shared' &&
            !/\b(?:chua|khong) (?:hoan thanh|giao|xuat|nhap (?!hoan tra))|tra lai|(?<!chua nhap )hoan tra|tra hang/.test(q) &&
            (/\b(?:dang giao hang|da hoan thanh|da huy)\b/.test(q) ||
                /\b(?:xuat|nhap) (?:kho )?(?:mot phan|mot nua)\b/.test(q))) {
            conclusion = 'BLOCKED';
            reason = 'Trạng thái hoặc số lượng trên dòng của đơn thuộc trường hợp chặn hủy.';
        }
    }
    if (!r?.profile &&
        id === 'vi-9515' &&
        !requestScope(f.query).screen.length &&
        !requestScope(f.query).platform.length) {
        entity = 'Công việc';
        action = 'Tạo công việc';
        allow.push('Tạo thông thường hoặc tạo nhanh dạng ngăn kéo, chủ động chọn Chưa có người thực hiện.');
        exceptions.push('Tạo nhanh thu gọn trên Kanban và Lịch không có lựa chọn chưa giao.', 'API bỏ trường người thực hiện sẽ gán người tạo.', 'Automation yêu cầu người thực hiện.');
    }
    if (!r?.profile && id === 'vi-10076' && requestScope(f.query).version.length !== 1) {
        entity = 'Google Sheets';
        action = 'Đồng bộ khách hàng';
        required.push('V1 tạo cơ hội cần cấu hình chiến dịch còn hiệu lực và chưa khóa.');
        blocking.push('V2 không hỗ trợ tạo cơ hội trực tiếp.', 'V1 không tạo thêm cơ hội trùng nếu chiến dịch cấm trùng.');
        exceptions.push('V2 bỏ qua khách trùng khi đang bật chống trùng email hoặc điện thoại.');
    }
    if (id === 'vi-930')
        required.push('Có quyền sửa quy trình tự động hóa.');
    if (id === 'vi-007')
        required.push('Dự án còn hiệu lực và chưa khóa.', 'Công việc ở trạng thái mới.');
    if (id === 'fund.current.balance')
        required.push('Thời điểm chứng từ lớn hơn mốc chốt nếu đã khai báo mốc.', 'Phiếu thu và chi hoàn thành hoặc chuyển quỹ hợp lệ đã duyệt.');
    const profile = r?.profile;
    if (!profile && ref.source_type === 'qa_bank' && ['ANSWER_FOUND', 'PARTIAL_ANSWER'].includes(f.status)) {
        const question = qaById(id);
        const testRequest = forTesting ||
            f.constraints?.objective === 'QA_TESTER' ||
            f.constraints?.objective === 'IMPLEMENTATION_CONSULTANT';
        const title = testRequest && question?.answerVi === f.coreSummaryVi ? question.questionVi : undefined;
        f.procedure = documentProcedure(entity, f.coreSummaryVi, title, f.query);
    }
    const examples = profile?.examples ?? f.procedure?.examples;
    required.push(...(profile?.required ?? []));
    allow.push(...(profile?.allow ?? []));
    exceptions.push(...(profile?.exceptions ?? []));
    if (conclusion === 'UNKNOWN' &&
        (required.length || any_of.length || blocking.length || r?.permissions.length)) {
        conclusion = 'CONDITIONAL';
        reason =
            'Cần đối chiếu đủ điều kiện, quyền và trạng thái. Không suy ra được phép chỉ vì chưa thấy điều kiện chặn.';
    }
    if (profile?.kind === 'DATA_SOURCE') {
        conclusion = 'NOT_APPLICABLE';
        reason = 'Đây là đối chiếu chỉ số, không phải quyết định cho phép thao tác.';
    }
    if (f.status !== 'ANSWER_FOUND') {
        conclusion = 'UNKNOWN';
        reason = 'Còn thiếu bằng chứng hoặc có điều kiện cần đối chiếu.';
    }
    const logic = [];
    if (required.length)
        logic.push({ operator: 'AND', terms: required });
    if (any_of.length)
        logic.push({ operator: 'OR', terms: any_of });
    for (const block of blocking)
        logic.push({ operator: 'NOT', terms: [block] });
    const scope_detail = { ...requestScope(ref.title_vi), ...profile?.scope };
    const record = ref.source_type === 'permission_rule'
        ? getPermissionRulesIndex().find((x) => x.id === id)
        : ref.source_type === 'business_rule'
            ? getBusinessRulesIndex().find((x) => x.id === id)
            : undefined;
    return {
        fact_type: profile?.kind ??
            (r?.validation?.length
                ? 'VALIDATION'
                : r?.permissions.length
                    ? 'PERMISSION'
                    : r?.transitions?.length
                        ? 'STATE_TRANSITION'
                        : ref.source_type === 'setting'
                            ? 'CONFIGURATION'
                            : 'DOCUMENT'),
        rule_id: ref.rule_id ?? null,
        module_id: record?.moduleId ?? getModulesDirectory().find((m) => m.nameVi === ref.module_vi)?.id ?? null,
        feature_id: record?.id ?? null,
        actor: participants(f.query).business_actor,
        scope_detail,
        verification_status: ref.verification_status,
        evidence_ids: f.evidence.map((e) => e.evidence_id),
        permissions: r?.permissions ?? [],
        configuration_dependencies: profile?.settings ?? [],
        preconditions: uniq(required),
        inputs: examples?.map((e) => e.input) ?? [],
        outputs: profile?.postconditions ?? [],
        expected_results: examples?.map((e) => e.expected) ?? profile?.postconditions ?? [],
        postconditions: profile?.postconditions ?? [],
        formulas: profile?.formulas ?? [],
        side_effects: profile?.effects ?? [],
        dependencies: (profile?.links ?? []).map((l) => ({ ...l, scope: scope_detail })),
        fact_id: 'fact-' + id,
        evidence_id: id,
        entity,
        action,
        scope: ref.scope ?? ref.module_vi,
        required,
        any_of,
        blocking,
        logic,
        allow,
        exceptions: uniq(exceptions),
        state: r?.states ?? [],
        validation: r?.validation ?? [],
        transitions: r?.transitions ?? [],
        conditions: uniq([
            ...f.conditions,
            ...required,
            ...any_of,
            ...blocking,
            ...allow,
            ...(r?.permissions ?? []),
            ...(r?.validation ?? []),
        ]),
        conclusion,
        reason,
    };
}
export function clarify(query, c) {
    const q = canon(query);
    if (/\bphieu (?:cua (?:toi|minh|em) |nay |do )?(?:bi|da bi|khong duoc) (?:tu choi|duyet|huy|phe duyet|chap nhan)\b/.test(q) &&
        !/\b(?:xuat kho|nhap kho|phieu thu|phieu chi|chuyen kho|thu chi|thanh toan|nghi phep)\b/.test(q))
        return 'Bạn đang xử lý loại phiếu nào, ở trạng thái nào và thấy thông báo gì?';
    if (/\b(?:quyen|duoc phep|validation|rang buoc du lieu|hang loat)\b/.test(q)) {
        let conflict;
        const match = catalogHit(query, (note) => {
            conflict = note;
        });
        if (conflict)
            return conflict;
        if (match && /\bhang loat\b/.test(q))
            return;
    }
    if (c.schemaOnly ||
        (c.wantsJson && /^(?:quyen|dieu kien|trang thai|ngoai le|nguon|du lieu thieu|va| )+$/.test(q)) ||
        (/^json\b/.test(q) && /\b(?:quyen|trang thai)\b/.test(q) && !/cong viec|don|khach hang|phieu/.test(q)))
        return 'Bạn cần kiểm tra đối tượng và thao tác nghiệp vụ nào để điền các trường đã yêu cầu?';
    if (/\b(?:quyen|pham vi du lieu|hang loat|pham vi xem)\b/.test(q) &&
        !/\b(?:nhan su|tai khoan|nhay cam|khach|don|phieu|kho|cong viec|du an|co hoi|tich hop|bao cao|hop dong|bao gia|san pham|tin nhan|nguoi dung|nhom|thu|quy trinh|quy|ban ghi cua)\b/.test(q) &&
        /ngoai pham vi|hang loat|khong co quyen sua|chua duoc sua|thay doi quyen du lieu/.test(q))
        return 'Bạn đang thao tác ở phân hệ nào, trên loại bản ghi nào và với phạm vi quyền nào?';
    if (/(?:thay doi|dieu chinh).*\bcong no\b|phuong an.*tra hang|lua chon.*tra hang/.test(q))
        return 'Cần xác nhận loại chứng từ, thay đổi dự kiến và mốc đối soát trước khi so sánh phương án.';
    if (/(?:dao tao|nhan vien kinh doanh moi|trien khai crm)/.test(q) &&
        !(c.requested && /\b(?:(?:hoan thanh|ket thuc|da qua|da duoc) dao tao|(?:chon|mo|nhap|gan) (?:cum|nhom|lop|khoa|dot|lich|ma|don vi) dao tao|(?:phieu|hoa don|chung tu|tram|so|bang|danh sach) [a-z ]{1,36} dao tao)\b/.test(q)) &&
        !/don hang|quan ly cong viec|khach hang|tich hop/.test(q))
        return 'Bạn muốn đánh giá quy trình nào, cho nhóm nhân viên nào và theo mục tiêu nào?';
    return undefined;
}
// Semantic checks run on exactly the same facts for the Markdown and JSON transports.
export function assess(f, d) {
    const c = f.constraints;
    const missing = [];
    if (!c || !['ANSWER_FOUND', 'PARTIAL_ANSWER'].includes(f.status))
        return missing;
    const query = canon(f.query);
    const b = f.business;
    if (b?.validation.length && (d?.kind === 'test_cases' || d?.kind === 'uat')) {
        const { unknown, targets } = fieldTargets(f.query, b.validation, b.action);
        for (const name of unknown)
            missing.push('Chưa có quy tắc cho trường “' + name + '”.');
        const inputs = d.kind === 'test_cases' ? d.cases?.map((t) => t.test_data.value) : d.acceptance?.map((t) => t.input);
        for (const rule of targets) {
            const name = rule.split(':')[0];
            if (!inputs?.some((v) => v?.includes(name)))
                missing.push('Chưa có ca cho ' + name + '.');
        }
    }
    if (c.requested !== undefined && c.requested !== caseCount(d))
        missing.push('Có căn cứ cho ' + caseCount(d) + '/' + c.requested + ' mục được yêu cầu.');
    if (d?.kind === 'test_cases' && !d.cases?.length)
        missing.push('Chưa có ca kiểm thử thuộc loại yêu cầu với kết quả được xác minh.');
    if ((c.objective === 'QA_TESTER' || c.requested || c.type) &&
        d?.kind === 'test_cases' &&
        d.cases?.some((t) => t.type === 'regression'))
        missing.push('Chỉ kiểm tra được tài liệu, chưa đủ dữ kiện để chạy tình huống trên sản phẩm.');
    if (c.compare && /\bv[12]\b/.test(query) && (!/v1/i.test(f.coreSummaryVi) || !/v2/i.test(f.coreSummaryVi)))
        missing.push('Chưa có đủ căn cứ riêng cho cả hai phiên bản.');
    for (const goal of f.subgoals ?? [])
        if (goal.status !== 'ANSWERED' && goal.status !== 'NOT_APPLICABLE')
            missing.push('Chưa xác minh đầy đủ — ' + goal.label);
    if (c.compare &&
        targets(f.query).length >= 2 &&
        d?.kind === 'comparison' &&
        targets(f.query).some((t) => !d.columns.includes(t)))
        missing.push('Thiếu đối tượng so sánh.');
    if (d?.kind === 'uat' && c.objective === 'IMPLEMENTATION_CONSULTANT' && !d.acceptance?.length)
        missing.push('Thiếu kết quả sau thao tác để nghiệm thu.');
    const requestedMetrics = metrics(f.evidence[0]?.source_type === 'business_rule'
        ? withoutModuleLabel(f.query, f.evidence[0].module_vi) : query);
    if (requestedMetrics.length >= 2 &&
        /doi soat|rui ro|thay cho|bang nhau|lam so|co phai/.test(query) &&
        !f.review?.profile?.columns &&
        !f.review?.profile?.controls) {
        const backed = metrics(f.coreSummaryVi);
        for (const metric of requestedMetrics)
            if (!backed.includes(metric))
                missing.push('Chưa có căn cứ đối soát chỉ số ' + metric + '.');
    }
    if (c.objective === 'BUSINESS_ANALYST' && c.compare && d?.kind === 'decision_table')
        missing.push('Chưa đủ dữ liệu để lập bảng so sánh theo từng tiêu chí.');
    if (d?.kind === 'test_cases' &&
        d.cases?.some((t) => !t.test_data.value ||
            !t.evidence.some((id) => f.evidence.some((ref) => ref.evidence_id === id)) ||
            !t.expected_results.length))
        missing.push('Thiếu dữ liệu, nguồn hoặc kết quả mong đợi.');
    if (c.required.includes('conditions') && !b?.conditions.length && c.wantsJson)
        missing.push('Chưa xác minh điều kiện áp dụng.');
    if (c.required.includes('permissions') && !f.review?.permissions.length)
        missing.push('Chưa xác minh quyền bắt buộc.');
    if (c.required.includes('exceptions') && !b?.exceptions.length)
        missing.push('Chưa xác minh ngoại lệ.');
    if (b?.evidence_id === 'order.cancel.sale') {
        if (/doanh thu|loi nhuan|bao cao/.test(query))
            missing.push('Cần đối chiếu cách ghi nhận doanh thu và báo cáo theo kỳ.');
        if (/ton kho|tra lai|tra hang/.test(query))
            missing.push('Chưa xác minh biến động tồn kho sau xử lý trả hàng.');
        if (/thu coc|hoan tien/.test(query))
            missing.push('Chưa xác minh việc hoàn tiền và hạch toán khoản cọc.');
    }
    if (f.status === 'ANSWER_FOUND' && f.completeness?.missingRequirements.length)
        missing.push(...f.completeness.missingRequirements.map((r) => r.labelVi));
    return uniq(missing);
}
// An exact alias can identify a file operation without establishing a particular file format.
// The excerpt stays limited to what the document says. Never use an alias to prove a channel.
export function fileOperationScope(query, top) {
    if (top?.type !== 'qa_bank' || top.relatedOnly)
        return;
    const doc = qaById(top.referenceId);
    if (!doc || !doc.alternativeQuestionsVi?.some((alt) => canon(alt) === canon(query)))
        return;
    const text = canon(doc.questionVi + ' ' + doc.answerVi);
    if (!/\b(?:file|tep|sheet|workbook|bang tinh|trang tinh|cot du lieu|mau nhap|mau xuat)\b/.test(text))
        return;
    return 'Nguồn xác nhận nghiệp vụ xử lý tệp. Chưa xác nhận định dạng Excel cho trường hợp này.';
}
