import { canon } from './fact-catalog.js';
// Dates are local examples, not timestamps inferred from tenant data.
export function boundaryExamples(f) {
    const boundary = f.review?.profile?.boundary;
    if (!boundary)
        return [];
    const { subject, direction, unit } = boundary;
    const byDay = unit === 'date', q = canon(f.query);
    const points = [
        ['trước', -1],
        ['đúng', 0],
        ['sau', 1],
    ];
    const named = points.filter(([label]) => new RegExp('\\b' + canon(label) + '\\b').test(q));
    const dates = byDay ? ['14/06', '15/06', '16/06'] : ['08:59:59', '09:00:00', '09:00:01'];
    const samples = named.length === 2 || (f.constraints?.requested === 1 && named.length === 1) ? named : points;
    return samples.map(([label, delta]) => {
        const value = 100 + (delta > 0 ? 30 * direction : 0);
        return {
            type: 'boundary',
            title: subject + ' ' + label + ' mốc chốt',
            given: (byDay
                ? 'Kỳ 01/06–30/06, chốt ngày 15/06, xét ngày lịch.'
                : 'Tính lại toàn bộ tồn quỹ, chốt lúc 09:00:00 cùng ngày.') +
                ' Số dư chốt 100, không phát sinh khác.',
            input: subject + ' hoàn thành, hợp lệ, số tiền 30, ' + (byDay ? 'ngày ' : 'lúc ') + dates[delta + 1] + '.',
            action: byDay
                ? 'Lọc báo cáo quỹ theo kỳ tháng 6, đối chiếu phần trong kỳ.'
                : 'Tính lại tồn quỹ hiện tại rồi đối chiếu số dư.',
            expected: (byDay ? 'Phần trong kỳ' : 'Tồn quỹ hiện tại') +
                ' = ' +
                value +
                '. ' +
                (delta > 0
                    ? 'Tính ' + (direction === 1 ? 'cộng' : 'trừ') + ' 30 sau mốc chốt.'
                    : 'Không tính chứng từ trước hoặc đúng mốc chốt.'),
        };
    });
}
export function validationExamples(entity, op, rules) {
    const examples = [];
    for (const rule of rules) {
        const name = rule.split(':')[0];
        const emit = (value, ok, type = ok ? 'positive' : 'negative') => examples.push({
            type,
            title: name + ' · ' + value,
            given: 'Có quyền ' + op + ', các trường khác hợp lệ. Chỉ xét ràng buộc này trên ' + entity + '.',
            input: name + ' = ' + value,
            action: 'Gửi dữ liệu để ' + op + ' và kiểm tra lỗi tại ' + name + '.',
            expected: (ok ? 'Thỏa ràng buộc được kiểm tra. ' : 'Không thỏa ràng buộc được kiểm tra. ') + rule,
        });
        if (/phải là người dùng hợp lệ/i.test(rule)) {
            emit('Mã NV-00 không tồn tại trong danh sách người dùng thử.', false);
            emit('Mã NV-01 thuộc một người dùng hợp lệ trong danh sách thử.', true);
        }
        const min = rule.match(/tối thiểu (-?\d+(?:\.\d+)?)/i), max = rule.match(/tối đa (-?\d+(?:\.\d+)?)/i);
        if (/phải là số|kiểu số|số nguyên/i.test(rule) && (min || max)) {
            const lower = Number(min?.[1] ?? -Infinity), upper = Number(max?.[1] ?? Infinity);
            for (const n of new Set([lower - 1, lower, lower + 1, upper - 1, upper, upper + 1].filter(Number.isFinite)))
                emit(String(n), n >= lower && n <= upper, 'boundary');
        }
        if (/bắt buộc nhập/i.test(rule))
            for (const v of ['không truyền', 'null', 'chuỗi rỗng'])
                emit(v, false);
        if (/phải là số|số nguyên/.test(rule))
            emit('“abc”', false);
        else if (/định dạng ngày/.test(rule))
            emit('“không phải ngày”', false);
        else if (/kiểu văn bản/.test(rule))
            emit('“Mẫu ABC”', true);
    }
    return examples;
}
