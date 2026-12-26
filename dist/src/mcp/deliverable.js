import { excerpt } from './business-focus.js';
export function deliver(role, facts) {
    const ref = facts.evidence[0];
    if (!ref ||
        !['ANSWER_FOUND', 'PARTIAL_ANSWER', 'CONFLICTING_EVIDENCE', 'NEED_CLARIFICATION'].includes(facts.status))
        return;
    const id = ref.evidence_id;
    const target = ref.module_vi || ref.title_vi;
    const subject = ref.title_vi;
    const known = facts.coreSummaryVi;
    const limits = facts.review?.missing.join(' ') || facts.completeness?.missingNoteVi || '';
    const steps = facts.review?.steps ?? [];
    const blockers = facts.review?.blockers ?? [];
    const permission = facts.review?.permissions.join(' ') || 'Chưa có quy tắc quyền riêng trong nguồn này.';
    const boundary = limits || 'Chưa có căn cứ để mở rộng sang tình huống khác.';
    const render = (kind, title, columns, rows) => ({
        kind,
        title,
        columns,
        rows,
        source_id: id,
    });
    if (facts.status === 'NEED_CLARIFICATION')
        return render('clarification', 'Cần xác nhận', ['Phạm vi', 'Thông tin còn thiếu'], [[known, boundary]]);
    switch (role) {
        case 'BUSINESS_ANALYST':
            return render('decision_table', 'Bảng quyết định · AS-IS', ['Điều kiện', 'Kết quả', 'Quy tắc'], [
                ...blockers.map((b) => [b, 'Chặn thao tác', id]),
                [subject, known, id],
                ...(facts.review?.permissions.length ? [[permission, 'Cần thỏa cả điều kiện trạng thái', id]] : []),
                ['Ngoài các điều kiện đã đối chiếu', boundary, id],
            ]);
        case 'QA_TESTER':
            return render('test_cases', 'Ca kiểm thử · GENERATED_NOT_EXECUTED', ['ID', 'Điều kiện', 'Dữ liệu', 'Các bước', 'Kết quả mong đợi'], [
                [
                    'TC-POS-01',
                    subject,
                    'Bản ghi thử thuộc ' + target,
                    steps[0] ?? 'Tái hiện tình huống trong tài liệu ' + id,
                    known,
                ],
                [
                    'TC-NEG-01',
                    blockers[0] ?? 'Thiếu điều kiện áp dụng',
                    'Bản ghi đối chứng',
                    'Thay đổi từng điều kiện, thực hiện lại và so sánh',
                    blockers.length ? 'Thao tác bị chặn theo ' + id : 'Cần xác minh kết quả ngoài phạm vi ' + id,
                ],
                ...blockers
                    .slice(1)
                    .map((b, i) => [
                    'TC-BLOCK-' + (i + 1),
                    b,
                    'Kiểm tra biên',
                    'Đối chiếu trạng thái trước và sau thao tác',
                    'Bị chặn theo ' + id,
                ]),
                [
                    'TC-PERM-01',
                    'Đổi quyền nhưng giữ nguyên dữ liệu',
                    'Hai tài khoản thử',
                    'Đối chiếu quyền xem và quyền thao tác',
                    facts.review?.permissions.length ? permission : 'Cần xác minh ma trận quyền',
                ],
            ]);
        case 'CUSTOMER_SUPPORT':
            return render('support_message', 'Phản hồi khách hàng · Support Decision Tree', ['Tình huống', 'Thực hiện'], [
                ['Mẫu phản hồi', 'Chào anh/chị, ' + known + (limits ? ' ' + limits : '')],
                ...steps.map((s, i) => ['Kiểm tra ' + (i + 1), s]),
                [
                    'Nếu khác kết quả',
                    'Ghi nhận trạng thái và thao tác tại ' +
                        target +
                        '. Chuyển hỗ trợ khi tái hiện được, kèm thông báo đã ẩn dữ liệu cá nhân.',
                ],
            ]);
        case 'DEVELOPER':
            return render('trace', 'Truy vết quy tắc công khai', ['Điểm đối chiếu', 'Căn cứ'], [
                [id, known],
                ['Kiểm tra ở máy chủ', permission],
                ['Điều kiện chặn', blockers.join(' ') || boundary],
                [
                    'Giới hạn',
                    'Phiên công khai không được truy cập mã nguồn nội bộ. Chưa xác minh endpoint hoặc giao dịch qua API.',
                ],
            ]);
        case 'PRODUCT_MANAGER':
        case 'PRODUCT_OWNER':
            return render('acceptance_criteria', 'Đánh giá thay đổi', ['Phạm vi', 'Kết quả'], [
                ['Hiện tại', known],
                [
                    'Đề xuất',
                    'Nếu thay đổi quy tắc, kiểm tra tương thích của dữ liệu cũ và tác động tới ' +
                        (facts.relatedModules.join(', ') || target) +
                        '.',
                ],
                [
                    'Tiêu chí nghiệm thu đề xuất',
                    'Given dữ liệu thử phù hợp với ' +
                        id +
                        ' · When tái hiện ' +
                        subject +
                        ' · Then đối chiếu với hành vi hiện tại và ghi riêng mọi sai khác.',
                ],
                ['Câu hỏi mở', boundary],
            ]);
        case 'SYSTEM_ADMIN':
            return render('checklist', 'Kiểm tra cấu hình và phạm vi', ['Mục', 'Đối chiếu'], [
                ['Quy tắc', known],
                ['Quyền xem và quyền thao tác', permission],
                ['Trạng thái', blockers.join(' ') || boundary],
                [
                    'Cấu hình',
                    'Ghi lại cấu hình ban đầu của ' +
                        target +
                        '. Thử với tài khoản giới hạn trên dữ liệu mẫu trước khi áp dụng.',
                ],
            ]);
        case 'SALES':
        case 'PRESALES':
            return render('demo', 'Kịch bản demo', ['Bước', 'Nội dung'], [
                ['Dữ liệu giả lập', 'Dùng bản ghi mẫu thuộc ' + target + '. Xác nhận khách muốn xử lý tình huống nào.'],
                ['Minh họa', subject],
                ['Đối chiếu kết quả', known],
                ['Giới hạn cam kết', boundary],
            ]);
        case 'TRAINER':
        case 'IMPLEMENTATION_CONSULTANT':
            return render('uat', 'Checklist UAT và bàn giao', ['Hạng mục', 'Tiêu chí'], [
                ['Chuẩn bị', 'Tài khoản được phép thao tác và bộ dữ liệu thử thuộc ' + target],
                ['Bài tập', subject],
                ...steps.map((s, i) => ['Thao tác ' + (i + 1), s]),
                ['Nghiệm thu', known],
                ['Bàn giao', 'Ghi lại kết quả, lỗi và điều kiện chưa xác minh. ' + boundary],
            ]);
        case 'EXECUTIVE':
            return render('executive_summary', 'Tóm tắt quản trị', ['Mục', 'Nhận định'], [
                ['Hiện trạng', excerpt(known, 380)],
                ['Điểm cần kiểm soát', blockers[0] ?? steps[0] ?? 'Giám sát ngoại lệ khi áp dụng quy tắc ' + id],
                ['Ưu tiên', limits || 'Xác minh ngoại lệ trước khi thay đổi chính sách.'],
            ]);
        case 'AI_AGENT':
            return render('json', 'Dữ liệu cho AI Agent', ['evidence_id', 'status', 'statement'], [[id, facts.status, known]]);
        default:
            return render('steps', 'Các bước kiểm tra', ['Bước', 'Hướng dẫn'], [
                ['Kết luận', known],
                ...steps.map((s, i) => [String(i + 1), s]),
                [
                    'Kiểm tra kết quả',
                    limits || 'Nếu kết quả khác, gửi hỗ trợ trạng thái và thông báo đã ẩn thông tin cá nhân.',
                ],
            ]);
    }
}
export function printDeliverable(d, format) {
    const cell = (v) => v.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
    const table = ['decision_table', 'test_cases'].includes(d.kind) || format === 'table';
    const checklist = ['checklist', 'uat'].includes(d.kind) || format === 'checklist';
    const lines = format === 'plain_text'
        ? d.rows.map((row) => row.join(' — '))
        : table
            ? [d.columns, d.columns.map(() => '---'), ...d.rows].map((row) => '| ' + row.map(cell).join(' | ') + ' |')
            : d.rows.map((row, i) => (checklist ? '- [ ] ' : d.kind === 'steps' ? i + 1 + '. ' : '- ') +
                row.filter((x) => !/^\d+$/.test(x)).join(' — '));
    return [d.title, '', ...lines, '', 'Nguồn đối chiếu ' + d.source_id].join('\n');
}
