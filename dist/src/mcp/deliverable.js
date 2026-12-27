import { impactReview } from './impact.js';
import { comparison } from './comparison.js';
import { examplesFor, selectedExamples, scenarios } from './test-case-generator.js';
import { canon } from './fact-catalog.js';
const sentences = (s) => s
    .split(/(?<=[.!?])\s+|\n+/u)
    .map((v) => v.trim())
    .filter(Boolean);
export function deliver(role, f) {
    const ref = f.evidence[0], b = f.business;
    if (!ref ||
        !b ||
        !['ANSWER_FOUND', 'PARTIAL_ANSWER', 'CONFLICTING_EVIDENCE', 'NEED_CLARIFICATION'].includes(f.status))
        return;
    const id = ref.evidence_id, known = f.coreSummaryVi, op = b.action, subject = b.entity;
    const g = f.constraints, q = canon(f.query);
    const permission = f.review?.permissions.join(' ') || 'Chưa xác minh quyền riêng cho thao tác này.';
    const limits = [
        ...new Set([
            ...(f.review?.missing ?? []),
            ...(f.completeness?.missingNoteVi ? [f.completeness.missingNoteVi] : []),
        ]),
    ].join(' ');
    const boundary = limits || 'Ngoài phạm vi ' + b.scope + ' cần xác minh riêng.';
    const render = (kind, title, columns, rows) => ({
        kind,
        title,
        columns,
        rows,
        source_id: id,
    });
    const lines = (kind, title, rows) => render(kind, title, ['Mục', 'Nội dung'], rows);
    if (f.status === 'NEED_CLARIFICATION')
        return lines('clarification', 'Cần xác nhận', [
            ['Phạm vi', known],
            ['Câu hỏi', boundary],
        ]);
    const profile = f.review?.profile;
    const comparisonTable = comparison(f);
    if (comparisonTable &&
        (role === 'BUSINESS_ANALYST' ||
            role === 'AI_AGENT' ||
            ((role === 'GENERAL_USER' || role === 'CUSTOMER') && !g?.required.includes('steps'))))
        return comparisonTable;
    const impacts = role === 'PRODUCT_OWNER' || role === 'PRODUCT_MANAGER' || role === 'EXECUTIVE'
        ? impactReview(b, known)
        : [];
    const presale = role === 'PRESALES' || role === 'SALES';
    const instructions = profile?.steps ?? f.review?.steps ?? [];
    const checks = instructions.length ? instructions : (f.procedure?.steps ?? []);
    const examples = examplesFor(f);
    const data = profile?.data ?? examples[0]?.input ?? 'Dữ liệu minh họa — ' + subject + ' · mã thử DEMO-01.';
    const expected = examples[0]?.expected ?? profile?.postconditions?.[0] ?? known;
    const uat = role === 'IMPLEMENTATION_CONSULTANT' || role === 'TRAINER';
    const acceptance = (uat ? selectedExamples(f, 8) : examples.slice(0, 8)).map((e) => ({
        given: e.given,
        input: e.input,
        when: e.action,
        then: e.expected,
        fail: e.fail ?? 'Với dữ liệu “' + e.input + '”, kết quả quan sát không khớp với tiêu chí “' + e.expected + '”.',
        evidence_id: e.source ?? id,
    }));
    if (role === 'BUSINESS_ANALYST') {
        if (b.transitions.length)
            return render('lifecycle', 'Vòng đời ' + subject, ['Đối tượng', 'Loại', 'Nội dung', 'Nguồn'], [
                ...b.state.map((t) => [subject, 'Trạng thái', t, id]),
                ...b.transitions.map((t) => [subject, 'Chuyển trạng thái', t, id]),
                ...b.blocking.map((t) => [subject, 'Chặn', t, id]),
            ]);
        const rows = [
            ...b.blocking.map((t) => [t, 'Chặn thao tác', id]),
            ...b.required.map((t) => [t, 'Điều kiện cần', id]),
            ...b.any_of.map((t) => [t, 'Một trong các lựa chọn', id]),
            ...b.allow.map((t) => [t, 'Cho phép trong phạm vi này', id]),
            ...b.validation.map((t) => [t, 'Kiểm tra dữ liệu', id]),
        ];
        for (const p of f.review?.permissions ?? [])
            if (!rows.some((r) => r[0]?.includes(p)))
                rows.push([p, 'Quyền cần kiểm tra', id]);
        if (!rows.length)
            for (const s of sentences(known))
                rows.push([subject, s, id]);
        if (rows.length && !rows.some((row) => row.join(' ').includes(known.slice(0, 30))))
            rows.push([subject, known, id]);
        for (const a of acceptance)
            rows.push(['Tiêu chí nghiệm thu · ' + a.input, a.when + ' → ' + a.then, a.evidence_id]);
        if (limits)
            rows.push(['Chưa đủ dữ kiện', limits, id]);
        return render(/ma tran quyen/.test(q) ? 'permission_matrix' : 'decision_table', 'Bảng quyết định · AS-IS', ['Điều kiện', 'Kết quả', 'Quy tắc'], rows);
    }
    if (role === 'QA_TESTER') {
        const cases = scenarios(f);
        // Preserve scope and exceptions when exporting tests derived from a prose
        // rule. Keep the reference separate from the expected, observable result.
        const cite = !!f.procedure?.examples.length;
        const context = known.length <= 640 ? known : (sentences(known)[0] ?? f.evidence[0]?.title_vi);
        return {
            ...render('test_cases', 'Ca kiểm thử · GENERATED_NOT_EXECUTED · Dữ liệu giả lập', ['ID', 'Điều kiện', 'Dữ liệu', 'Các bước', 'Kết quả mong đợi', ...(cite ? ['Căn cứ và phạm vi'] : [])], cases.map((c) => [
                c.id,
                c.preconditions.join(' '),
                c.test_data.value,
                c.steps.join(' '),
                c.expected_results.join(' '),
                ...(cite ? [f.evidence[0].module_vi + ' · ' + id + ' · ' + context] : []),
            ])),
            cases,
        };
    }
    if (role === 'CUSTOMER_SUPPORT') {
        const intro = profile?.message ??
            (known.length <= 440 && !/[|…]|vi-\d+|\.php/.test(known)
                ? known
                : sentences(known).slice(0, 2).join(' '));
        let draft = '';
        for (const sentence of sentences(intro)) {
            if (draft.length + sentence.length >= (intro.length <= 440 ? 450 : 270))
                break;
            draft += (draft ? ' ' : '') + sentence;
        }
        const brief = draft || 'Em cần xác nhận thêm phạm vi của ' + subject + ' để trả lời chính xác.';
        const reply = 'Chào anh/chị, ' + brief;
        const message = g?.channel === 'email'
            ? 'Kính gửi anh/chị,\n\n' + intro + '\n\nTrân trọng.'
            : g?.channel === 'phone'
                ? 'Em chào anh/chị. ' + brief + ' Anh/chị cho em biết trạng thái đang thấy được không?'
                : g?.channel === 'escalation'
                    ? 'Yêu cầu kiểm tra ' +
                        op +
                        '. ' +
                        intro +
                        ' Đính kèm thời điểm và thông báo đã ẩn thông tin cá nhân.'
                    : g?.channel === 'cause'
                        ? 'Kết quả đối chiếu — ' + intro + ' ' + boundary
                        : reply;
        return {
            ...lines('support_message', 'Phản hồi khách hàng · Support Decision Tree', [
                ['Gửi khách', message],
                ['Nội bộ · Phạm vi', op],
                ['Căn cứ', known],
                ...checks.map((s, i) => ['Kiểm tra ' + (i + 1), s]),
                [
                    'Nếu chưa khớp',
                    'Ghi nhận thời điểm, trạng thái và thông báo lỗi đã ẩn dữ liệu cá nhân. Chuyển hỗ trợ nếu tái hiện được sau khi kiểm tra ' +
                        subject +
                        '.',
                ],
            ]),
            message,
        };
    }
    if (role === 'DEVELOPER')
        return lines('trace', 'Truy vết nghiệp vụ công khai', [
            [ref.rule_id ? 'Mã quy tắc ' + ref.rule_id : 'Mã tài liệu ' + id, known],
            ['Phân hệ và chức năng', ref.module_vi + ' · ' + op],
            ...(!ref.rule_id
                ? [['Mã quy tắc', 'Chưa xác minh mã quy tắc riêng. Mã tài liệu chỉ dùng để đối chiếu.']]
                : []),
            ...f.evidence.slice(1).map((e) => ['Tài liệu ' + e.evidence_id, e.title_vi]),
            ...b.exceptions.map((t) => ['Ngoại lệ', t]),
            ['Phạm vi', b.scope],
            ['Quyền và kiểm tra nghiệp vụ', permission],
            ...checks.map((s) => ['Bước xử lý', s]),
            ...b.dependencies.map((link) => ['Liên quan · ' + link.target, link.condition ?? link.relation]),
            ...b.required.map((v) => ['Điều kiện cần', v]),
            ...b.validation.map((v) => ['Validation', v]),
            ...b.blocking.map((t) => ['Điều kiện chặn', t]),
            [
                'Giới hạn',
                'Không có quyền xem nguồn nội bộ. Chưa xác minh endpoint, giao dịch API hoặc kết quả kiểm thử sản phẩm.',
            ],
        ]);
    if (role === 'PRODUCT_MANAGER' || role === 'PRODUCT_OWNER') {
        const risks = profile?.risks ?? [];
        return {
            ...lines('acceptance_criteria', 'Đánh giá thay đổi', [
                ['Hiện tại', known],
                ['Đề xuất cần duyệt', 'Xác nhận phạm vi thay đổi đối với ' + op + '.'],
                ['Đối tượng và dữ liệu', [subject, ...(profile?.actors ?? []), ...f.relatedModules].join(', ')],
                ...(profile?.supporting?.map((s) => ['Phạm vi đã xác minh · ' + s.id, s.statement]) ?? []),
                ...b.exceptions.map((e) => ['Ngoại lệ', e]),
                ...impacts.flatMap((i) => [
                    ['Quy tắc chịu tác động', i.basis],
                    ['Rủi ro cần kiểm chứng', i.risk],
                    ['Cách kiểm tra', i.control],
                ]),
                ...risks.map((r) => ['Giả thuyết rủi ro', r]),
                ['Cần xác minh', 'Quyền, cấu hình, dữ liệu cần chuyển đổi, tích hợp và báo cáo ngoài các nguồn trên.'],
                ...b.dependencies.map((l) => ['Tác động cần kiểm tra · ' + l.target, l.condition ?? l.relation]),
                ...b.side_effects.map((effect) => ['Tác động hiện tại', effect]),
                [
                    'Phương án',
                    acceptance.length
                        ? 'Giữ hành vi hiện tại “' +
                            acceptance[0].then +
                            '” hoặc thử quy tắc mới trên cùng dữ liệu và duyệt riêng các sai khác.'
                        : 'Giữ quy tắc ' + op + ' hoặc thử thay đổi trên bản ghi mẫu rồi đối chiếu dữ liệu cũ.',
                ],
                ...acceptance.map((a) => [
                    'Tiêu chí nghiệm thu hiện trạng',
                    'Given ' + a.given + ' ' + a.input + ' · When ' + a.when + ' · Then ' + a.then,
                ]),
                ...(!acceptance.length
                    ? [['Giới hạn nghiệm thu', 'Chưa có kết quả sau thao tác được xác nhận cho thay đổi này.']]
                    : []),
            ]),
            acceptance,
        };
    }
    if (role === 'SYSTEM_ADMIN')
        return lines('checklist', 'Kiểm tra quyền và cấu hình', [
            ['Quy tắc', known],
            ['Quyền bắt buộc', permission],
            ['Đối tượng', subject],
            ...b.configuration_dependencies.map((v) => ['Cấu hình', v]),
            ...checks.map((s, i) => ['Kiểm tra ' + (i + 1), s]),
            ['Phạm vi', b.scope],
            [
                'Thao tác hàng loạt',
                'Chỉ dùng quyền của thao tác hàng loạt nếu nguồn xác nhận. Không suy từ quyền trên một bản ghi.',
            ],
            ...b.required.map((t) => ['Điều kiện', t]),
            ...b.blocking.map((t) => ['Trạng thái chặn', t]),
            ['Ngoại lệ', b.exceptions[0] ?? boundary],
            [
                'Kiểm tra',
                'So sánh cùng thao tác trên một bản ghi trong và một bản ghi ngoài phạm vi. Lưu cấu hình gốc trước khi thử.',
            ],
        ]);
    if (presale)
        return lines('demo', 'Kịch bản demo ' + subject, [
            ['Mục tiêu', op],
            ['Khách hàng', 'Nhóm đang vận hành ' + subject],
            ['Nhu cầu', ref.title_vi],
            ['Giá trị', 'Xác định trước điều kiện để ' + op + '.'],
            ['Dữ liệu giả lập', data],
            ['Chuẩn bị', b.required[0] ?? permission],
            ...(checks.length ? checks : [op]).map((v, i) => ['Bước ' + (i + 1), v]),
            ['Lời thoại', 'Anh/chị hãy xem kết quả trên dữ liệu minh họa. ' + expected],
            ['Kết quả và giới hạn', known],
            ['Câu hỏi', 'Đội ngũ của anh/chị cần xử lý ngoại lệ nào khi dùng ' + subject + '?'],
        ]);
    if (role === 'IMPLEMENTATION_CONSULTANT' || role === 'TRAINER')
        return {
            ...lines('uat', 'Checklist UAT và bàn giao', [
                ['Mục tiêu', op],
                ['Trạng thái', 'GENERATED_NOT_EXECUTED · Chưa thực hiện trên CRM.'],
                ['Chuẩn bị', acceptance[0]?.input ?? data],
                [
                    'Cấu hình',
                    b.configuration_dependencies.length
                        ? 'Kiểm tra và ghi lại cấu hình gốc trước khi thử. ' + b.configuration_dependencies.join(' ')
                        : 'Xác nhận phạm vi thử và quyền của tài khoản. ' + (b.required[0] || permission),
                ],
                [
                    'Trước khi thử',
                    'Dùng dữ liệu giả lập, ghi lại trạng thái ban đầu và che thông tin cá nhân trong minh chứng.',
                ],
                ...b.permissions.map((v) => ['Quyền', v]),
                ...b.exceptions.map((v) => ['Ngoại lệ', v]),
                ...checks.map((v, i) => ['Thao tác ' + (i + 1), v]),
                ...acceptance.flatMap((a, i) => [
                    ['Ca ' + (i + 1) + ' · Điều kiện', a.given],
                    ['Dữ liệu', a.input],
                    ['Thực hiện', a.when],
                    ['Đạt khi', a.then],
                    ['Không đạt', a.fail],
                ]),
                ['Căn cứ nghiệm thu', known],
                ...(!acceptance.length
                    ? [['Chưa đủ bằng chứng', 'Cần xác nhận kết quả sau thao tác trước khi ký nghiệm thu.']]
                    : []),
                [
                    'Nếu không đạt',
                    'Dừng nghiệm thu, lưu kết quả thực tế theo từng ca, chuyển người phụ trách và kiểm tra lại sau khi sửa.',
                ],
                ['Sau khi thử', 'Khôi phục cấu hình thử đã thay đổi và kiểm tra lại trạng thái ban đầu.'],
                [
                    'Bàn giao',
                    'Ghi người kiểm tra, ngày, kết quả và ngoại lệ theo nguồn ' +
                        id +
                        '. Chỉ ký nhận sau khi xác nhận đủ tiêu chí và xử lý các sai khác.',
                ],
            ]),
            acceptance,
        };
    if (role === 'EXECUTIVE')
        return lines('executive_summary', 'Tóm tắt quản trị', [
            ['Hành vi đã ghi nhận', known],
            ...impacts.slice(0, 1).flatMap((i) => [
                ['Rủi ro cần kiểm chứng', i.risk],
                ['Khuyến nghị', i.control],
            ]),
            ...b.formulas.map((v) => ['Cách tính', v]),
            ...b.side_effects.map((v) => ['Tác động đã xác minh', v]),
            ...(profile?.risks ?? ['Cần kiểm soát điều kiện của ' + op + ' trước khi tổng hợp số liệu.']).map((r) => [
                'Rủi ro dự kiến',
                r,
            ]),
            ...(profile?.controls ??
                (checks.length ? (instructions.length ? checks : checks.slice(0, 1)) : [permission])).map((c) => ['Điểm kiểm soát', c]),
            ...(limits
                ? [['Cần đối chiếu', limits]]
                : [['Giới hạn', 'Chưa xác minh tác động thực tế trên dữ liệu doanh nghiệp.']]),
        ]);
    if (role === 'AI_AGENT')
        return render('json', 'Dữ liệu bằng chứng', ['evidence_id', 'status', 'statement'], [[id, f.status, known]]);
    return lines('steps', 'Các bước kiểm tra', [
        ['Kết luận', known],
        ...b.permissions.map((t) => ['Quyền cần kiểm tra', t]),
        ...checks.map((v, i) => [String(i + 1), v]),
        ...b.exceptions.filter((e) => !known.includes(e)).map((e) => ['Ngoại lệ', e]),
        [
            'Kiểm tra kết quả',
            limits || 'Nếu kết quả khác, ghi lại trạng thái và liên hệ hỗ trợ, ẩn thông tin cá nhân.',
        ],
    ]);
}
export function printDeliverable(d, format, sources = []) {
    const cell = (v) => v.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
    const table = ['decision_table', 'comparison', 'permission_matrix', 'lifecycle', 'test_cases'].includes(d.kind) ||
        format === 'table';
    const checklist = ['checklist', 'uat'].includes(d.kind) || format === 'checklist';
    const lines = format === 'plain_text'
        ? d.rows.map((row) => row.join(' — '))
        : table
            ? [d.columns, d.columns.map(() => '---'), ...d.rows].map((row) => '| ' + row.map(cell).join(' | ') + ' |')
            : d.rows.map((row, i) => (checklist ? '- [ ] ' : d.kind === 'steps' ? i + 1 + '. ' : '- ') +
                row.filter((x) => !/^\d+$/.test(x)).join(' — '));
    return [
        d.title,
        '',
        ...lines,
        '',
        'Nguồn đối chiếu ' + [...new Set([d.source_id, ...sources, ...(d.column_sources ?? []).flat()])].join(', '),
    ].join('\n');
}
