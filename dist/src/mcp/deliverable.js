import { scenarios } from './test-case-generator.js';
import { canon } from './fact-catalog.js';
const sentences = (s) => s
    .split(/(?<=[.!?])\s+|\n+/u)
    .map((v) => v.trim())
    .filter(Boolean);
const sheets = [
    ['Chiều đồng bộ', 'Bảng tính vào CRM', 'Bảng tính vào CRM', 'Không tự ghi ngược'],
    ['Cách nhận', 'Apps Script gửi webhook', 'Đọc định kỳ hoặc Đồng bộ ngay', 'V2 tối đa 50 dòng mỗi tab mỗi lượt'],
    ['Chiến dịch', 'Có thể cấu hình', 'Không hỗ trợ chọn', 'V1 cần chiến dịch hiệu lực, chưa khóa'],
    [
        'Khách bị chặn trùng',
        'Có chiến dịch thì dùng hồ sơ cũ. Không có thì báo không thành công.',
        'Bỏ qua khách trùng',
        'Xét cấu hình email và điện thoại',
    ],
    [
        'Tạo cơ hội',
        'Có nếu thỏa điều kiện chiến dịch và chống trùng',
        'Không tạo trực tiếp',
        'Kiểm tra danh sách cơ hội của chiến dịch',
    ],
];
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
    const steps = f.review?.steps ?? [];
    const example = 'Dữ liệu minh họa — ' + subject + ' · mã thử DEMO-01.';
    const action = steps[0] ?? op;
    const result = b.validation[0] ?? b.required[0] ?? sentences(known)[0] ?? known;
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
    const order = id === 'order.cancel.sale';
    const gs = id === 'vi-10076';
    const task = id === 'vi-9515';
    const presale = role === 'PRESALES' || role === 'SALES';
    const paid = order && /\bthu|coc|thanh toan/.test(q);
    const taskSteps = [
        'Mở màn hình tạo công việc đầy đủ hoặc tạo nhanh dạng ngăn kéo.',
        'Tại Người thực hiện, chọn Chưa có người thực hiện rồi lưu công việc.',
        'Mở lại công việc, xác nhận trạng thái Mới tạo và ngày nhận việc trống.',
    ];
    const sheetSteps = [
        'Xác nhận kết nối V1 có chiến dịch còn hiệu lực, chưa khóa.',
        'Đối chiếu email và điện thoại với khách hiện có, kiểm tra chính sách trùng cơ hội.',
        'Đồng bộ dòng thử rồi mở chiến dịch và tra cơ hội của khách.',
    ];
    const checks = task
        ? taskSteps
        : gs
            ? sheetSteps
            : id === 'vi-1321'
                ? [
                    'So mã hóa đơn, gian hàng, chi nhánh và ngày mua.',
                    'Kiểm tra bộ lọc vận đơn, mặt hàng và đơn đã có.',
                    'Nếu đã có đơn, đối chiếu thanh toán riêng trước khi đồng bộ lại.',
                ]
                : id === 'vi-9501'
                    ? [
                        'Chốt cùng thời điểm để so số dư sổ và tiền kiểm đếm.',
                        'Đối chiếu số dư đầu kỳ, phiếu thu, chi và chuyển quỹ đã hoàn tất.',
                    ]
                    : steps;
    const data = gs
        ? 'Minh họa — khách KH-01, email kh01@example.invalid, chiến dịch DEMO đang mở.'
        : task
            ? 'Minh họa — công việc Gọi lại KH-01, chưa giao người thực hiện.'
            : example;
    const expected = gs
        ? 'V1 có thể tạo cơ hội cho hồ sơ cũ nếu chiến dịch hợp lệ và không vi phạm quy tắc trùng. V2 không tạo cơ hội trực tiếp.'
        : task
            ? 'Việc được lưu ở trạng thái Mới tạo, chưa có người thực hiện.'
            : result;
    if (gs && g?.compare && (role === 'BUSINESS_ANALYST' || role === 'AI_AGENT'))
        return render('comparison', 'So sánh Google Sheets', ['Tiêu chí', 'V1', 'V2', 'Ghi chú'], sheets.slice(0, g.requested ?? sheets.length));
    if (role === 'BUSINESS_ANALYST') {
        if (id === 'vi-10075' && g?.compare)
            return render('comparison', 'Phân biệt vai trò trong công việc', ['Tiêu chí', 'Người giao việc', 'Người thực hiện', 'Nguồn'], [
                ['Vai trò', 'Người giao việc là người lập việc', 'Người nhận việc trực tiếp xử lý', id],
                [
                    'Tạo thường',
                    'Người lập có thể giao cho người khác',
                    'Mặc định là người đăng nhập, có thể chọn chưa giao',
                    id,
                ],
                ['API bỏ trường người thực hiện', 'Người tạo cũng nhận việc', 'Tự gán cho người tạo', id],
                ['Khi chưa giao', 'Người tạo vẫn là người lập', 'Chưa có người nhận việc', id],
            ]);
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
        rows.push(['Chưa đủ dữ kiện', 'Chưa xác định', id]);
        return render(/ma tran quyen/.test(q) ? 'permission_matrix' : 'decision_table', 'Bảng quyết định · AS-IS', ['Điều kiện', 'Kết quả', 'Quy tắc'], rows);
    }
    if (role === 'QA_TESTER') {
        const cases = scenarios(f);
        return {
            ...render('test_cases', 'Ca kiểm thử · GENERATED_NOT_EXECUTED · Dữ liệu giả lập', ['ID', 'Điều kiện', 'Dữ liệu', 'Các bước', 'Kết quả mong đợi'], cases.map((c) => [
                c.id,
                c.preconditions.join(' '),
                c.test_data.value,
                c.steps.join(' '),
                c.expected_results.join(' '),
            ])),
            cases,
        };
    }
    if (role === 'CUSTOMER_SUPPORT') {
        const intro = order && !/chua xuat|chua co phieu xuat/.test(q)
            ? 'Nếu đơn đã xuất một phần hoặc xuất hết nhưng chưa hoàn trả theo điều kiện kho, hệ thống sẽ chặn hủy.'
            : gs
                ? expected
                : known;
        const next = checks[0] ?? 'Cho em xin trạng thái hiện tại và thông báo đã che thông tin cá nhân để kiểm tra thêm.';
        const message = 'Chào anh/chị, ' + intro + ' Anh/chị vui lòng kiểm tra giúp em. ' + next;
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
            [id, known],
            ['Phạm vi', b.scope],
            ['Kiểm tra ở máy chủ', permission],
            ...b.validation.map((v) => ['Validation', v]),
            ...b.blocking.map((t) => ['Điều kiện chặn', t]),
            [
                'Giới hạn',
                'Không có quyền xem nguồn nội bộ. Chưa xác minh endpoint, giao dịch API hoặc kết quả kiểm thử sản phẩm.',
            ],
        ]);
    if (role === 'PRODUCT_MANAGER' || role === 'PRODUCT_OWNER') {
        const risk = order
            ? 'Có thể sai lệch tồn kho, công nợ, phiếu thu và báo cáo nếu chứng từ hoàn trả chưa được đối soát.'
            : task
                ? 'Có thể chặn tạo việc chưa giao ở màn hình đầy đủ và ngăn kéo.'
                : 'Có thể thay đổi cách xử lý dữ liệu cũ của ' + subject + '.';
        const given = order ? 'Đơn bán đặt 10, đã xuất 4, chưa hoàn trả' : data;
        return lines('acceptance_criteria', 'Đánh giá thay đổi', [
            ['Hiện tại', known],
            ['Đề xuất cần duyệt', f.query],
            ['Đối tượng và dữ liệu', [subject, ...f.relatedModules].join(', ')],
            ['Ngoại lệ', b.exceptions[0] ?? boundary],
            ['Rủi ro dự kiến', risk],
            ...(order
                ? [['Kiểm soát cần rà soát', 'Quyền phê duyệt, lịch sử thay đổi và phiếu thu chi liên quan.']]
                : []),
            ['Phương án', 'Giữ quy tắc hiện tại hoặc thử cấu hình riêng trên dữ liệu mẫu trước khi mở rộng.'],
            [
                'Tiêu chí nghiệm thu hiện trạng',
                'Given ' +
                    given +
                    ' · When ' +
                    (order ? 'yêu cầu hủy đơn' : action) +
                    ' · Then ' +
                    (order ? 'chặn hủy do đã xuất kho một phần.' : expected),
            ],
            ['Câu hỏi mở', 'Ai duyệt ngoại lệ và lưu lịch sử thay đổi cho ' + subject + '?'],
        ]);
    }
    if (role === 'SYSTEM_ADMIN')
        return lines('checklist', 'Kiểm tra quyền và cấu hình', [
            ['Quy tắc', known],
            ['Quyền bắt buộc', permission],
            ['Đối tượng', subject],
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
            ['Mục tiêu', gs ? 'Minh họa cách tạo cơ hội từ Google Sheets theo phiên bản.' : op],
            ['Khách hàng', 'Nhóm đang vận hành ' + subject],
            ['Nhu cầu', gs ? 'Theo dõi khách từ bảng tính trong chiến dịch.' : ref.title_vi],
            [
                'Giá trị',
                gs
                    ? 'Đưa khách từ bảng tính vào chiến dịch mà vẫn kiểm tra trùng hồ sơ.'
                    : 'Xác định trước điều kiện để ' + op + '.',
            ],
            ['Dữ liệu giả lập', data],
            ['Chuẩn bị', b.required[0] ?? permission],
            ...(checks.length ? checks : [op]).map((v, i) => ['Bước ' + (i + 1), v]),
            ['Lời thoại', 'Anh/chị hãy xem kết quả trên dữ liệu minh họa. ' + expected],
            ['Kết quả và giới hạn', known],
            ['Câu hỏi', 'Đội ngũ của anh/chị cần xử lý ngoại lệ nào khi dùng ' + subject + '?'],
        ]);
    if (role === 'IMPLEMENTATION_CONSULTANT' || role === 'TRAINER')
        return lines('uat', 'Checklist UAT và bàn giao', [
            ['Mục tiêu', op],
            ['Chuẩn bị', data],
            ['Cấu hình', b.required[0] ?? permission],
            ...(checks.length ? checks : [op]).map((v, i) => ['Thao tác ' + (i + 1), v]),
            ...sentences(known).map((v) => ['Nghiệm thu', v]),
            ['Đạt khi', expected],
            ['Không đạt', 'Kết quả khác tiêu chí trên. Ghi lại bước gây lỗi và trạng thái.'],
            ['Bàn giao', 'Lưu kết quả UAT và ngoại lệ theo nguồn ' + id + '.'],
        ]);
    if (role === 'EXECUTIVE')
        return lines('executive_summary', 'Tóm tắt quản trị', [
            ['Hành vi đã ghi nhận', known],
            [
                'Rủi ro dự kiến',
                paid
                    ? 'Khoản đã thu có thể chưa khớp phiếu thu hoặc hồ sơ hoàn tiền. Không suy ra tự động hoàn tiền.'
                    : 'Có thể bỏ sót điều kiện áp dụng khi ' + op + '.',
            ],
            ...(paid
                ? [
                    ['Rủi ro kho', 'Tồn kho có thể lệch nếu thiếu chứng từ hoàn trả.'],
                    ['Rủi ro báo cáo', 'Cần kiểm tra thay đổi công nợ, tránh đánh giá doanh thu từ trạng thái đơn.'],
                ]
                : []),
            [
                'Điểm kiểm soát',
                paid
                    ? 'Đối soát tiền đã thu, phiếu thu, hoàn tiền, quyền phê duyệt và lịch sử thay đổi trước khi chốt báo cáo.'
                    : checks.join(' ') || permission,
            ],
            ['Cần đối chiếu', boundary],
        ]);
    if (role === 'AI_AGENT')
        return render('json', 'Dữ liệu bằng chứng', ['evidence_id', 'status', 'statement'], [[id, f.status, known]]);
    return lines('steps', 'Các bước kiểm tra', [
        ['Kết luận', known],
        ...checks.map((v, i) => [String(i + 1), v]),
        [
            'Kiểm tra kết quả',
            limits || 'Nếu kết quả khác, ghi lại trạng thái và liên hệ hỗ trợ, ẩn thông tin cá nhân.',
        ],
    ]);
}
export function printDeliverable(d, format) {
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
    return [d.title, '', ...lines, '', 'Nguồn đối chiếu ' + d.source_id].join('\n');
}
