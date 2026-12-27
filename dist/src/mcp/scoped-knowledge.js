// Public projections of reviewed documents. Keep display instructions out of the rules.
import { modelEvidence } from './document-models.js';
import { canon, documentHit, qaById } from './fact-catalog.js';
import { reviewedRule } from './reviewed-rules.js';
import { metrics, requestScope } from './requirements.js';
import { externalPurpose } from './business-focus.js';
import { projectionsCurrent } from './projection-ledger.js';
function project(id, title, summary, operation, scope, profile, meta = {}) {
    const hit = documentHit(id, { scope, operation, steps: profile.steps ?? [], profile, ...meta });
    if (!hit)
        return;
    const ids = [id, ...(profile.supporting ?? []).map((x) => x.id)];
    if (!projectionsCurrent(ids))
        return;
    return { ...hit, titleVi: title, summaryVi: summary };
}
function sync(scope, q) {
    const label = 'Google Sheets';
    const versions = scope.version;
    if ((versions.length && !versions.some((x) => ['V1', 'V2'].includes(x))) ||
        scope.integration.length > 1 ||
        /\b(?:excel|mobile|import|webhook v2)\b/.test(q))
        return;
    const first = versions.includes('V1') && !versions.includes('V2'), second = versions.includes('V2') && !versions.includes('V1');
    if (metrics(q).includes('Dòng đã đọc') && /khach|ho so|thanh cong|chi so|kpi/.test(q)) {
        if (first)
            return;
        const summary = 'Số dòng Google Sheets đã đọc hoặc xếp hàng chờ không phải số khách mới. Ở V2, dòng trùng bị chặn, thiếu thông tin nhận diện, lỗi kiểm tra hoặc tích hợp bị tắt trước lúc xử lý đều có thể không tạo hồ sơ.';
        const steps = [
            'Chốt cùng kỳ, tệp và tab. Tách số dòng đã đọc, số đang chờ, số bị bỏ qua và số báo lỗi.',
            'Đối soát từng dòng theo email, điện thoại hoặc tên với danh sách Khách hàng. Tách hồ sơ đã tồn tại, chỉ đếm một lần mỗi mã khách thực sự tạo mới trong kỳ.',
            'Giữ riêng dòng chưa khớp để kiểm tra dữ liệu và cấu hình trùng trước khi xử lý lại.',
        ];
        return project('vi-5578', 'Google Sheets V2 · số dòng đọc và số khách mới', summary, 'Đối soát khách mới', label, {
            kind: 'DATA_SOURCE',
            scope: { integration: [label], version: ['V2'] },
            steps,
            controls: steps,
            risks: ['Dùng số dòng làm số khách mới có thể làm tăng sai KPI thu hút khách và sai tỷ lệ chuyển đổi.'],
            settings: ['Chính sách trùng email và số điện thoại.'],
            supporting: [
                {
                    id: 'vi-5574',
                    statement: 'Dòng trùng trường đang bị cấm trùng không tạo thêm hồ sơ và không ghi đè khách cũ.',
                },
                {
                    id: 'vi-5568',
                    statement: 'Cần ít nhất tên, điện thoại hoặc email khách hàng sau khi ghép và kiểm tra.',
                },
            ],
            goals: ['Phân biệt dòng đọc và khách mới', 'Nguyên nhân chênh lệch', 'Đối soát theo hồ sơ'].map((label) => ({ label, supported: true })),
            links: [{ relation: 'SYNCHRONIZES', target: 'Khách hàng', source: 'vi-5578' }],
        }, { related: ['Khách hàng'] });
    }
    if ((versions.length < 2 &&
        !/^(?:tich hop |ket noi )?google sheets?$/.test(q) &&
        !/\b(?:co hoi|chien dich|trung|dong bo hai chieu|v1.*v2|v2.*v1|ban cu.*v2|v2.*ban cu|luong dong bo|nghiem thu|uat)\b/.test(q)) ||
        /\b(?:lich su|dinh dang|dong doc|loi xac thuc|quyen|chia se|nhap don hang)\b/.test(q))
        return;
    const data = 'Dòng mới dùng email kh01@example.invalid đã có trên KH-01. Cấu hình không cho trùng email.';
    const examples = [];
    const columns = [];
    const clauses = [], steps = [], blockers = [], allow = [], required = [], exceptions = [];
    if (!second) {
        clauses.push('Google Sheets V1 dùng Apps Script gửi dữ liệu một chiều về CRM. Có thể tạo cơ hội khi đã chọn chiến dịch hợp lệ, chưa khóa và thỏa chính sách trùng cơ hội. Nếu cấm trùng khách theo email hoặc điện thoại, luồng dùng hồ sơ đang có khi có chiến dịch, không tạo thêm khách trùng.');
        required.push('V1 cần chọn chiến dịch có hiệu lực, chưa khóa để tạo cơ hội.');
        allow.push('V1 có thể dùng khách cũ để tạo cơ hội khi chiến dịch và chính sách trùng cho phép.');
        blockers.push('V1 không tạo thêm cơ hội trùng khi chiến dịch cấm trùng.');
        steps.push('Kiểm tra kết nối V1, cấu hình chiến dịch còn hiệu lực và chưa khóa.', 'Gửi một dòng qua Apps Script rồi đối chiếu hồ sơ và cơ hội theo chiến dịch.');
        examples.push({
            type: 'integration',
            title: 'V1 · hồ sơ cũ đủ điều kiện',
            given: 'Chiến dịch đang mở, đã chọn trong kết nối V1, dữ liệu hợp lệ, chưa có cơ hội trùng.',
            input: data,
            action: steps[1],
            expected: 'Có cơ hội mới trên KH-01 trong chiến dịch, không tạo thêm khách trùng.',
        });
        columns.push({
            label: 'V1',
            sources: ['vi-10076'],
            values: {
                'Chiều đồng bộ': 'Bảng tính vào CRM, không ghi ngược',
                'Cách nhận': 'Apps Script gửi webhook',
                'Chiến dịch': 'Chọn chiến dịch còn hiệu lực, chưa khóa',
                'Khách bị chặn trùng': 'Dùng hồ sơ cũ nếu có chiến dịch. Nếu không, báo không thành công.',
                'Tạo cơ hội': 'Có thể tạo nếu chiến dịch và quy tắc trùng cho phép',
            },
        });
    }
    if (!first) {
        clauses.push('Google Sheets V2 chỉ đồng bộ khách hàng vào CRM, không hỗ trợ chọn chiến dịch và không tạo cơ hội trực tiếp. Email hoặc điện thoại trùng bị bỏ qua khi cấu hình cấm trùng. Nếu cho phép trùng vẫn cần qua các kiểm tra tạo khách.');
        blockers.push('V2 không tạo cơ hội trực tiếp.');
        exceptions.push('V2 bỏ qua dòng trùng email hoặc điện thoại nếu cấu hình cấm trùng.');
        steps.push('Kiểm tra kết nối V2 và ánh xạ cột email của tab thử.', 'Thêm một dòng chưa đọc, dùng Đồng bộ ngay hoặc chờ lượt đọc định kỳ.', 'Chờ xử lý xong rồi đối chiếu danh sách khách và cơ hội theo email thử, tách các luồng tự động khác.');
        const run = steps.slice(-2).join(' ');
        examples.push({
            type: 'integration',
            title: 'V2 · khách trùng',
            given: 'Đã ánh xạ email trên tab thử V2. KH-01 đang có hiệu lực.',
            input: data,
            action: run,
            expected: 'Bỏ qua dòng trùng, không tạo khách trùng và không tạo cơ hội trực tiếp.',
        }, {
            type: 'integration',
            title: 'V2 · khách mới',
            given: 'Kết nối V2 hoạt động. Dữ liệu hợp lệ, chưa có hồ sơ trùng.',
            input: 'Tên Khách mẫu 02, email kh02@example.invalid trên dòng chưa đọc.',
            action: run,
            expected: 'Sau khi tạo khách thành công, V2 không tạo cơ hội trực tiếp cho khách này.',
        });
        columns.push({
            label: 'V2',
            sources: ['vi-10076'],
            values: {
                'Chiều đồng bộ': 'Bảng tính vào CRM, không ghi ngược',
                'Cách nhận': 'Đọc định kỳ hoặc Đồng bộ ngay, tối đa 50 dòng/tab/lượt',
                'Chiến dịch': 'Không hỗ trợ chọn',
                'Khách bị chặn trùng': 'Bỏ qua, không tạo thêm khách',
                'Tạo cơ hội': 'Không tạo trực tiếp',
            },
        });
    }
    for (const label of versions)
        if (!columns.some((c) => c.label === label))
            columns.push({ label, values: {}, sources: [] });
    const channel = first ? 'V1' : second ? 'V2' : 'V1 và V2';
    const title = label + ' ' + channel;
    return project('vi-10076', title + ' · đồng bộ khách hàng và cơ hội', clauses.join(' '), 'Đồng bộ khách hàng qua ' + title, title, {
        kind: 'INTEGRATION_MAPPING',
        scope: { integration: [label], version: columns.filter((c) => c.sources.length).map((c) => c.label) },
        columns,
        examples,
        steps,
        data,
        allow,
        required,
        exceptions,
        settings: ['Quy tắc chống trùng email và số điện thoại.'],
        postconditions: examples.map((x) => x.expected),
        message: second
            ? 'Google Sheets V2 chỉ đồng bộ khách hàng vào Getfly, không có mục chọn chiến dịch nên không tạo cơ hội trực tiếp.'
            : clauses[0],
        links: [{ relation: 'SYNCHRONIZES', target: 'Khách hàng', source: 'vi-10076' }],
    }, {
        blockers,
        related: ['Khách hàng', 'Cơ hội'],
        ...(versions.some((v) => v !== 'V1' && v !== 'V2')
            ? { status: 'PARTIAL_ANSWER', missing: ['Chưa xác minh một số phiên bản được yêu cầu.'] }
            : {}),
    });
}
function assignment(q, scope) {
    const task = /\b(?:cong viec|tao viec|luu viec moi|viec chua giao|chua co nguoi thuc hien)\b/.test(q);
    if (!task ||
        !/(?:nguoi (?:thuc hien|lam|nhan viec)|chua giao|khong (?:co )?ai (?:lam|nhan)|phan cong sau)/.test(q) ||
        /\b(?:go bo|chuyen ve|sua de|bo theo doi|viec con|viec cha|ap dung mau|nhan lai|da hoan thanh|loc|nguoi giao va|nguoi phu trach va|quyen xoa|xoa cong viec)\b/.test(q))
        return;
    const impact = /anh huong|tac dong|neu bo|bat buoc.*thi sao/.test(q);
    const later = /phan cong|giao (?:viec |cho .{1,30} )?sau|sau do giao|roi giao|gan .{0,25}sau/.test(q);
    const trace = /truy vet|ma quy tac|nguon xu ly/.test(q);
    if (!impact &&
        !later &&
        !trace &&
        !/\b(?:tao|them|chua giao|bo trong|khong co|khong chon|bat buoc|khong (?:co )?ai|de trong|chon nguoi)\b/.test(q))
        return;
    if (/\b(?:mobile|excel|import|webhook|sdk|di dong)\b/.test(q) || scope.integration.length)
        return;
    const form = 'Form đầy đủ', drawer = 'Ngăn kéo';
    const options = [form, drawer, 'Kanban', 'Lịch', 'API', 'Automation'];
    const selected = options.filter((x) => scope.screen.includes(x) || scope.platform.includes(x));
    const visible = (label) => !selected.length || selected.includes(label);
    const columns = [];
    const examples = [];
    const statements = [], exceptions = [], allow = [], blockers = [], steps = [], supporting = [];
    const data = 'Công việc “Gọi lại KH-01”, dự án thử đang mở.';
    const hasForm = visible(form) || visible(drawer);
    if (hasForm) {
        const names = [form, drawer].filter(visible).join(' và ');
        statements.push('Có thể tạo công việc không có người thực hiện. ' +
            names +
            ' có lựa chọn “Chưa có người thực hiện”. Trên màn hình tạo thông thường, Người thực hiện không bắt buộc. Mặc định là người đăng nhập, trừ khi mở từ lối tắt chưa giao. Chọn chưa giao rồi lưu thì công việc ở trạng thái Mới tạo, ngày nhận việc để trống.');
        steps.push('Mở ' + names.replace(' và ', ' hoặc ') + ' để tạo công việc.', 'Nhập tên, chọn “Chưa có người thực hiện” rồi lưu.', 'Mở lại và xác nhận việc Mới tạo, chưa có người nhận và ngày nhận việc trống.');
        allow.push(names + ' cho phép chủ động chọn Chưa có người thực hiện.');
        for (const label of [form, drawer].filter(visible)) {
            columns.push({
                label,
                sources: ['vi-9515'],
                values: {
                    'Chưa có người thực hiện': 'Có, ngay đầu danh sách',
                    'Phương thức lựa chọn': 'Chủ động chọn mục chưa giao',
                    'Giới hạn': 'Mặc định là người đăng nhập, trừ lối tắt chưa giao',
                },
            });
            examples.push({
                type: 'positive',
                title: label + ' · tạo việc chưa giao',
                given: 'Có quyền tạo công việc trong dự án đang mở.',
                input: data + ' Màn hình ' + label + ', chọn Chưa có người thực hiện.',
                action: 'Mở ' + label + ', nhập tên, chọn Chưa có người thực hiện, lưu rồi mở lại công việc.',
                expected: 'Công việc được lưu ở trạng thái Mới tạo, chưa có người thực hiện, ngày nhận việc trống.',
            });
        }
    }
    for (const label of ['Kanban', 'Lịch'].filter(visible)) {
        const limit = 'Tạo nhanh thu gọn trên ' + label + ' không hiển thị lựa chọn “Chưa có người thực hiện”.';
        statements.push(limit);
        exceptions.push(limit);
        columns.push({
            label,
            sources: ['vi-9515'],
            values: {
                'Chưa có người thực hiện': 'Không hiển thị',
                'Phương thức lựa chọn': 'Không thể chọn mục chưa giao tại đây',
                'Giới hạn': 'Chỉ áp dụng cho tạo nhanh thu gọn',
            },
        });
        if (selected.length)
            examples.push({
                type: 'negative',
                title: 'Tạo nhanh trên ' + label,
                given: 'Có quyền tạo việc.',
                input: data,
                action: 'Mở tạo nhanh thu gọn trên ' + label + ' và kiểm tra danh sách Người thực hiện.',
                expected: limit,
            });
    }
    for (const [label, mode, result] of [
        ['API', 'Không truyền trường Người thực hiện', 'Hệ thống tự gán người tạo làm người thực hiện.'],
        ['Automation', 'Để trống Người thực hiện', 'Bắt buộc chọn người thực hiện.'],
    ])
        if (visible(label)) {
            const statement = label + ' · ' + mode + '. ' + result;
            statements.push(statement);
            exceptions.push(statement);
            columns.push({
                label,
                sources: ['vi-9515'],
                values: { 'Chưa có người thực hiện': result, 'Phương thức lựa chọn': mode, 'Giới hạn': result },
            });
            if (selected.length)
                examples.push({
                    type: label === 'API' ? 'integration' : 'negative',
                    title: label + ' · ' + mode,
                    given: 'Có quyền thiết lập luồng thử.',
                    input: data + ' ' + mode,
                    action: 'Thử tạo công việc qua ' + label + ' rồi kiểm tra người được gán hoặc yêu cầu bắt buộc.',
                    expected: result,
                });
        }
    const goals = [];
    const links = columns.map((c) => ({
        relation: 'DISPLAYED_ON',
        target: c.label,
        source: 'vi-9515',
        condition: c.values['Chưa có người thực hiện'],
    }));
    if (later && hasForm) {
        const edit = 'Để phân công sau, người sửa cần quyền Sửa công việc, đúng phạm vi và dự án không bị khóa.';
        supporting.push({ id: 'vi-9516', statement: edit }, { id: 'vi-1804', statement: 'Có thể đổi người nhận ở công việc khi quyền và trạng thái cho phép.' });
        statements.push(edit);
        steps.push('Mở Sửa công việc, chọn nhân viên mẫu An ở Người thực hiện rồi lưu.', 'Mở lại chi tiết, kiểm tra Người thực hiện đã là An. Phân công khác với thao tác Nhận việc.');
        for (const label of [
            'Tạo công việc chưa giao',
            'Lưu công việc',
            'Phân công sau',
            'Kiểm tra kết quả',
            'Giới hạn màn hình',
        ])
            goals.push({
                label,
                supported: true,
                ids: /Phân công|Kiểm tra/.test(label) ? ['vi-9516', 'vi-1804'] : ['vi-9515'],
            });
    }
    else if (later)
        goals.push({ label: 'Phân công sau trên kênh đã chọn', supported: false });
    if (impact) {
        supporting.push({
            id: 'vi-9517',
            statement: 'Việc chưa giao không cộng vào KPI nhân viên, có nhóm riêng ở báo cáo khối lượng. Người liên quan có thể nhận việc Mới tạo khi dự án chưa khóa.',
        }, {
            id: 'vi-9533',
            statement: 'Khi áp dụng mẫu quy trình, bỏ trống bị chặn. Chủ động chọn chưa giao thì lưu được.',
        });
        links.push({
            relation: 'AFFECTS',
            target: 'KPI và báo cáo khối lượng',
            source: 'vi-9517',
            condition: 'Công việc chưa giao',
        }, {
            relation: 'REQUIRES',
            target: 'Mẫu quy trình',
            source: 'vi-9533',
            condition: 'Áp dụng mẫu cần chọn người hoặc chọn chưa giao',
        });
    }
    const missing = trace && /ma quy tac/.test(q)
        ? ['Có mã tài liệu công khai, chưa xác minh mã quy tắc riêng cho lựa chọn này.']
        : [];
    return project('vi-9515', 'Công việc · lựa chọn người thực hiện', statements.join(' '), 'Tạo công việc', 'Công việc', {
        kind: 'UI_BEHAVIOR',
        scope: {
            screen: columns.map((c) => c.label).filter((s) => s !== 'API' && s !== 'Automation'),
            platform: scope.platform,
        },
        columns,
        examples,
        goals,
        steps,
        data,
        allow,
        exceptions,
        supporting,
        links,
        actors: ['Người giao việc', 'Người thực hiện', 'Người liên quan', 'Người quản lý dự án'],
        postconditions: examples.map((e) => e.expected),
        risks: impact
            ? [
                'Có thể chặn tạo việc chưa giao ở form đầy đủ, ngăn kéo và lúc áp dụng mẫu. Cần xác minh cách giữ dữ liệu công việc cũ, quyền sửa, bộ lọc và khả năng tương thích API.',
            ]
            : undefined,
    }, {
        blockers,
        missing,
        status: missing.length ? 'PARTIAL_ANSWER' : 'ANSWER_FOUND',
        permissions: later ? ['Quyền Sửa công việc và phạm vi hợp lệ để phân công sau.'] : [],
    });
}
function cutoff(q) {
    if (!/phieu (?:thu|chi)/.test(q) || !/chot/.test(q) || !/quy|so du/.test(q) || /huy|xoa|quyen/.test(q))
        return;
    const payment = /phieu chi/.test(q);
    if (payment && /phieu thu/.test(q))
        return;
    const subject = payment ? 'Phiếu chi' : 'Phiếu thu';
    const period = /bao cao|theo ky|cuoi ky/.test(q);
    const profile = {
        kind: 'DATE_BOUNDARY',
        boundary: { subject, direction: payment ? -1 : 1, unit: period ? 'date' : 'datetime' },
        steps: [
            'Chọn quỹ và ghi nhận mốc chốt cùng số dư đầu kỳ.',
            'Kiểm tra trạng thái và thời điểm trên chứng từ.',
        ],
    };
    if (period)
        return project('vi-9379', 'Báo cáo quỹ theo kỳ · ' + subject, subject +
            ' hoàn thành xét theo ngày lịch. Với mốc chốt nằm trong kỳ, phần sau chốt tính từ ngày kế tiếp, không tính phát sinh ngay ngày chốt.', 'Đối chiếu báo cáo quỹ theo kỳ', 'Báo cáo quỹ theo ngày lịch', {
            ...profile,
            supporting: [
                {
                    id: 'vi-9392',
                    statement: 'Khi chốt giữa kỳ, phần trong kỳ gồm số dư đã chốt và phát sinh thuần từ ngày kế tiếp đến hết kỳ.',
                },
            ],
        });
    const hit = reviewedRule('cong thuc tinh ton quy hien tai');
    if (!hit?.review || !projectionsCurrent(['vi-9379']))
        return;
    profile.supporting = [
        {
            id: 'vi-9379',
            statement: 'Bằng đúng mốc ngày giờ hoặc trước mốc đều không tính. Sau mốc mới tính nếu đủ điều kiện. Báo cáo theo kỳ xét ngày lịch.',
        },
    ];
    profile.formulas = [
        'Số dư đầu kỳ + thu hoàn thành − chi hoàn thành + chuyển đến − chuyển đi đã duyệt hợp lệ.',
    ];
    hit.review.profile = profile;
    hit.review.operation = 'Tính lại tồn quỹ hiện tại';
    hit.review.steps = profile.steps;
    return hit;
}
export function scopedEvidence(text) {
    if (externalPurpose(text))
        return;
    const q = canon(text), scope = requestScope(text);
    if (scope.integration.includes('Google Sheets'))
        return sync(scope, q);
    return assignment(q, scope) ?? cutoff(q) ?? modelEvidence(text);
}
import { integrationFact } from './integration-facts.js';
import { getManifest } from './loader.js';
import { revision } from './reviewed-rules.js';
export function integrationEvidence(text) {
    if (externalPurpose(text))
        return;
    const item = integrationFact(text);
    if (!item || !projectionsCurrent(item.evidenceIds))
        return;
    const manifest = getManifest();
    const supporting = item.evidenceIds.map((id) => ({ id, statement: qaById(id).answerVi }));
    return {
        type: 'quy_tac_nghiep_vu',
        score: 950,
        referenceId: item.id,
        titleVi: item.title,
        categoryVi: 'Tích hợp KiotViet',
        summaryVi: item.summary,
        review: {
            status: item.missing.length ? 'PARTIAL_ANSWER' : 'ANSWER_FOUND',
            scope: item.title,
            operation: item.title,
            steps: item.details,
            blockers: [],
            permissions: [],
            missing: item.missing,
            verified: manifest?.be?.commitSha === revision.be && manifest?.fe?.commitSha === revision.fe,
            related: [],
            profile: {
                kind: 'INTEGRATION_MAPPING',
                scope: { integration: requestScope(text).integration },
                supporting,
                steps: item.details,
            },
        },
    };
}
// A version-specific document must prove that version. Never borrow another provider's steps.
export function compatibleScope(text, h) {
    const scope = requestScope(text), explicit = scope.version.filter((v) => v !== 'V6' || !/(?:getfly|crm) v6/.test(canon(text)));
    const projected = h.review?.profile?.scope;
    const seen = requestScope(h.categoryVi + ' ' + h.titleVi + ' ' + h.summaryVi);
    const versions = projected?.version ?? seen.version;
    if (explicit.length === 1 &&
        (!versions.includes(explicit[0]) || versions.some((v) => v !== explicit[0] && v !== 'V6')))
        return false;
    if (scope.integration.length === 1) {
        const providers = projected?.integration ?? seen.integration;
        if (providers.length && !providers.includes(scope.integration[0]))
            return false;
        if (scope.integration[0] === 'KiotViet' && providers.includes('KiotViet Salon'))
            return false;
    }
    return true;
}
// An exact document may discuss several versions. Keep only complete clauses attributable to the requested version.
export function scopedDocument(text, hit, exact) {
    const request = requestScope(text);
    if (compatibleScope(text, hit))
        return hit;
    if (!exact || hit.type !== 'qa_bank' || request.version.length !== 1)
        return;
    const row = qaById(hit.referenceId);
    if (!row)
        return;
    const expected = request.version[0];
    const declared = requestScope(row.moduleNameVi + ' ' + row.questionVi + ' ' + row.answerVi);
    if (request.integration.length &&
        declared.integration.length &&
        !request.integration.every((i) => declared.integration.includes(i)))
        return;
    if (!declared.version.length) {
        // An alias alone cannot verify the platform/version. Preserve the applicable common rule as partial.
        const note = 'Tài liệu chưa xác nhận phiên bản ' + expected + ' riêng cho trường hợp này.';
        return documentHit(row.id, { status: 'PARTIAL_ANSWER', missing: [note] });
    }
    if (!declared.version.includes(expected))
        return;
    const clauses = row.answerVi.split(/(?<=[.!?])\s+|;\s+/);
    let active = requestScope(row.questionVi).version;
    const applicable = clauses.filter((clause) => {
        const seen = requestScope(clause).version;
        if (seen.length)
            active = seen;
        if (/\bban cu\b/.test(canon(clause)))
            active = ['V1'];
        return active.length === 1 && active[0] === expected;
    });
    if (!applicable.length)
        return;
    const summaryVi = applicable.join(' ');
    if (!summaryVi || requestScope(summaryVi).version.some((version) => version !== expected))
        return;
    return { ...hit, titleVi: row.moduleNameVi + ' · ' + expected, summaryVi };
}
