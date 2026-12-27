import { canon } from './fact-catalog.js';
import { validationExamples } from './outcomes.js';
export function permissionExperiments(b) {
    const rows = [];
    const operation = b.action;
    const others = 'Dùng bản ghi thử thuộc phạm vi ' +
        b.entity +
        '. Giữ các điều kiện khác hợp lệ, chỉ thay đổi yếu tố đang xét.';
    const roleContext = others + ' ' + b.required.join(' ');
    const inspect = 'Yêu cầu ' +
        operation +
        ' trên dữ liệu thử, kiểm tra quyết định tại bước phân quyền trước khi ghi dữ liệu.';
    const routes = b.any_of;
    const requirement = b.required.map(canon);
    for (const permission of b.permissions) {
        // Some permission metadata lists a possible route such as direct access OR ownership.
        // Only a mandatory privilege may be used to infer a failed gate.
        const named = canon(permission);
        if (routes.length && !requirement.some((r) => r.includes(named) && !/(?:hoac|mot trong)/.test(r)))
            continue;
        if (/\b(?:hoac|neu|chua xac minh|co the)\b/.test(named))
            continue;
        for (const has of [false, true]) {
            const key = 'quyền ' + permission;
            rows.push({
                type: has ? 'positive' : 'negative',
                title: (has ? 'Đủ ' : 'Thiếu ') + key,
                given: others + (routes.length ? ' Vai trò đối chứng — ' + routes[0] + '.' : ''),
                input: 'Tài khoản mẫu ' + (has ? 'A có ' : 'B thiếu ') + key + '.',
                action: inspect,
                expected: has
                    ? 'Đạt riêng điều kiện ' +
                        key +
                        ' khi ' +
                        operation +
                        '. Vẫn phải kiểm tra các điều kiện trên bản ghi.'
                    : 'Không đạt điều kiện ' + key + ' khi ' + operation + '.',
                fail: has
                    ? 'Bị từ chối vì thiếu ' + key + ' dù quyền này đang có hiệu lực.'
                    : 'Tài khoản B vượt qua bước kiểm tra ' + key + ' dù không được cấp.',
            });
        }
    }
    const blocked = [];
    for (const block of b.blocking) {
        if (!block.trim() || /chưa xác minh|có thể|chưa đủ căn cứ/i.test(block))
            continue;
        blocked.push({
            type: 'negative',
            title: 'Trạng thái chặn ' + operation,
            given: others,
            input: 'Bản ghi thử ở điều kiện chặn — ' + block,
            action: 'Thử ' + operation + ' và kiểm tra phản hồi cùng trạng thái của bản ghi.',
            expected: 'Chặn thao tác ' + operation + ' khi gặp điều kiện “' + block + '”.',
            fail: 'Thao tác ' + operation + ' vẫn được thực hiện dù gặp điều kiện “' + block + '”.',
        });
    }
    if (rows.length)
        rows.push(...blocked);
    const onlyAlternatives = !rows.length;
    if (routes.length) {
        const rule = routes.join(' hoặc ');
        rows.push({
            type: 'negative',
            title: 'Không thuộc nhánh nào',
            given: roleContext.trim(),
            input: 'Tài khoản mẫu C không đáp ứng bất kỳ nhánh nào trong nhóm “' + rule + '”.',
            action: inspect,
            expected: 'Không đạt điều kiện cần ít nhất một trong các nhánh “' + rule + '”.',
            fail: 'Hệ thống bỏ qua toàn bộ nhóm điều kiện “' + rule + '”.',
        });
        for (const route of routes)
            rows.push({
                type: 'positive',
                title: 'Thỏa một nhánh độc lập',
                given: roleContext.trim(),
                input: 'Tài khoản mẫu chỉ thỏa nhánh “' + route + '” trong nhóm lựa chọn.',
                action: inspect,
                expected: 'Đạt riêng nhóm lựa chọn nhờ “' + route + '”. Không cần đồng thời tất cả các nhánh.',
                fail: 'Bị yêu cầu thêm một nhánh khác dù đã đáp ứng “' + route + '”.',
            });
    }
    return onlyAlternatives ? [...rows, ...blocked] : rows;
}
export function fieldTargets(query, rules, action = '') {
    const q = (' ' + canon(query) + ' ').replace(' ' + canon(action) + ' ', ' ');
    const explicit = [
        ...query.matchAll(/(?:trường|truong|cột|cot|ô|field)\s*[“"‘']([^“”"‘’']{1,95})[”"’']/giu),
    ].map((m) => m[1]);
    const targets = rules.filter((s) => {
        const name = canon(s.match(/"([^"]+)"/u)?.[1] ?? '');
        return (name &&
            (explicit.length ? explicit.some((k) => canon(k) === name) : (' ' + q + ' ').includes(' ' + name + ' ')));
    });
    return {
        targets,
        rules: explicit.length || targets.length ? targets : rules,
        unknown: explicit.filter((k) => !targets.some((s) => canon(s.match(/"([^"]+)"/u)?.[1] ?? '') === canon(k))),
    };
}
export function fieldExperiments(b, query) {
    const selection = fieldTargets(query, b.validation, b.action);
    const groups = [];
    for (const rule of selection.rules) {
        const rows = [];
        groups.push(rows);
        const field = rule.split(':')[0];
        const constraint = rule.slice(field.length + 1);
        const given = 'Dùng bản ghi thử của ' + b.entity + ', có quyền ' + b.action + '. Các trường khác hợp lệ.';
        const action = 'Nhập dữ liệu cho ' + field + ' rồi kiểm tra phản hồi tại bước ' + b.action + '.';
        function add(value, ok, aspect, type = ok ? 'positive' : 'negative') {
            rows.push({
                type,
                title: field + ' · ' + aspect,
                given,
                input: field + ' = ' + value,
                action,
                expected: (ok ? 'Thỏa' : 'Không thỏa') + ' riêng điều kiện ' + aspect + '. ' + rule,
                fail: ok
                    ? 'Bị báo lỗi ' + aspect + ' tại ' + field + ' với giá trị ' + value + '.'
                    : 'Giá trị ' + value + ' vượt qua bước kiểm tra ' + aspect + ' tại ' + field + '.',
            });
        }
        const reference = constraint.match(/phải là (người dùng|khách hàng|nhân viên|sản phẩm|phòng ban|dự án|kho) hợp lệ/i);
        if (reference) {
            add('mã 7002 không tồn tại trong danh mục thử', false, reference[1] + ' hợp lệ');
            add('mã 7001 thuộc một ' + reference[1] + ' còn hiệu lực trong danh mục thử', true, reference[1] + ' hợp lệ');
        }
        else if (/phải là số|kiểu số|số nguyên/.test(constraint)) {
            const bounded = validationExamples(b.entity, b.action, [rule]).filter((e) => e.type === 'boundary');
            if (bounded.length)
                rows.push(...bounded);
            else {
                const integer = /số nguyên/.test(constraint);
                add(integer ? '2,5 (số thập phân)' : '“abc”', false, integer ? 'số nguyên' : 'kiểu số');
                add('12', true, integer ? 'số nguyên' : 'kiểu số');
            }
        }
        else if (/kiểu văn bản/.test(constraint)) {
            add('mảng gồm hai phần tử [1, 2]', false, 'kiểu văn bản');
            add('“Mẫu số 12”', true, 'kiểu văn bản');
        }
        else if (/định dạng ngày/.test(constraint)) {
            add('31/02/2027 (ngày không tồn tại)', false, 'ngày hợp lệ');
            add('“không phải ngày”', false, 'định dạng ngày');
        }
        if (/bắt buộc nhập/.test(constraint)) {
            add('không truyền trường', false, 'bắt buộc nhập');
            add('null', false, 'bắt buộc nhập');
        }
    }
    // Cover each named field before spending the remaining budget on variants.
    if (selection.targets.length > 1) {
        const size = Math.max(...groups.map((g) => g.length));
        return Array.from({ length: size }, (_, i) => groups.flatMap((g) => g.slice(i, i + 1))).flat();
    }
    return groups.flat();
}
