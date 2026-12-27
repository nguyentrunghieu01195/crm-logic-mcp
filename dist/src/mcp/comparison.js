import { canon, documentHit } from './fact-catalog.js';
import { requestScope, metrics } from './requirements.js';
import { projectionsCurrent } from './projection-ledger.js';
import { searchKnowledgeScopes } from './search.js';
import { externalPurpose } from './business-focus.js';
const missing = 'Chưa xác minh';
const labels = [
    ['Đơn bán', 'Đơn mua'],
    ['Phiếu thu', 'Phiếu chi', 'Chuyển quỹ'],
    ['Nhập kho', 'Xuất kho', 'Chuyển kho'],
    ['Khách hàng', 'Người liên hệ', 'Nhà cung cấp'],
    ['Người giao', 'Người thực hiện', 'Người liên quan'],
    ['Trước ngày chốt', 'Sau ngày chốt'],
    ['Tạo mới', 'Cập nhật'],
    ['Xóa', 'Hủy'],
    ['Vô hiệu hóa', 'Khóa'],
    ['Chờ duyệt', 'Đã duyệt', 'Đang giao', 'Hoàn thành', 'Đã hủy'],
];
export function targets(text) {
    const scope = requestScope(text), q = ' ' +
        canon(text)
            .replace(/don hang (mua|ban)/g, 'don $1')
            .replace(/nguoi nhan viec/g, 'nguoi thuc hien') +
        ' ';
    const groups = [
        scope.version,
        [...scope.screen, ...scope.platform],
        scope.integration,
        metrics(text),
        ...labels.map((group) => group.filter((x) => q.includes(' ' + canon(x) + ' '))),
    ];
    return groups.find((g) => g.length >= 2) ?? [];
}
function byDocument(id, topic, columns) {
    if (!projectionsCurrent([id]))
        return;
    return documentHit(id, {
        scope: topic,
        operation: 'Đối chiếu ' + topic,
        profile: { kind: 'DATA_SOURCE', columns },
    });
}
export function comparisonEvidence(text, compare) {
    if (externalPurpose(text))
        return;
    const q = canon(text);
    const names = targets(text);
    if (names.length < 2)
        return;
    const pair = (a, b) => names.includes(a) && names.includes(b);
    if (pair('Người giao', 'Người thực hiện')) {
        const values = {
            'Người giao': 'Người lập công việc',
            'Người thực hiện': 'Người trực tiếp xử lý công việc',
            'Người liên quan': 'Theo dõi, nhận thông báo',
        };
        const aliases = {
            'Người giao': 'Người giao việc / Người tạo việc',
            'Người thực hiện': 'Người thực hiện / Người nhận việc',
            'Người liên quan': 'Người liên quan / Người theo dõi',
        };
        return byDocument('vi-10075', 'Vai trò công việc', names.map((label) => ({
            label,
            sources: ['vi-10075'],
            values: { 'Tên gọi': aliases[label], 'Vai trò': values[label] },
        })));
    }
    if ((compare || /doi soat|rui ro|thay cho|bang nhau/.test(q)) &&
        !/kpi|san pham|theo ky|di tuyen|bao cao|bieu do/.test(q)) {
        if (pair('Doanh số', 'Doanh thu') || pair('Doanh thu', 'Thực thu')) {
            const values = {
                'Doanh số': 'Tổng số lượng nhân đơn giá từng dòng.',
                'Doanh thu': 'Thành tiền các dòng cộng phí vận chuyển, lắp đặt, thuế toàn đơn, trừ chiết khấu toàn đơn và làm tròn.',
                'Thực thu': 'Đối chiếu tiền đã thanh toán ghi riêng trên đơn. Có thể mới thanh toán một phần.',
            };
            return byDocument('vi-015', 'Chỉ số trên đơn', names.map((label) => ({
                label,
                sources: ['vi-015'],
                values: { 'Căn cứ trên đơn': values[label] ?? missing },
            })));
        }
        if (pair('Tồn kho', 'Tồn khả dụng') && !/co bien the/.test(q))
            return byDocument('vi-4199', 'Sản phẩm không biến thể', names.map((label) => ({
                label,
                sources: ['vi-4199'],
                values: {
                    'Cùng kho, sản phẩm không biến thể': label === 'Tồn kho'
                        ? 'Lượng tồn đã ghi.'
                        : 'Tồn đã ghi cộng nhập và chuyển đến chưa hoàn thành, trừ xuất và chuyển đi tương ứng.',
                },
            })));
    }
    if (!compare || /google sheets?|kiotviet/.test(q))
        return;
    // Independent probes, plus the original joint wording. Keep only attributable, whole statements.
    const joint = searchKnowledgeScopes(text, ['qa_bank'], 3);
    const sources = new Map();
    const criteria = Object.entries({
        Quyền: /quyen/,
        'Điều kiện': /dieu kien|bat buoc/,
        'Giới hạn': /gioi han/,
        'Công thức': /cong thuc|cach tinh/,
    }).filter(([, re]) => re.test(q));
    if (!criteria.length)
        criteria.push(['Quy tắc áp dụng', /./]);
    const columns = names.slice(0, 6).map((label) => {
        let sub = q;
        for (const other of names)
            if (other !== label)
                sub = sub.replace(' ' + canon(other) + ' ', ' ');
        const own = searchKnowledgeScopes(sub.replace(/so sanh|phan biet| va | voi /g, ' '), ['qa_bank'], 3);
        const column = { label, sources: [], values: {} };
        for (const [criterion, pattern] of criteria)
            for (const hit of [...own, ...joint]) {
                const statement = hit.summaryVi.split(/(?<=[.!?])\s+|\n/u).find((t) => {
                    const s = canon(t).replace(/don hang (ban|mua)/g, 'don $1');
                    return (t.length <= 245 &&
                        t.length > 12 &&
                        s.includes(canon(label)) &&
                        pattern.test(s) &&
                        !names.some((other) => other !== label && s.includes(canon(other))) &&
                        !/…/.test(t));
                });
                if (!statement || (sources.size >= 5 && !sources.has(hit.referenceId)))
                    continue;
                column.values[criterion] = statement;
                column.sources.push(hit.referenceId);
                sources.set(hit.referenceId, hit);
                break;
            }
        return column;
    });
    const [first, ...additional] = [...sources.values()];
    if (!first)
        return;
    const hit = documentHit(first.referenceId, {
        scope: first.categoryVi,
        operation: 'So sánh ' + names.join(', '),
        profile: {
            kind: 'DATA_SOURCE',
            columns,
            supporting: additional.map((h) => ({ id: h.referenceId, statement: h.summaryVi })),
        },
    });
    return hit;
}
export function comparison(f) {
    const columns = f.review?.profile?.columns;
    if (!columns || columns.length < 2 || !f.constraints?.compare)
        return;
    const criteria = [...new Set(columns.flatMap((c) => Object.keys(c.values)))];
    if (!criteria.length)
        criteria.push('Quy tắc áp dụng');
    const query = canon(f.query);
    const focused = criteria.filter((key) => query.includes(canon(key)));
    const selected = focused.length && !f.constraints.requested && !/lua chon nguoi|khac gi|phan biet/.test(query)
        ? focused
        : criteria;
    return {
        kind: 'comparison',
        title: 'Bảng so sánh · ' + f.business.entity,
        source_id: f.evidence[0].evidence_id,
        columns: ['Tiêu chí', ...columns.map((c) => c.label)],
        column_sources: columns.map((c) => [...new Set(c.sources)]),
        rows: selected
            .slice(0, f.constraints.requested ?? selected.length)
            .map((k) => [k, ...columns.map((c) => c.values[k] ?? missing)]),
    };
}
