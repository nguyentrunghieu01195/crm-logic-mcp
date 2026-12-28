import { formulaExperiments } from './formula-experiments.js';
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
    const qualifiers = q
        .replace(best.match, ' ')
        .replace(/\bdinh dang truong\b/g, ' ')
        .replace(/\bnhung (?=quyen|rang buoc|dieu kien)/g, '');
    if (/\b(?:da|chua|dang|ngoai|khong the|khong duoc|khi nao|nhung|trong khi|ngoai le|tung phan)\b/.test(qualifiers))
        return;
    let candidates = matches.filter((r) => r.match === best.match);
    const named = candidates.filter((r) => q.includes(r.module));
    if (named.length)
        candidates = named;
    // An explicitly named entity takes precedence over text embedded in the
    // operation or module. Never infer an unlisted object from a shared verb.
    const objects = [...raw.matchAll(/(?:đối tượng|doi tuong)\s*[“"‘']([^“”"‘’']{1,100})[”"’']/giu)];
    if (!validation && objects.length) {
        const explicit = candidates.filter((r) => objects.every((m) => canon(m[1]) === canon(r.entity)));
        if (!explicit.length) {
            onAmbiguity?.('Chưa xác định được quy tắc cho đối tượng đã nêu. Bạn muốn kiểm tra đối tượng nào của thao tác “' +
                best.action +
                '”?');
            return;
        }
        candidates = explicit;
    }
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
    // When identical actions share the same permission policy, prefer the owning module to its global mirror.
    if (candidates.length > 1 && new Set(candidates.map((r) => r.summary)).size === 1) {
        const local = candidates.filter((r) => !r.module.includes('quyen truy cap thao tac theo phan he'));
        if (local.length)
            candidates = local;
    }
    // Empty inventory stubs provide no policy. Only discard a stub when the same
    // module, entity and action also have an actual set of prerequisites.
    if (!validation && candidates.length > 1) {
        const populated = candidates.filter((c) => c.summary.trim());
        candidates = candidates.filter((c) => c.summary.trim() || !populated.some((r) => r.moduleId === c.moduleId && r.entity === c.entity));
    }
    const ambiguous = new Set(candidates.map((r) => r.entity + '|' + r.summary)).size > 1;
    if (ambiguous) {
        // Distinct permission policies for the same action cannot be collapsed
        // into one set of prerequisites without a platform or subject.
        const first = candidates[0];
        if (!validation &&
            q.includes(first.module) &&
            candidates.every((r) => r.moduleId === first.moduleId && r.entity === first.entity)) {
            const records = getPermissionRulesByModule(first.moduleId);
            const policies = candidates.map((c) => records.find((r) => r.id === c.id));
            const labels = policies.map((r) => r?.requiredSystemPermissionsVi ?? []);
            // Only a full, unique permission label outside the module and action
            // can select a policy. A channel mentioned in the module is not a choice.
            if (labels.every((group) => group.length === 1) && new Set(labels.flat()).size === policies.length) {
                const rest = qualifiers.replace(first.module, ' ');
                const requested = policies.filter((r) => r?.requiredSystemPermissionsVi.some((s) => rest.includes(alias(tokens(s)))));
                if (requested.length === 1 && !/\b(?:khong|thieu|tru|thay vi|neu|chi co|hoac)\b/.test(rest))
                    return permissionHit(requested[0]);
                const alternatives = labels
                    .flat()
                    .map((label) => '“' + label + '”')
                    .join(' hay ');
                onAmbiguity?.('Có nhiều quy tắc cho thao tác “' + first.action + '”. Bạn muốn kiểm tra quyền ' + alternatives + '?');
                return;
            }
        }
        onAmbiguity?.('Có nhiều quy tắc cho thao tác “' +
            best.action +
            '”. Bạn đang thực hiện trên đối tượng nào, ở phân hệ và kênh nào?');
        return;
    }
    for (const item of candidates) {
        if (validation) {
            const hit = validationHit(item);
            if (hit)
                return hit;
            continue;
        }
        const hit = permissionHit(item);
        if (hit)
            return hit;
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
// For explicit testing requests, translate action synonyms into the catalog
// vocabulary. Resolve only a single policy. Do not remove state qualifiers.
export function experimentCatalog(raw) {
    const text = canon(raw.replace(/(?:trường|truong|cột|cot|field)\s*[“"‘'][^“”"‘’']{1,95}[”"’']/giu, 'trường')).replace(/\bdinh dang truong\b/g, 'truong');
    if (externalPurpose(raw) ||
        /\b(?:api|mobile|web|ios|android|v\d+|phien ban|hang loat|tich hop khac|ngoai tru|ngoai pham vi|khong phai|chua duyet|da huy|da xoa|da chot|nhung|ngoai le|cua nguoi khac|sau khi|truoc khi|roi|dong thoi)\b/.test(text))
        return;
    if (/\b(?:co quyen|da|chua|dang|duoc chua|chi co|khong co|thieu quyen|ngoai|nen|khi co|trang thai|bi khoa)\b/.test(text))
        return;
    const field = /\b(?:truong|cot|dinh dang|kiem tra du lieu|rang buoc|validation|du lieu dau vao)\b/.test(text);
    const permission = /\b(?:quyen|phan quyen|cap phep)\b/.test(text);
    if (!field && !permission)
        return;
    const validation = field && !permission;
    const normalized = alias(tokens(raw)).replace(/\bcap nhat\b/g, 'sua');
    const alternatives = new Map();
    for (const record of entries(validation)) {
        const key = record.match.replace(/\bcap nhat\b/g, 'sua');
        if (!normalized.includes(key))
            continue;
        // Do not use a short verb plus a field in place of a business object.
        if (key.trim().length < 6)
            continue;
        const scoped = normalized.includes(record.module);
        if (!scoped && key.trim().split(' ').length < 3 && !normalized.includes(tokens(record.entity)))
            continue;
        const query = (validation ? 'kiểm tra dữ liệu ' : 'quyền ') +
            record.action +
            ' ' +
            record.entity +
            (scoped ? ' ' + record.module : '');
        const hit = catalogHit(query);
        if (hit?.referenceId === record.id)
            alternatives.set(record.id, hit);
    }
    const entriesFound = [...alternatives.values()];
    const named = entriesFound.filter((h) => normalized.includes(tokens(h.categoryVi)));
    const choices = named.length ? named : entriesFound;
    return choices.length === 1 ? choices[0] : undefined;
}
// Only compile the exact formula that the request identifies. Do not
// substitute an arithmetic example for an eligibility or filtering question.
export function formulaEvidence(raw) {
    const q = tokens(raw);
    if (externalPurpose(raw) ||
        !/(?:cong thuc|tinh ty le|phep tinh|cach tinh|tinh ti le)/.test(q) ||
        /\b(?:api|mobile|v\d+|neu|khi|tru khi|theo ngay|bang 0|bang khong|lam tron|so sanh|khong co|truoc|sau khi|ngoai tru|bao nhieu|bo qua|gia su|\d+)\b/.test(q))
        return;
    const found = [];
    for (const entry of getBusinessRulesIndex()) {
        if (entry.category !== 'calculation')
            continue;
        const record = getBusinessRulesByModule(entry.moduleId).find((r) => r.id === entry.id);
        if (!record)
            continue;
        for (const expression of record.formulaVi) {
            const name = expression.split(' = ')[0];
            if (!q.includes(tokens(name)))
                continue;
            const qualifiers = [record.moduleNameVi, record.entityVi, record.titleVi.split(':')[0]];
            if (!qualifiers.some((s) => canon(s).length >= 4 && q.includes(tokens(s))))
                continue;
            const examples = formulaExperiments(expression);
            if (!examples.length)
                continue;
            found.push(fromRecord('quy_tac_nghiep_vu', record.id, record.titleVi, record.moduleNameVi, [expression, ...record.rulesVi, ...record.notesVi].join(' '), {
                scope: record.entityVi,
                operation: 'Đối soát ' + name,
                profile: {
                    kind: 'DATA_SOURCE',
                    formulas: [expression],
                    data: examples[0].input,
                    examples,
                    steps: [
                        'Kiểm tra phạm vi và dữ liệu đầu vào của ' + name + '.',
                        'Đối chiếu phép tính ' + expression,
                    ],
                },
            }));
        }
    }
    return found.length === 1 ? found[0] : undefined;
}
// Only promote an exact named operation inside the already scoped results.
// Opening and deleting a record may refer to the same entity but require different rights.
export function accessOperation(query, hits) {
    const q = tokens(query)
        .replace(/\bvao xem\b/g, 'mo')
        .replace(/\bdang (?=(?:ra|kiem tra|doi chieu) (?:phan )?quyen\b)/g, '');
    if (!q.includes(' quyen ') ||
        /\b(?:chua|da|dang|tru khi|ngoai tru|khong the|tu choi|so sanh|roi|sau khi|truoc khi|nhung|neu|api|mobile)\b/.test(q))
        return;
    const matches = hits.filter((h) => {
        if (h.type !== 'qa_bank')
            return false;
        const phrase = h.summaryVi.match(/^Để ((?:mở|xem|sửa|xóa|tạo|duyệt|khôi phục|cập nhật) [\p{L}\d /]{3,75}), kiểm tra quyền [“"]/u)?.[1];
        if (!phrase || !q.includes(tokens(phrase)))
            return false;
        return !/\b(?:xoa|sua|cap nhat|mo|xem|duyet|them|tao|huy|khoi phuc|sao chep)\b/.test(q.replace(tokens(phrase), ' '));
    });
    return matches.length === 1 ? matches[0] : undefined;
}
function validationHit(item) {
    const r = getBusinessRulesByModule(item.moduleId).find((x) => x.id === item.id);
    if (!r?.rulesVi.length)
        return;
    return fromRecord('quy_tac_nghiep_vu', r.id, r.titleVi, r.moduleNameVi, [item.action + '.', ...r.rulesVi, ...r.blockedWhenVi, ...r.notesVi].join(' '), {
        scope: r.entityVi,
        operation: item.action,
        validation: r.rulesVi,
        blockers: r.blockedWhenVi,
        steps: r.rulesVi.map((s) => 'Kiểm tra ' + s),
    });
}
// Quoted field names can themselves contain an operation or the word "permission".
// Match them against the field list only, never against the user's intended action.
export function namedFieldEvidence(raw) {
    const fields = [];
    const body = raw.replace(/(?:trường|truong|cột|cot|ô|field)\s*[“"‘']([^“”"‘’']{1,95})[”"’']/giu, (_, name) => {
        fields.push(canon(name));
        return ' ';
    });
    if (!fields.length || externalPurpose(raw))
        return;
    const normalize = (text) => alias(text).replace(/\bcap nhat\b/g, 'sua');
    // Only remove aspect markers attached to the tester's activity. State
    // markers elsewhere, e.g. a pending approval, still require contextual evidence.
    const q = normalize(tokens(body))
        .replace(/\bdinh dang\b/g, ' ')
        .replace(/\bchuyen vien\b/g, 'nhan vien')
        .replace(/\bdang (?=(?:thu|kiem thu|kiem tra|doi chieu|ra soat)\b)/g, '');
    if (/\b(?:web|mobile|api|ios|android|v\d+|phien ban|hang loat|so sanh|ngoai tru|khong phai|nhung|sau khi|truoc khi|cua nguoi khac|dong thoi|ngoai pham vi|neu|roi|bi khoa)\b/.test(q))
        return;
    const operations = entries(true).filter((r) => {
        const key = normalize(r.match);
        if (!q.includes(key))
            return false;
        const entity = tokens(r.entity);
        const rest = q.replace(key, ' ').replace(normalize(r.module), ' ');
        if (!key.includes(entity) && !rest.includes(entity) && key.trim().split(' ').length < 3)
            return false;
        return !/\b(?:da|chua|dang|quyen|xoa|huy|khoi phuc|duyet|sua|tao moi|dong bo|hoac|chuyen|khong duoc)\b/.test(rest);
    });
    const scoped = operations.filter((r) => q.includes(normalize(r.module)));
    const available = scoped.length ? scoped : operations;
    // Resolve the complete operation before inspecting the field. A shared
    // column cannot make an operation on a shorter entity name a valid fallback.
    const specific = available.filter((r) => {
        const key = normalize(r.match);
        return !available.some((other) => {
            const longer = normalize(other.match);
            return other.moduleId === r.moduleId && longer !== key && longer.includes(key);
        });
    });
    const unique = new Map();
    for (const item of specific) {
        const rule = getBusinessRulesByModule(item.moduleId).find((x) => x.id === item.id);
        if (!rule?.rulesVi.some((s) => fields.includes(canon(s.match(/^Trường "([^"]+)"/u)?.[1] ?? ''))))
            continue;
        // Keep the original citation for exact duplicate records, including all
        // conditions and notes in the comparison. Similar summaries are insufficient.
        const { id, ...policy } = rule;
        const key = JSON.stringify(policy);
        if (!unique.has(key))
            unique.set(key, item);
    }
    return unique.size === 1 ? validationHit(unique.values().next().value) : undefined;
}
function permissionHit(item) {
    const r = getPermissionRulesByModule(item.moduleId).find((x) => x.id === item.id);
    if (!r)
        return;
    const required = [...r.mustSatisfyAllVi, ...r.stateConditionsVi];
    const choices = r.satisfyAnyOfVi;
    const permissions = r.requiredSystemPermissionsVi;
    if (![...required, ...choices, ...permissions, ...r.blockedWhenVi].length)
        return;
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
// A bare verb is not an entity. Only accept a complete module name and
// exactly one action with no extra business conditions for this short form.
export function modulePermission(raw) {
    const q = alias(tokens(raw));
    if (!q.includes(' quyen ') || externalPurpose(raw))
        return;
    const choices = getPermissionRulesIndex().filter((r) => {
        const verb = alias(tokens(r.actionVi));
        if (verb.trim().includes(' '))
            return false;
        const module = tokens(r.moduleNameVi);
        if (!q.includes(module))
            return false;
        const rest = q.replace(module, ' ');
        if (!rest.includes(verb))
            return false;
        return !rest
            .replace(verb, ' ')
            // Only neutral test actors and instructions are incidental. Preserve
            // any unrecognized words, including state, ownership and a second verb.
            .replace(/\b(?:nhom kiem thu|tu van trien khai|xac nhan|doi chieu|tach rieng|kiem soat|kiem thu)\b/g, ' ')
            .replace(/\b(?:(?:mot|hai|ba|cac|\d+) )?(?:nhan vien|nguoi dung|tai khoan)(?: thu)?\b/g, ' ')
            .replace(/\b(?:kiem tra|phan he|phan quyen|quyen|dieu kien|thao tac|trong|ve|de|cho|luc|khi|can|tai|o|voi|cua|giua|rieng|buoc|viec|thu)\b/g, '')
            .trim();
    });
    return choices.length === 1 ? permissionHit(choices[0]) : undefined;
}
// Search access statements separately when surrounding context displaced the
// exact operation from the top results. Retain ambiguity instead of guessing.
const accessIndex = new WeakMap();
export function explicitPermissionScope(query) {
    const q = tokens(query);
    return entries(false).some((r) => q.includes(r.module) && q.includes(r.match));
}
export function documentedAccess(query) {
    const q = tokens(query);
    if (!q.includes(' quyen ') ||
        externalPurpose(query) ||
        /\b(?:ngoai|khong co|mat quyen|khong duoc|tu dong|sau do|co du|chi can|khong phai|thay vi|hang loat|nhieu|tich hop|tren web|v\d+)\b/.test(q))
        return;
    const bank = getQuestionAnswers();
    let hits = accessIndex.get(bank);
    if (!hits) {
        hits = bank.filter((r) => /^Để [^,]+, kiểm tra quyền [“"]/.test(r.answerVi)).map((r) => documentHit(r.id));
        accessIndex.set(bank, hits);
    }
    return accessOperation(query, hits);
}
