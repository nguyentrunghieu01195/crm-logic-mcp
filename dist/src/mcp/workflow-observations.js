// A narrated test may describe the state in the answer and the operation
// in the heading. Match both within one record before promoting a result.
import { compatibleTopic, externalPurpose } from './business-focus.js';
import { GENERIC_NON_DOMAIN_WORDS } from './domain-classifier.js';
import { canon } from './fact-catalog.js';
import { getQuestionAnswers } from './loader.js';
import { scenario } from './procedure-chain.js';
import { requestScope } from './requirements.js';
import { workflowObservation as observe } from './workflow-observation.js';
const byBank = new WeakMap();
function candidates() {
    const bank = getQuestionAnswers();
    let rows = byBank.get(bank);
    if (!rows) {
        rows = bank.filter(({ answerVi: text }) => text.length < 1500 &&
            !/[|…?]|\.\.\./u.test(text) &&
            /không cho |(?:hệ thống|màn hình|phần mềm) (?:không |chặn |dừng )|được .{2,12} vào nhóm |ít nhất một trong hai |chưa lưu/iu.test(text));
        byBank.set(bank, rows);
    }
    return rows;
}
// Aliases are search terms only. The test result always comes from the answer.
function terms(s) {
    return canon(s)
        .replace(/\b(?:thu|tra) (?:du |het )?tien\b|\bghi nhan thanh toan\b/g, 'thanh toan')
        .replace(/\b(?:xet|phe) duyet\b/g, 'duyet')
        .replace(/\bcap (?=duyet\b)/g, 'buoc ')
        .replace(/\b(?:dinh kem|lien ket)\b/g, 'gan')
        .replace(/\b(?:cua so|form)\b/g, 'bieu mau')
        .replace(/\b(?:chinh )?cot cu\b|\bcung (?:mot )?cot\b/g, 'cung cot')
        .replace(/\b(?:keo tha|tha)\b/g, 'keo')
        .replace(/\b(?:quen|khong|chua) (?:bam |nhan )?(?=cap nhat|luu)/g, 'chua ')
        .replace(/\b(?:go bo|bo) (?=ky |dot |phieu |don |ban ghi )/g, 'xoa ')
        .replace(/\b2\b/g, 'hai');
}
function pairs(q) {
    const w = q.split(' ');
    return new Set(w.slice(1).map((v, i) => w[i] + ' ' + v));
}
const has = (text, part) => (' ' + text + ' ').includes(' ' + part + ' ');
// Extract explicit prohibitions and scoped stops, then use the existing
// workflow compiler for observable results. A question alone proves neither.
function example(row, q) {
    const { questionVi: title, answerVi: body } = row;
    const given = 'Dùng dữ liệu thử trong phạm vi được cấp quyền. Ghi nhận trạng thái ban đầu.';
    const denial = body.match(/^([^,;.]{1,55} (?:đã|đang|bị) [^,;.]{3,70}) không cho (?:phép )?((?:xóa|hủy|sửa|gỡ|đổi)(?: trực tiếp)?)\./iu);
    if (denial) {
        const [, state, operation] = denial;
        const condition = terms(state).match(/\b(?:da|dang|bi) .+$/)?.[0];
        const subject = terms(state).split(/ (?:da|dang|bi) /)[0];
        const verb = terms(operation).split(' ')[0];
        if (!condition ||
            !has(q, condition) ||
            !has(q.replace(/\b(?:truc tiep|mot|cac) /g, ''), verb + ' ' + subject))
            return;
        return scenario('Kiểm tra giới hạn ' + operation, given, 'A01 — ' + state, ['Chọn A01 và thử ' + operation, 'Kiểm tra phản hồi và đối chiếu bản ghi với trạng thái ban đầu'], denial[0], 'Hệ thống cho phép ' + operation + ' A01 trong trạng thái trên', 'negative');
    }
    const stop = body.match(/(?:^|: )(?:nếu|khi) ([^,;.]{5,100}), ((?:màn hình|hệ thống|phần mềm) dừng [^,;.]{3,65})\./iu);
    if (stop) {
        const action = title.match(/^((?:Kéo|Chuyển|Di chuyển) .{3,100}?) (?:có|thì|sẽ) /u)?.[1];
        if (!action || !has(q, terms(action).split(' ')[0]))
            return;
        const objects = terms(action)
            .split(' ')
            .filter((w) => !GENERIC_NON_DOMAIN_WORDS.has(w));
        if (!objects.length || objects.some((w) => !has(q, w)))
            return;
        if (/\bcung\b/.test(terms(stop[1])) &&
            (!/\bcung (?:cot|mot trang thai|trang thai)\b/.test(q) || /\bkhac\b/.test(q)))
            return;
        return scenario('Kiểm tra ' + action, given, 'Bản ghi A01 — ' + stop[1], [action, 'Quan sát phản hồi trên A01'], stop[2], 'Hệ thống tiếp tục thao tác dù ' + stop[1], 'negative');
    }
    const item = observe(title, body, q);
    if (!item)
        return;
    const result = canon(item.expected);
    const blocked = item.expected.match(/chặn ([^,;.]{2,60} (?:đã|bị|đang) [^,;.]{2,45})(?:, dù ([^,;.]{3,65}))?\./iu);
    if (blocked) {
        const target = title.match(/(?:gắn|liên kết) (?:vào|với) (.{3,70}?) (?:mới |này )?được không/iu)?.[1];
        const state = terms(blocked[1]).match(/\b(?:da|dang|bi) .+$/)?.[0];
        if (!target ||
            !has(q, terms(target)) ||
            !state ||
            !has(q, state) ||
            !/\bgan\b/.test(q) ||
            !/\bgan\b/.test(terms(title)) ||
            /\b(?:khac nhau|khong trung|khong dung|sai)\b/.test(q))
            return;
        return {
            ...item,
            input: 'A01 — ' + blocked[1] + (blocked[2] ? ', ' + blocked[2] : '') + '. ' + item.input,
            action: 'Thử gắn A01 vào ' + target + '. Đối chiếu phản hồi khi hệ thống kiểm tra liên kết.',
        };
    }
    if (/\btu choi\b/.test(canon(item.input)) && /\btiep theo\b/.test(result)) {
        if (!/\btu choi\b/.test(q) ||
            !/\b(?:chuyen|tiep|sau)\b/.test(q) ||
            !/\b(?:duyet|phe duyet)\b/.test(q) ||
            ![...pairs(canon(row.moduleNameVi))].some((p) => has(q, p) && has(canon(body), p)))
            return;
        return item;
    }
    if (/\bvao nhom\b/.test(result) && /\bde trong\b/.test(canon(item.input))) {
        const field = canon(item.input).match(/\bco (.+?) de trong\b/)?.[1];
        if (!field || !(has(q, field + ' de trong') || has(q, 'de trong ' + field.split(' ')[0])))
            return;
        return item;
    }
    if (/\bchua luu\b/.test(result)) {
        const edit = title.match(/^(.{4,110}?) rồi đóng /iu)?.[1];
        if (!edit || ![...pairs(terms(edit))].some((p) => has(q, p)))
            return;
        if (!/\bdong bieu mau\b/.test(q) ||
            !/\bchua (?:luu|cap nhat)\b/.test(q) ||
            /\bda (?:luu|cap nhat)\b/.test(q))
            return;
        return {
            ...item,
            input: 'A01 — thay đổi chưa lưu. ' + edit + '.',
            action: 'Đóng biểu mẫu khi chưa lưu. Mở lại và đối chiếu với dữ liệu ban đầu.',
        };
    }
    const union = item.expected.match(/^Khi chọn (hai [^,]{2,50}), kết quả .+ ít nhất một trong hai /iu);
    if (union && has(q, terms(union[1])) && /\b(?:loc|chon|danh dau)\b/.test(q)) {
        const filter = title.match(/chọn (hai .{2,65}?) (?:ở|trong|trên|có) /iu)?.[1];
        if (!filter || !has(q, terms(filter)))
            return;
        const excluded = body.match(/(?:^|\. )([^.;]{3,90} đối chiếu với [^,;.]{2,50}, không trả [^.;]{3,65}\.)/u)?.[1];
        return {
            ...item,
            input: 'Chọn ' + filter + '. ' + item.input,
            expected: item.expected + (excluded ? ' ' + excluded : ''),
        };
    }
    return;
}
export function workflowObservation(query) {
    const q = terms(query);
    const scope = requestScope(query);
    if (externalPurpose(query) ||
        scope.version.length ||
        scope.platform.length ||
        scope.integration.length ||
        /\b(?:hoac|ngoai tru|tru khi|thay vi|khong phai|ngoai pham vi|bo qua|thieu quyen|khong co quyen|hang loat|phien ban|webhook|chua xac minh|(?:chua|khong) (?:bi )?tu choi|khong xoa|khong gan|khong keo|khong dong|khong de trong)\b/.test(q))
        return;
    if (/\b(?:roi|va|sau do|dong thoi|tiep tuc) (?:xoa|sua|gui|khoi phuc|huy|tao|duyet|them|sao chep|xuat|nhap|in|luu|cap nhat|dong bo)\b/.test(q))
        return;
    const requested = q.match(/\b(?:(?:da|chua|bi|dang) (?:huy|khoa|xoa|chot|duyet|thanh toan)|xoa|huy|khoi phuc|sua|gui|sao chep|nhan ban|dong bo|xuat tep|tao moi|gui lai|phe duyet)\b/g) ?? [];
    const keys = pairs(q);
    const matches = [];
    for (const row of candidates()) {
        const title = terms(row.questionVi);
        const anchors = [...pairs(title)].filter((k) => keys.has(k));
        if (!anchors.length || !compatibleTopic(q, title))
            continue;
        // A screen name and an object can be separated by narrative words.
        if (anchors.length < 2) {
            const nouns = new Set(title.split(' ').filter((w) => !GENERIC_NON_DOMAIN_WORDS.has(w) && has(q, w)));
            if (nouns.size < 2)
                continue;
        }
        const answer = terms(row.answerVi);
        if (/\b(?:chua xac minh|chua ro|co the|chua du can cu|tru khi|ngoai tru|tuy thuoc|ngoai le|hoac)\b/.test(answer))
            continue;
        if (requested.some((k) => !has(title + ' ' + answer, k)))
            continue;
        const support = [...pairs(answer)].filter((k) => keys.has(k));
        if (!support.length && !/\b(?:keo|chuyen|di chuyen)\b/.test(q))
            continue;
        const item = example(row, q);
        if (item)
            matches.push({ row, item, score: anchors.length + support.length });
    }
    matches.sort((a, b) => b.score - a.score);
    const best = matches[0];
    if (!best || (matches[1] && best.score < 1.3 * matches[1].score))
        return;
    const { row, item } = best;
    const steps = item.sequence ?? [item.action];
    return {
        type: 'qa_bank',
        referenceId: row.id,
        categoryVi: row.moduleNameVi,
        titleVi: row.questionVi,
        summaryVi: row.answerVi,
        score: 820,
        review: {
            scope: row.moduleNameVi,
            operation: item.title,
            status: 'ANSWER_FOUND',
            verified: false,
            missing: [],
            permissions: [],
            blockers: [],
            related: [],
            steps,
            profile: { kind: 'DOCUMENT', required: [item.given], steps, examples: [item] },
        },
    };
}
