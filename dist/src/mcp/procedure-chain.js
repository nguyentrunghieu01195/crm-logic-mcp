// A sequence is compiled inside one document. Conditions are kept in source
// order, and a branch is usable only with its own observation, never a sibling's.
import { observationType, permittedEffect, ruleWords } from './observation.js';
import { conditionTruth, conditionContext, establishedFacts } from './condition-truth.js';
import { canon } from './fact-catalog.js';
const unsafe = /\b(?:chua xac minh|chua ro|chua du can cu|co the|tuy thuoc|ngoai tru|tru khi|ngoai le|chua chac|du kien|gia su|vi du|khong chac|chua the|co kha nang)\b/;
const operation = /^(?:Vào|Mở|Bấm|Nhấn|Chọn|Ghi|Đóng|Xác nhận|Lưu|Gửi|Gán|Tải|Nhập|Duyệt|Đánh dấu|Kiểm tra|Thực hiện|Chuyển|Tạo|Đặt|Cập nhật|Quét|Đối chiếu|Bật|Tắt|Gắn|Lập|Gỡ|Hoàn thành|Hoàn tất|Kích hoạt|Đăng ký|Phê duyệt|Chốt|Khóa|Mở lại|Sửa|Thêm|Đổi|Hủy|Truy cập|Điền|Yêu cầu) .{2,145}$/u;
const observation = /(?:^| )(?:được |bị |tự động |không |vẫn |sẽ )?(?:ghi nhận|khóa|mở khóa|thay đổi|cập nhật|chuyển (?:đến|về|sang)|quay về|gửi|lưu|tính lại|kết chuyển|trả về|giữ|hiển thị|xuất hiện|ẩn khỏi|chặn|từ chối|xóa|loại khỏi|tạo|phát sinh|gán|cộng vào|trừ khỏi|đồng bộ|bổ sung|hoàn lại|đánh dấu|đặt lại|giảm|tăng|kích hoạt|hủy|khôi phục|đưa vào|phân bổ|sinh ra|kết thúc|đổi thành|trở về|cấp|tách|ngừng)(?: |$)/iu;
// An explicit grant is evidence only of permission to perform that step.
// Keep the documented text intact instead of inferring persistence.
function observableResult(text) {
    if (/^(?:kiểm tra|đối chiếu|thử|chọn|bấm|nhấn|hãy|cần|phải) | (?:cần|phải|nên|có thể) (?:được|bị|cho phép) /iu.test(text))
        return false;
    if (permittedEffect(text))
        return true;
    // The name of a rejected command can itself contain a grant.
    if (/^(?:hệ thống|phần mềm|crm|giao diện) (?:từ chối|chặn) (?:thao tác|yêu cầu) .+/iu.test(text))
        return true;
    if (/\b(?:cho phep|duoc phep|duoc quyen)\b/.test(canon(text)))
        return false;
    if (observation.test(text))
        return true;
    return (/^(?:hệ thống|phần mềm|crm|giao diện) (?:chấp nhận|tiếp nhận|chuyển tới|liên kết|gắn) .+/iu.test(text) ||
        /^[^,;.]{2,85} (?:được|bị) (?:chuyển (?:tới|qua|cho|vào) |gắn |liên kết |tiếp nhận|chấp nhận|phê duyệt|mở lại|kết nối|kích hoạt|đồng ý|phát hành|xác nhận|phân công|xếp vào|đính kèm|ghép|thêm vào |hiện trên|cấp quyền)/iu.test(text));
}
const end = (s) => s.replace(/[.]+$/, '') + '.';
const includes = (s, t) => (' ' + s + ' ').includes(' ' + t + ' ');
const denied = /(?:^| )(?:khong|chua|khong con|chua tung|khong duoc|thay vi|bo qua)(?: bam| nhan| chon)?$/;
function conflicts(condition, query) {
    const state = conditionTruth(condition, query);
    return state === 'false' || state === 'conflict';
}
function mentioned(q, raw) {
    const k = canon(raw).replace(/^(?:nhan|bam|chon|thuc hien|tien hanh) /, '');
    if (k.length < 3)
        return false;
    const pos = (' ' + q + ' ').indexOf(' ' + k + ' ');
    return pos >= 0 && !denied.test(q.slice(0, pos).trim());
}
export function scenario(title, given, input, steps, expected, fail, type = 'positive') {
    const sequence = steps.map(end);
    return {
        title,
        given: end(given),
        input: end(input),
        sequence,
        action: sequence.join(' '),
        expected: end(expected),
        fail: end(fail),
        type,
    };
}
// Only ask about a decision if both the named screen and the command
// identify the process. A generic button is never sufficient on its own.
function requestDecision(steps, conditions, query, notify) {
    const q = canon(query);
    const first = steps[0]?.replace(/^(?:Mở|Vào|Truy cập) /u, '');
    const last = steps.at(-1)?.replace(/^(?:Nhấn|Bấm) /u, '');
    if (!first ||
        !last ||
        first === last ||
        conditions.length < 2 ||
        [first, last].some((s) => canon(s).split(' ').length < 3 || !includes(q, canon(s))))
        return;
    // The decision has already failed. Extract labels only to phrase a
    // clarification, never to recompute the sign of the parent expression.
    const pieces = conditions
        .flatMap((c) => c.split(/[()]| hoặc | và /iu))
        .map((s) => s.trim().replace(/^(?:không phải(?: là| rằng)?|không đúng là)(?: |$)/iu, ''))
        .filter((s) => s.length >= 4 && s.length <= 100 && !/[?…|]/.test(s));
    const issue = pieces.find((s) => conditionTruth(s, query) === 'conflict') ??
        pieces.find((s) => conditionTruth(s, query) === 'unknown');
    if (issue)
        notify('Trước khi “' + last + '”, vui lòng xác nhận điều kiện “' + issue + '” đúng hay sai trên bản ghi thử.');
}
// Undefined means this document is not a sequence. [] means a sequence
// exists but its branch cannot be safely inferred.
export function compileChain(sentences, query, onMissing) {
    if (!query || sentences.length < 2 || sentences.length > 18)
        return;
    const q = canon(query);
    const requirements = [], steps = [], outcomes = [];
    const choices = [];
    let explicit = false, unresolved = false;
    for (const sentence of sentences.flatMap((s) => s.split(/,\s+(?=(?:sau đó|tiếp theo|kế tiếp|cuối cùng|rồi)\s)/iu))) {
        const part = sentence.replace(/\.$/, '').trim();
        const pre = part.match(/^(?:Điều kiện(?: tiên quyết| ban đầu)?|Yêu cầu trước khi thực hiện|Điều kiện áp dụng|Trước khi bắt đầu|Chuẩn bị|Giả thiết)\s*[:,–-]\s*(.{4,185})$/iu) ?? part.match(/^(.{2,75} (?:phải|cần) (?:có|được|ở|còn|thuộc|đang|đủ|hoàn tất|bật) .{2,120})$/u);
        if (pre && !steps.length) {
            requirements.push(pre[1]);
            explicit = true;
            continue;
        }
        const intro = part.match(/^(?:Thao tác|Khi thực hiện|Sau khi thực hiện|Sau khi) (.{4,110}?) (?:có kết quả như sau|cho kết quả sau|thành công|hoàn tất)$/iu);
        if (intro) {
            steps.push(intro[1]);
            explicit = true;
            continue;
        }
        const conditional = part.match(/^(?:Nếu|Khi|Chỉ khi|Với) ([^,;]{3,145}), (.+)$/iu);
        if (conditional && steps.length) {
            choices.push({ ifText: conditional[1], then: conditional[2] });
            continue;
        }
        // A leading conditional may introduce the first instruction. Only
        // unwrap it if the clause is imperative, not a system observation.
        const firstAction = conditional && /^(?:mở|bấm|nhấn|chọn|nhập|vào|truy cập) /iu.test(conditional[2]);
        if (firstAction) {
            requirements.push(conditional[1]);
            explicit = true;
        }
        else if (!steps.length &&
            sentences.length >= 4 &&
            /^[^,;?]{2,60} (?:còn|đã|đang|chưa) [^,;?]{2,55}$/u.test(part) &&
            !operation.test(part) &&
            includes(q, canon(part))) {
            // An unlabelled initial state needs independent support in the question.
            requirements.push(part);
            continue;
        }
        const clean = (firstAction ? conditional[2] : part)
            .replace(/^(?:Bước \d+[:.]\s*|Đầu tiên,? |Trước hết,? |Sau đó,? |Tiếp đó,? |Kế tiếp,? |Rồi |Tiếp theo,? |Cuối cùng,? |Lúc này,? |Kết quả(?: mong đợi)?[: ,]+|Khi đó,? |Tại đây,? |Tiếp đến,? )/iu, '')
            .trim();
        const command = clean.replace(/^(?:người dùng|nhân viên|người lập|người phụ trách) (?:thực hiện )?/iu, '');
        const normalized = command.charAt(0).toUpperCase() + command.slice(1);
        const move = normalized.match(/^(.+?) (?:nếu|khi) (.+)$/u);
        if (!outcomes.length &&
            !choices.length &&
            operation.test(normalized) &&
            !/[;?]/.test(clean) &&
            (/^(?:Bấm|Nhấn|Mở|Chọn|Nhập|Quét|Vào|Truy cập|Bật|Tắt) /u.test(normalized) ||
                !observation.test(command.slice(command.indexOf(' ') + 1)))) {
            if (move) {
                requirements.push(move[2]);
                steps.push(move[1]);
            }
            else
                steps.push(normalized);
            continue;
        }
        if (/^(?:Bấm|Nhấn|Mở|Chọn|Nhập|Quét|Vào|Truy cập|Bật|Tắt) /u.test(normalized)) {
            unresolved = true;
            continue;
        }
        if (steps.length && observableResult(clean) && !/[;?]/.test(clean)) {
            if (choices.length)
                unresolved = true;
            outcomes.push(clean);
            continue;
        }
        unresolved = true;
    }
    if (!steps.length || (!explicit && steps.length < 2 && choices.length < 2))
        return;
    if (!explicit && !choices.length && !outcomes.length)
        return;
    const ungrouped = conditionContext(query);
    if (!ungrouped)
        return [];
    if (unresolved ||
        /\b(?:bo qua buoc|ngoai tru|tru khi|ngoai pham vi|thay vi|hoac)\b/.test(ungrouped) ||
        requirements.some((c) => conflicts(c, query)))
        return [];
    // A generic button alone cannot identify the procedure. Preserve the
    // order of actions explicitly supplied by the requester.
    if (!steps.some((s) => mentioned(q, s) && !/^(?:(?:bam|nhan|chon) )?(?:luu|gui|xac nhan|hoan tat|dong|ok)$/.test(canon(s))))
        return [];
    // Generic setup steps are shared across modules. An explicit click must
    // match at least one documented button before it can identify a procedure.
    const buttons = steps.filter((step) => /^(?:Bấm|Nhấn) /u.test(step));
    if (buttons.length &&
        /\b(?:bam|nhan)\b/.test(q) &&
        /(?:^|\s)(?:bấm|nhấn)\s/iu.test(query) &&
        !buttons.some((step) => mentioned(q, step)))
        return [];
    // A leading request to check a named action is a goal, not a timestamp.
    const timeline = canon(query.replace(/^(?:Tôi |Nhóm )?(?:cần|muốn) (?:kiểm tra|rà|đối chiếu) thao tác [^.!?]+[.!?]\s+/iu, ''));
    let last = -1;
    for (const step of steps) {
        if (/^(?:Bật|Tắt) /u.test(step) && conflicts(step, query))
            return [];
        const key = canon(step).replace(/^(?:nhan|bam|chon|thuc hien) /, '');
        const words = ' ' + timeline + ' ';
        // Prefer the full command over a matching noun in the setup.
        const exact = words.indexOf(' ' + canon(step) + ' ');
        let pos = exact >= 0 ? exact : words.indexOf(' ' + key + ' ');
        // A label may occur inside the screen name before the actual click.
        if (pos >= 0 && pos < last && /^(?:bam|nhan) /.test(canon(step))) {
            const later = words.indexOf(' ' + key + ' ', last);
            if (later >= 0 &&
                /\b(?:bam|nhan|roi|roi moi|sau do|tiep theo|toi muon|toi can|thu)$/.test(timeline.slice(0, later).trim()))
                pos = later;
        }
        if (pos >= 0) {
            if (denied.test(timeline.slice(0, pos).trim()) || pos < last)
                return [];
            last = pos;
        }
    }
    if (choices.length) {
        const decisions = choices.map((c) => conditionTruth(c.ifText, query));
        const selected = choices.filter((_, i) => decisions[i] === 'true');
        if (outcomes.length)
            return [];
        if (decisions.includes('conflict') || selected.length !== 1) {
            if (onMissing && (decisions.includes('conflict') || (!selected.length && decisions.includes('unknown'))))
                requestDecision(steps, choices.map((c) => c.ifText), query, onMissing);
            return [];
        }
        const choice = selected[0];
        if (!observableResult(choice.then))
            return [];
        requirements.push(choice.ifText);
        if (/[()]/.test(choice.ifText)) {
            const facts = establishedFacts(choice.ifText, query);
            if (facts.length)
                requirements.push('Đã xác định trên A01 — ' + facts.join(' và '));
        }
        else if (/ hoặc /iu.test(choice.ifText)) {
            const established = choice.ifText.split(/ hoặc /iu).filter((t) => conditionTruth(t, query) === 'true');
            if (!established.length)
                return [];
            requirements.push('Đã xác định trên A01 — ' + established.join(' và '));
        }
        outcomes.push(choice.then);
    }
    if (!outcomes.length ||
        [...steps, ...outcomes].some((s) => /\bhoac\b/.test(canon(s))) ||
        [...outcomes, ...steps, ...requirements].some((s) => unsafe.test(ruleWords(s).replace(/\b(?:khoan|so tien|chi phi|gia tri) du kien (?=duoc |bi )/g, ' ')) ||
            /[?…|]/.test(s) ||
            /\b(?:neu|khi|nhung|neu khong|nguoc lai)\b/.test(ruleWords(s))))
        return [];
    const expected = outcomes.map(end).join(' ');
    const given = requirements.length
        ? requirements.map(end).join(' ')
        : 'Tạo bản ghi thử A01 trong phạm vi được cấp quyền. Ghi lại trạng thái ban đầu.';
    const input = 'A01 — ' + [...requirements, ...steps].join(' → ');
    const verify = 'Đối chiếu kết quả trên A01 sau bước cuối với trạng thái ban đầu';
    return [
        scenario('Đối chiếu quy trình · ' + steps.at(-1), given, input, [...steps, verify], expected, 'Đã thực hiện đủ các bước nhưng thiếu hoặc sai kết quả “' + expected.replace(/\.$/, '') + '”', observationType(expected)),
    ];
}
