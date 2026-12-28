// Parse complete trigger -> observation pairs. Negation belongs to the clause
// it modifies. An unmatched condition must not activate another branch.
import { observationType, permittedEffect, ruleWords } from './observation.js';
import { conditionTruth, conditionContext, establishedFacts } from './condition-truth.js';
import { canon } from './fact-catalog.js';
const predicate = /^([\p{L}\d][\p{L}\d /-]{1,68}?) ((?:không |chưa )?(?:tự động |tự )?(?:được |bị )?(?:chuyển (?:về|sang|tới|đến|qua|cho|vào)|thêm vào|gắn (?:với|vào)|liên kết với|tiếp nhận|phát hành|phân công|quay về|trở về|đánh dấu|xếp vào|gán cho|giữ nguyên|giữ lại|ghi nhận|cập nhật|tính lại|lưu vào|gửi tới|gửi cho|hiển thị|xuất hiện|ẩn khỏi|loại khỏi|bổ sung|đồng bộ|khóa|mở khóa|tạo mới|bỏ qua|xóa|từ chối|thu hồi|trả lại|cộng vào|trừ khỏi|tăng thêm|giảm đi|khôi phục|chặn))(?: (.{1,135}))?$/iu;
const unsupported = /\b(?:tuy|co the|thong thuong|chua ro|chua the|chua chac|du kien|khong chac|khong mac dinh|chua xac minh|nhung|tru khi|ngoai tru|chua du can cu|vi du|gia su|can phai|khong phai|duoc phep|nen|hay|phai|de nghi|thu lai|neu|khi|hoac|neu khong|nguoc lai|ngoai le)\b/;
function branch(s) {
    if (!s.endsWith('.') || s.length > 325 || /[;?…|]/u.test(s))
        return;
    const body = s.slice(0, -1);
    const forward = body.match(/^(?:Sau khi|Khi|Nếu|Mỗi khi|Ngay khi|Với) ([^,]{4,140}), (.+)$/iu);
    const reverse = !forward && body.match(/^([^,]{5,150}?) (?:sau khi|khi|nếu) ([^,]{4,140})$/iu);
    const trigger = forward?.[1] || (reverse && reverse[2]), effect = forward?.[2] || (reverse && reverse[1]);
    if (!trigger || !effect)
        return;
    // Group connectors belong to the trigger. Keep modal and exception
    // checks on every other word and on the effect itself.
    const check = ruleWords(trigger).replace(/\b(?:khong phai(?: la| rang)?|hoac)\b/g, ' ');
    if (unsupported.test(check))
        return;
    if (permittedEffect(effect) && !unsupported.test(ruleWords(effect).replace(/\bduoc phep\b/g, ''))) {
        const subject = effect.split(/ (?:không )?(?:được phép|được quyền|cho phép) /iu)[0];
        return { trigger, effect, subject };
    }
    if (unsupported.test(ruleWords(effect)))
        return;
    if (/\b(?:con lai|nhu tren|truong hop nay|ca hai|ca ba|tat ca cac muc tren)\b/.test(canon(trigger)))
        return;
    if (/^(?:kiem tra|doi chieu|hay|nen|can|vui long|thu lai) | truoc$/.test(canon(effect)))
        return;
    const change = effect.match(predicate);
    if (!change)
        return;
    const subject = ruleWords(change[1]);
    const qualified = /^(?:được|bị) /iu.test(change[2]) && !/^(?:khong|chua) /.test(subject);
    if (/\b(?:can|hay|muon|de|se|co the)\b/.test(subject) ||
        (!qualified && /\b(?:khong|chua|dang)\b/.test(subject)))
        return;
    return { trigger, effect, subject: change[1] };
}
export function selectBranch(sentences, query) {
    if (!query)
        return;
    const rules = sentences.map(branch).filter((b) => !!b);
    if (!rules.length)
        return;
    const q = ' ' + canon(query) + ' ';
    const context = conditionContext(query);
    if (!context)
        return { examples: [], steps: [] };
    let denied = false;
    const matched = rules.filter(({ trigger }) => {
        if (/[()]/.test(trigger) || /\b(?:hoac|khong phai|khong dung la)\b/.test(canon(trigger))) {
            const state = conditionTruth(trigger, query);
            if (state === 'conflict')
                denied = true;
            return state === 'true';
        }
        if (/\b(?:khong phai|khong dung la|chua ro|chua biet|khong chac|chua chac|khong con|khong co|khong bi|chua du)\b/.test(q)) {
            const state = conditionTruth(trigger, query);
            if (state === 'conflict')
                denied = true;
            if (state !== 'unknown')
                return state === 'true';
            if (/\b(?:khong phai|khong dung la)\b/.test(q))
                return false;
        }
        const term = ' ' + canon(trigger) + ' ';
        let pos = q.indexOf(term);
        if (pos < 0) {
            // The object can be stated first, e.g. a selected batch followed by "bấm tạm dừng".
            const split = term.trim().match(/^(tam dung|huy|khoi phuc|het han|dong|ket thuc) (.{7,})$/);
            if (split) {
                // Match the object and its button in a single clause. A later
                // observation may itself refer to a negative state of another item.
                const object = split[2];
                const verb = split[1];
                const event = new RegExp('(?:^| )' +
                    object +
                    ' (?:dang [a-z0-9 ]{1,35} )?(?:thi )?(?:toi |minh )?(?:bam|nhan|chon) ' +
                    verb +
                    '$');
                const clauses = query.split(/[.!?;]/u).map(canon);
                if (clauses.some((s) => event.test(s) && !/\b(?:khong|chua|bo qua|thay vi|truoc khi|neu|hoac)\b/.test(s)) &&
                    clauses.filter((s) => (' ' + s + ' ').includes(' ' + verb + ' ')).length === 1)
                    pos = q.indexOf(' ' + verb + ' ');
            }
        }
        if (pos < 0)
            return false;
        if (/\b(?:chua|khong|cam|khong the|khong duoc|chua tung|thay vi|bo qua)$/.test(q.slice(0, pos))) {
            denied = true;
            return false;
        }
        return true;
    });
    if (denied)
        return { examples: [], steps: [] };
    if (matched.length !== 1 || /\b(?:hoac|ngoai tru|tru khi|thay vi|ngoai pham vi)\b/.test(context)) {
        if (rules.length > 1 || matched.length)
            return { examples: [], steps: [] };
        return;
    }
    const { trigger, effect, subject } = matched[0];
    const facts = /[()]/.test(trigger) ? establishedFacts(trigger, query) : [];
    const detail = facts.length ? ' ' + trigger + '. Đã xác định trên A01 — ' + facts.join(' và ') + '.' : '';
    const action = 'Thực hiện trên A01 trong điều kiện “' +
        trigger +
        '”. Kiểm tra ' +
        subject +
        ' trước và sau bước này, đối chiếu với B02.';
    return {
        steps: [action],
        examples: [
            {
                title: 'Kiểm tra ' + subject + ' khi ' + trigger,
                // In “các kiện chưa giao được giữ lại”, “chưa giao” qualifies
                // the items. The polarity comes from the predicate after them.
                type: observationType(/^(?:được|bị) /iu.test(effect.slice(subject.length).trim()) ? effect.slice(subject.length) : effect),
                given: 'Tạo hai bản ghi thử A01 và B02 cùng phạm vi, quyền và trạng thái ban đầu. Giữ B02 làm đối chứng.' +
                    detail,
                input: 'A01 — ' + trigger + '. B02 không thực hiện bước thử.',
                action,
                expected: effect + '.',
                fail: 'Trên A01, kết quả quan sát của ' + subject + ' không khớp với “' + effect + '”.',
            },
        ],
    };
}
