// Only literal, observable clauses in one accepted source can become tests.
// In particular, passing an access check does not imply a successful save.
import { documentCheck } from './document-checks.js';
import { compileChain } from './procedure-chain.js';
import { selectBranch } from './process-branches.js';
import { workflowObservation, unresolvedCondition } from './workflow-observation.js';
import { pairedObservations } from './paired-observations.js';
import { canon } from './fact-catalog.js';
const uncertain = /\b(?:chua xac minh|chua ro|co the|du kien|gia su|vi du|chua thay|duoc phep|phai|can|ngoai tru|tru khi|tuy|ngoai le|chua chac|du doan|co kha nang|chua the ket luan)\b/;
const observable = /\b(?:chan thao tac|chan sua|bi chan|tu choi|khong cho phep|khong hien thi|khong tao|(?:he thong|crm|phan mem) (?:tu dong |se )?(?:gan|hien thi|ghi nhan|tao|cap nhat|bo|giu|luu|xoa|chuyen|huy)|chuyen sang trang thai|giao dien (?:hien thi|them)|du lieu (?:giu|bo)|man hinh (?:tai|hien thi)|khong (?:giu|luu|ghi de)|giu nguyen|khong tu dong|khong tu them|tro lai cho duyet|duoc (?:xoa|ghi nhan|khoi phuc|cap nhat))\b/;
const privilege = /^(?:(?:Hệ thống|CRM|Hai phiên bản) )?(?:cần (?:có )?quyền|kiểm tra quyền|phải có quyền|yêu cầu quyền)\s+[“"]?((?:Truy cập|Xem|Chỉnh sửa|Thêm|Xóa|Sửa|Duyệt|Hủy) [\p{L}\d ()/]{2,65}?)[”"]?(?: khi ((?:xem|lưu|sửa|tạo|mở|xác nhận|cập nhật|duyệt|hủy|xóa) [\p{L}\d ()/]{2,80}))?\.?$/iu;
// Restrict boundaries to explicit input validation, excluding pagination and quotas
// that depend on a plan. A passed boundary is only a local fact.
const countLimit = /^((?:Cấu hình|Biểu mẫu|Bộ nhập|Bộ kiểm tra|Trường|Danh sách|Mã vạch|Tên|Nội dung)[\p{L} /]{0,75}?) (?:chỉ chấp nhận|chỉ cho phép|giới hạn|dài) tối đa ([1-9]\d{0,5}) (gian hàng|bản ghi|dòng|tệp|ký tự|nhân viên|sản phẩm|cột|hồ sơ)\.$/u;
const namedOperation = /^((?:(?:Luồng |Việc )?(?:khôi phục|thêm|tạo|duyệt|sửa|xem|cập nhật|xóa|kết nối|ngắt kết nối|mở)) [\p{L}\d /]{2,85}) (?:dùng|yêu cầu|kiểm tra|cần có) quyền ((?:Truy cập|Xem|Chỉnh sửa|Thêm|Xóa|Sửa|Duyệt|Hủy) [\p{L}\d ()/]{2,65}?)(?:, đồng thời ([^;,.]+))?\.$/iu;
export function documentProcedure(entity, statement, title = '', query = '') {
    const examples = [], steps = new Set();
    const sentences = [...new Set(statement.split(/(?<=[.!?])\s+|\n/u).map((s) => s.trim()))];
    const caveat = /\b(?:chua xac minh|chua ro|chua du can cu|tuy thuoc|tru khi|ngoai tru|ngoai le|chua the ket luan)\b/.test(canon(statement));
    if (title && !caveat && query) {
        const check = documentCheck(title, statement, query);
        if (check)
            return { examples: [check], steps: check.sequence ?? [check.action] };
        const chain = compileChain(sentences, query);
        if (chain)
            return { examples: chain, steps: chain.flatMap((e) => e.sequence ?? [e.action]) };
        const selected = selectBranch(sentences, query);
        if (selected)
            return selected;
    }
    for (const sentence of sentences) {
        if (sentence.length < 12 || sentence.length > 400 || /[|…]|\.\.\./.test(sentence))
            continue;
        const folded = canon(sentence);
        if (/^(?:mo|nhap|kiem tra|bam|chon|doi chieu|xac nhan|truy cap)\b/.test(folded))
            steps.add(sentence);
        if (caveat)
            continue;
        const pair = pairedObservations(entity, sentence);
        if (pair.examples.length) {
            examples.push(...pair.examples);
            for (const step of pair.steps)
                steps.add(step);
            continue;
        }
        const clause = sentence.match(/^(?:Khi|Nếu) ([^,;]{8,160}),\s+(.+)\.$/u);
        if (clause && !unresolvedCondition(clause[1]) && !uncertain.test(folded)) {
            const [, condition, outcome] = clause;
            const result = canon(outcome);
            if (outcome.split(/;\s*/).every((s) => observable.test(canon(s))) &&
                !/\b(?:neu|khi|hoac|nhung|sau do|hay|lien he|nen|kiem tra|doi chieu|de nghi|vui long)\b/.test(result)) {
                const action = 'Thử trên dữ liệu mẫu của ' + entity + ' với điều kiện “' + condition + '”.';
                const check = 'Đối chiếu kết quả quan sát được với mô tả “' + outcome + '”.';
                steps.add(action);
                steps.add(check);
                examples.push({
                    title: 'Đối chiếu ' + entity + ' · ' + condition,
                    type: /chan|tu choi|khong/.test(result) ? 'negative' : 'positive',
                    given: 'Tài khoản thử có phạm vi thao tác phù hợp cho ' + entity + '.',
                    input: 'Tình huống mẫu — ' + condition,
                    action,
                    expected: outcome + '.',
                    fail: 'Đã tái hiện đúng điều kiện nhưng kết quả không khớp với “' + outcome + '”.',
                });
            }
        }
        const limit = sentence.match(countLimit);
        if (limit && !/\b(?:khong|neu|co the|tuy|khi|mac dinh|theo goi)\b/.test(folded)) {
            const [, field, value, unit] = limit;
            const max = Number(value);
            steps.add('Kiểm tra giới hạn của ' + field + ' trên dữ liệu mẫu.');
            steps.add('Đối chiếu kết quả ở đúng ngưỡng và khi vượt giới hạn tối đa ' + max + ' ' + unit + '.');
            for (const n of [max, max + 1]) {
                const ok = n === max;
                examples.push({
                    type: ok ? 'boundary' : 'negative',
                    title: field + ' · ' + (ok ? 'đúng ngưỡng' : 'vượt ngưỡng'),
                    given: 'Chỉ xét giới hạn của ' + field + ' trong ' + entity + '. Các điều kiện khác đã thỏa.',
                    input: n + ' ' + unit,
                    action: 'Nhập dữ liệu thử gồm ' + n + ' ' + unit + ' rồi kiểm tra ràng buộc số lượng.',
                    expected: (ok ? 'Đạt' : 'Không đạt') + ' riêng giới hạn tối đa ' + max + ' ' + unit + ' của ' + field + '.',
                    fail: ok
                        ? 'Hệ thống báo vượt giới hạn khi chỉ có ' + max + ' ' + unit + '.'
                        : 'Hệ thống cho qua bước kiểm tra dù vượt giới hạn ' + max + ' ' + unit + '.',
                });
            }
        }
        const operation = sentence.match(namedOperation) ??
            sentence.match(/^Để ([\p{L}\d /]{3,90}), kiểm tra quyền [“"]((?:Truy cập|Xem|Chỉnh sửa|Thêm|Xóa|Sửa|Duyệt|Hủy) [\p{L}\d ()/]{2,65})[”"]\.$/u);
        if (operation && /\b(?:neu|hoac|khong|tru|chi khi|co the|chua)\b/.test(canon(operation[1])))
            continue;
        const match = operation ? [sentence, operation[2], operation[1]] : sentence.match(privilege);
        if (!match ||
            /\b(?:hoac|neu|tru|ngoai|khong|khi|va|nhung|chi|voi|de|duoc|theo|cho|tren|chua|co the)\b/.test(canon(match[1]).replace(/\bchi tieu\b/g, 'kpi')) ||
            /\b(?:neu|khi|hoac|ngoai tru|chua|khong|tuy)\b/.test(canon(match[2] ?? '')))
            continue;
        const permission = match[1].trim();
        if (!/^(?:Truy cập|Xem|Chỉnh sửa|Thêm|Xóa|Sửa|Duyệt|Hủy) /u.test(permission))
            continue;
        const op = match[2] ?? 'thao tác trên ' + entity;
        steps.add('Kiểm tra quyền ' + permission + ' trên tài khoản thử.');
        steps.add('Đối chiếu bước kiểm tra quyền khi ' + op + ' giữa hai tài khoản cùng phạm vi dữ liệu.');
        for (const present of [false, true]) {
            examples.push({
                type: present ? 'positive' : 'negative',
                title: 'Kiểm tra riêng quyền ' + permission,
                given: 'Dùng tài khoản thử cùng phạm vi dữ liệu hợp lệ cho ' +
                    entity +
                    '.' +
                    (operation?.[3] ? ' Điều kiện kèm theo — ' + operation[3] + '.' : ''),
                input: 'Tài khoản ' + (present ? 'A có' : 'B thiếu') + ' quyền ' + permission + '.',
                action: 'Kiểm tra điều kiện quyền ' + permission + ' khi ' + op + '.',
                expected: present
                    ? 'Thỏa riêng điều kiện quyền ' + permission + '. Chưa kết luận được phép lưu.'
                    : 'Không đạt điều kiện quyền ' + permission + '.',
                fail: present
                    ? 'Tài khoản có quyền nhưng điều kiện quyền này bị từ chối.'
                    : 'Tài khoản thiếu quyền nhưng hệ thống vẫn cho qua bước kiểm tra quyền này.',
            });
        }
    }
    if (title && !caveat && !examples.length) {
        const alternatives = [];
        const item = workflowObservation(title, statement, query, alternatives);
        if (item)
            for (const sample of [item, ...alternatives]) {
                examples.push(sample);
                steps.add(sample.action);
            }
    }
    return { steps: [...steps], examples };
}
