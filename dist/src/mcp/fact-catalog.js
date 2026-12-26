// Resolve structured records before using a prose preview. No question IDs or fixtures are consulted.
import { getPermissionRulesIndex, getPermissionRulesByModule, getBusinessRulesIndex, getBusinessRulesByModule, getLifecycles, getQuestionAnswers, } from './loader.js';
import { fold, externalPurpose } from './business-focus.js';
export const canon = (s) => fold(s)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const tokens = (s) => ' ' + canon(s) + ' ';
const alias = (s) => s.replace(/\bthem moi\b/g, 'tao moi').replace(/\bchinh sua\b/g, 'sua');
const maps = new WeakMap();
function entries(validation) {
    const index = validation ? getBusinessRulesIndex() : getPermissionRulesIndex();
    let list = maps.get(index);
    if (!list) {
        list = index
            .flatMap((r) => {
            if ('category' in r && r.category !== 'validation')
                return [];
            const action = 'actionVi' in r ? r.actionVi : r.titleVi.replace(/^[^:]+:\s*/, '').replace(/\s*\([^()]+\)$/, '');
            return [
                {
                    id: r.id,
                    moduleId: r.moduleId,
                    action,
                    match: alias(tokens(action)),
                    entity: r.entityVi,
                    module: tokens(r.moduleNameVi),
                    summary: r.summaryVi,
                },
            ];
        })
            .filter((r) => r.match.trim().includes(' '))
            .sort((a, b) => b.match.length - a.match.length);
        maps.set(index, list);
    }
    return list;
}
function fromRecord(type, id, titleVi, categoryVi, summaryVi, meta) {
    return {
        type,
        score: 920,
        referenceId: id,
        titleVi,
        categoryVi,
        summaryVi,
        review: {
            verified: false,
            scope: categoryVi,
            steps: [],
            permissions: [],
            blockers: [],
            related: [],
            missing: [],
            status: 'ANSWER_FOUND',
            ...meta,
        },
    };
}
export function catalogHit(raw, onAmbiguity) {
    const q = alias(tokens(raw));
    if (externalPurpose(raw) || /\b(?:khong phai|ngoai tru|so sanh|thay vi|khac gi|ngoai pham vi)\b/.test(q))
        return;
    if (/\b(?:vong doi|lifecycle|cac trang thai|luong trang thai)\b/.test(q)) {
        const list = getLifecycles().filter((r) => q.includes(tokens(r.entityNameVi)));
        if (list.length === 1) {
            const r = list[0];
            return fromRecord('lifecycle', r.id, 'Vòng đời ' + r.entityNameVi, r.moduleNameVi, [
                r.entityNameVi + ' có các trạng thái ' + r.statesVi.join(', ') + '.',
                ...r.transitionsVi,
                ...r.blockedWhenVi,
            ].join(' '), {
                scope: r.entityNameVi,
                states: r.statesVi,
                transitions: r.transitionsVi,
                blockers: r.blockedWhenVi,
                steps: r.transitionsVi,
            });
        }
    }
    const validation = /\b(?:validation|rang buoc du lieu|kiem tra du lieu|dinh dang truong)\b/.test(q);
    if (/cua nguoi khac|trong getfly|quyen he thong nao/.test(q))
        return;
    if (!validation && !/\b(?:quyen|phan quyen|duoc phep)\b/.test(q))
        return;
    const matches = entries(validation).filter((r) => q.includes(r.match));
    const best = matches[0];
    if (!best || matches.some((r) => !best.match.includes(r.match)))
        return;
    // State qualifiers outside the matched action require contextual retrieval.
    // Inside a label they can be part of the entity or an accented verb.
    const qualifiers = q.replace(best.match, ' ');
    if (/\b(?:da|chua|dang|ngoai|khong the|khong duoc|khi nao|nhung|trong khi|ngoai le|tung phan)\b/.test(qualifiers))
        return;
    let candidates = matches.filter((r) => r.match === best.match);
    const named = candidates.filter((r) => q.includes(r.module));
    if (named.length)
        candidates = named;
    const specific = candidates.filter((r) => qualifiers.includes(tokens(r.entity)));
    if (specific.length)
        candidates = specific;
    if (candidates.length > 1) {
        const scoped = candidates.filter((r) => q.includes(tokens(r.entity)));
        if (scoped.length) {
            const longest = Math.max(...scoped.map((r) => canon(r.entity).length));
            candidates = scoped.filter((r) => canon(r.entity).length === longest);
        }
    }
    const ambiguous = new Set(candidates.map((r) => r.entity + '|' + r.summary)).size > 1;
    if (ambiguous) {
        // Distinct permission policies for the same action cannot be collapsed
        // into one set of prerequisites without a platform or subject.
        onAmbiguity?.('Có nhiều quy tắc cho thao tác “' +
            best.action +
            '”. Bạn đang thực hiện trên đối tượng nào, ở phân hệ và kênh nào?');
        return;
    }
    for (const item of candidates) {
        if (validation) {
            const r = getBusinessRulesByModule(item.moduleId).find((x) => x.id === item.id);
            if (!r?.rulesVi.length)
                continue;
            return fromRecord('quy_tac_nghiep_vu', r.id, r.titleVi, r.moduleNameVi, [item.action + '.', ...r.rulesVi, ...r.blockedWhenVi, ...r.notesVi].join(' '), {
                scope: r.entityVi,
                operation: item.action,
                validation: r.rulesVi,
                blockers: r.blockedWhenVi,
                steps: r.rulesVi.map((s) => 'Kiểm tra ' + s),
            });
        }
        const r = getPermissionRulesByModule(item.moduleId).find((x) => x.id === item.id);
        if (!r)
            continue;
        const required = [...r.mustSatisfyAllVi, ...r.stateConditionsVi];
        const choices = r.satisfyAnyOfVi;
        const permissions = r.requiredSystemPermissionsVi;
        if (![...required, ...choices, ...permissions, ...r.blockedWhenVi].length)
            continue;
        const clauses = [
            ...new Set([
                ...required,
                ...permissions.filter((p) => !required.some((t) => t.includes(p))),
                ...(choices.length ? ['Cần một trong các điều kiện sau — ' + choices.join(' hoặc ')] : []),
                ...r.blockedWhenVi.map((t) => 'Chặn khi ' + t),
                ...r.notesVi,
            ]),
        ];
        return fromRecord('phan_quyen', r.id, r.titleVi, r.moduleNameVi, 'Khi ' + r.actionVi + ', đối chiếu các điều kiện sau. ' + clauses.join('. '), {
            scope: r.entityVi,
            operation: r.actionVi,
            permissions,
            required,
            choices,
            blockers: r.blockedWhenVi,
            steps: clauses.map((s) => 'Kiểm tra ' + s),
        });
    }
    return undefined;
}
const index = new WeakMap();
export function qaById(id) {
    const qa = getQuestionAnswers();
    let lookup = index.get(qa);
    if (!lookup) {
        lookup = new Map(qa.map((r) => [r.id, r]));
        index.set(qa, lookup);
    }
    return lookup.get(id);
}
// Cross-cutting facets. Require the action AND its subject. A request for another channel
// or operation must not inherit a rule just because the module is the same.
export function topicEvidence(query) {
    const q = canon(query);
    const task = /\bcong viec\b/.test(q);
    const edit = /\b(?:sua|cap nhat|chuyen ve|go bo)\b/.test(q);
    const assignee = /\b(?:nguoi (?:lam|thuc hien|nhan viec)|chua giao)\b/.test(q);
    if (/\b(?:excel|webhook|sdk|import|xuat du lieu|api|mobile)\b/.test(q))
        return;
    if (task &&
        assignee &&
        !/\b(?:bo theo doi|quyen xoa|thong bao|tu dong hoa|loc|bao cao|da hoan thanh)\b/.test(q)) {
        if (/ap dung mau/.test(q) && /bo trong|chua co|khong chon/.test(q))
            return 'vi-9533';
        if (/mau quy trinh|viec con|nguoi thuc hien chung|viec cha/.test(q))
            return;
        if (edit && /chua giao|go|khong co/.test(q))
            return 'vi-9516';
        if (!edit && /\b(?:tao|them|khong chon|khong co|chua giao|bo trong|bat buoc|de trong)\b/.test(q))
            return 'vi-9515';
    }
    if (/\bnguoi giao\b/.test(q) && assignee && !/binh luan|xoa|sua|quyen|phe duyet/.test(q))
        return 'vi-10075';
    if (/\bgoogle sheets?\b/.test(q) &&
        /\b(?:co hoi|chien dich|khach hang trung|trung email|v1.*v2|v2.*v1|ban cu.*v2|luong dong bo)\b/.test(q) &&
        !/\b(?:lich su|dinh dang|dong doc|loi xac thuc)\b/.test(q))
        return 'vi-10076';
    if (/\bkiotviet\b/.test(q) && !/\b(?:salon|tra hang|hang tra|huy|ton kho|thanh toan)\b/.test(q)) {
        if (/gioi han.*gian hang/.test(q))
            return 'vi-656';
        if (/loi dong bo|chua thay don|khong thay don|kha nang tich hop|ket noi duoc gi/.test(q))
            return 'vi-1321';
    }
    if (/du lieu nhay cam/.test(q) && !/hop dong|nhan su|xuat|tai xuong/.test(q))
        return 'vi-4700';
    if (/trung/.test(q) &&
        /khach/.test(q) &&
        !/\b(?:google|zalo|kiot|autofly|form|ma|nhap|chien dich|misa|shopee|don|xoa|san pham)\b/.test(q) &&
        /cau hinh|cai dat|cho phep|dong bo/.test(q))
        return 'vi-030';
    if (/google sheets?/.test(q) && /luong|nghiem thu|\buat\b/.test(q))
        return 'vi-10076';
    if (edit &&
        !/chay mau|mau chi|quy trinh/.test(q) &&
        /khach hang/.test(q) &&
        /quyen|thong tin khach hang|ho so khach hang/.test(q) &&
        !/\b(?:xoa|nguoi xem|nguon khach|cap bac|nhom khach|tu dong|autofly|trung|lien he)\b/.test(q))
        return 'vi-025';
    if (/\b(?:so du quy|ton quy)\b/.test(q) && /lech|chenh/.test(q))
        return 'vi-9501';
    return undefined;
}
// A reference is usable only while its document exists in the current snapshot.
export function documentHit(id, meta = {}) {
    const row = qaById(id);
    if (!row)
        return;
    return fromRecord('qa_bank', id, row.questionVi, row.moduleNameVi, row.answerVi, meta);
}
// Score action, scope and state jointly, including aliases in the source snapshot.
// Used only when several distinct facets can be identified. A single shared noun is insufficient.
const concepts = [
    /\b(?:nhan (?:duoc )?(?:cong )?viec|duoc giao viec)\b/,
    /\bdu an\b/,
    /\b(?:khoa|mo khoa)\b/,
    /\b(?:nhap|tai len|tep)\b/,
    /\b(?:ma (?:khach hang |khach )?(?:bi )?trung|trung ma)\b/,
    /\bkhach\b/,
    /\b(?:xoa|khong thay|chang ra|tim khong)\b/,
    /\b(?:keo|xep|doi vi tri|thu tu)\b/,
    /\bthe\b/,
    /\bcot\b/,
    /\b(?:doi buoc|sang buoc|qua buoc|cot khac)\b/,
    /\b(?:khong|bo qua|chua) (?:tim duoc |chon )(?:ho so )?khach\b/,
    /\bqua (?:tang|rieng)\b/,
    /\bnhom khach\b/,
    /\b(?:sao chep|nhan ban)\b/,
    /\b(?:automation|tu dong hoa)\b/,
    /\bquyen\b/,
    /\bxem\b/,
    /\b(?:cau hinh|thiet lap|tham so)\b/,
    /\b(?:doi|chuyen|thay doi) (?:nguoi )?phu trach\b/,
    /\bchien dich\b/,
    /\bco hoi\b/,
    /\bchuyen\b/,
];
const facets = new WeakMap();
const bits = (s) => concepts.reduce((n, re, i) => (re.test(s) ? n | (1 << i) : n), 0);
function size(n) {
    let v = 0;
    while (n) {
        n &= n - 1;
        v++;
    }
    return v;
}
export function facetMatch(query) {
    const q = canon(query);
    if (/\b(?:api|excel|webhook|google|kiotviet|tich hop|hoa don|don hang|thanh toan|bao cao|phieu|tu dong tao)\b/.test(q))
        return;
    if (/\b(?:cau hinh|thiet lap|tham so|cai dat)\b/.test(q) &&
        /\b(?:o dau|cho nao|muc nao|nam trong|thiet lap nao|vi tri)\b/.test(q)) {
        const menu = getQuestionAnswers().filter((r) => {
            if (!r.answerVi.includes('→'))
                return false;
            const field = r.questionVi.match(/[“"]([^”"]+)[”"]/u)?.[1];
            const key = field ? canon(field.replace(/\s*\([^()]*\)$/, '')) : '';
            return key.length >= 6 && tokens(q).includes(' ' + key + ' ');
        });
        if (menu.length === 1)
            return menu[0].id;
    }
    const mask = bits(q);
    const min = size(mask);
    if (min < 3)
        return;
    const qa = getQuestionAnswers();
    let data = facets.get(qa);
    if (!data) {
        data = qa.map((r) => ({
            id: r.id,
            main: bits(canon(r.questionVi)),
            bits: bits(canon([r.questionVi, ...(r.alternativeQuestionsVi ?? []), r.answerVi].join(' '))),
        }));
        facets.set(qa, data);
    }
    let best = 0, id;
    for (const row of data) {
        const common = size(row.bits & mask);
        if (common < Math.max(2, min - 1) || common / min < 0.75 || size(row.main & mask) < 2)
            continue;
        const score = common * 5 + size(row.main & mask) * 3 - size(row.bits & ~mask);
        if (score > best) {
            best = score;
            id = row.id;
        }
        else if (score === best)
            id = undefined;
    }
    return id;
}
