// This is a closed grammar for simple arithmetic, not a general expression evaluator.
// Operands represent already filtered aggregates, never raw tenant records.
import { canon } from './fact-catalog.js';
export function formulaExperiments(text) {
    const parts = text.match(/^([\p{L}\d ]{2,75}) = ([\p{L}\d ]{1,90}) ([+−×÷/]) ([\p{L}\d ]{1,90}?)( × 100%?)?\.?$/u);
    if (!parts ||
        /\b(?:neu|khi|thi|chi khi|tru khi|hoac|lam tron|toi da|toi thieu|trong truong hop|tuy theo|khong am|co the)\b/.test(canon(text)))
        return [];
    const [, target, left, op, right, percent] = parts;
    if (!left || !right || left === right || [left, right].some((x) => !/^\p{L}/u.test(x)))
        return [];
    const ratio = op === '÷' || op === '/';
    if (percent && !ratio)
        return [];
    const pairs = ratio
        ? [
            [3, 4],
            [4, 4],
        ]
        : op === '−'
            ? [
                [7, 3],
                [4, 4],
            ]
            : [
                [3, 4],
                [2, 5],
            ];
    return pairs.map(([a, b], i) => {
        const result = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : (a / b) * (percent ? 100 : 1);
        const value = result + (percent?.endsWith('%') ? '%' : '');
        return {
            type: i && a === b ? 'boundary' : 'positive',
            title: 'Đối soát ' + target,
            given: 'Dùng hai đại lượng đã lọc đúng phạm vi của công thức, cùng đơn vị và kỳ đối chiếu khi áp dụng.',
            input: left + ' = ' + a + ', ' + right + ' = ' + b + '.',
            action: 'Tính ' + target + ' theo công thức “' + text + '” và đối chiếu với kết quả hiển thị trên dữ liệu mẫu.',
            expected: target + ' = ' + value + ' theo phép tính ' + a + ' ' + op + ' ' + b + (percent ?? '') + '.',
            fail: 'Giá trị ' + target + ' khác ' + value + ' khi giữ nguyên hai đại lượng và phạm vi đã chọn.',
        };
    });
}
