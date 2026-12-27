// A long story often retrieves a general article beside the operation. Keep
// just one supporting article only when its title and result independently
// match. Apply the normal domain and completeness checks after this step.
import { canon, qaById } from './fact-catalog.js';
import { getCorpusVocabulary } from './domain-classifier.js';
import { externalPurpose } from './business-focus.js';
import { processFact } from './procedure-facts.js';
import { workflowObservation } from './workflow-observation.js';
function pairs(s) {
    const words = canon(s).split(' ');
    return new Set(words.slice(1).map((word, i) => words[i] + ' ' + word));
}
const actions = [
    /\b(?:keo|di chuyen|chuyen)\b/,
    /\b(?:xoa|go bo)\b/,
    /\b(?:khoi phuc|phuc hoi)\b/,
    /\b(?:huy|huy bo)\b/,
    /\b(?:sao chep|nhan ban)\b/,
    /\b(?:gui lai|phat lai)\b/,
    /\b(?:phe duyet|duyet)\b/,
    /\b(?:nhap tep|nhap tu tep|import)\b/,
    /\b(?:xuat tep|xuat du lieu|export)\b/,
];
// Score each document once. A process may describe several actions, but all
// explicit operations still need supporting evidence in the same source.
export function focusedProcedure(query, hits) {
    const q = canon(query);
    if (!hits.length ||
        externalPurpose(query) ||
        /\b(?:api|web|mobile|ios|android|phien ban|v\d+|hoac|ngoai tru|ngoai le|khong phai|so sanh|tru khi|thay vi|dong thoi|khong co quyen|thieu quyen|duoc phep|chi can|webhook)\b/.test(q))
        return;
    const terms = pairs(query), freq = getCorpusVocabulary().bigramDf;
    const matches = [];
    const extra = q.match(/\b(?:xoa|huy|khoi phuc|tu choi|gui lai|thay the|nhan ban|tao moi|hang loat|phe duyet|sao chep|nhap tep|xuat tep)\b/g) ?? [];
    for (const [i, hit] of hits.entries()) {
        if (hit.type !== 'qa_bank' || hit.review || hit.score < 95)
            continue;
        const doc = qaById(hit.referenceId);
        if (!doc || doc.answerVi !== hit.summaryVi)
            continue;
        const title = canon(doc.questionVi), answer = canon(doc.answerVi), source = ' ' + title + ' ' + answer + ' ';
        const heading = pairs(title), body = pairs(answer);
        const shared = [...terms].filter((k) => heading.has(k) || body.has(k));
        if (shared.length < 4)
            continue;
        const anchors = shared.filter((k) => heading.has(k));
        const support = shared.filter((k) => body.has(k));
        if (anchors.length < 2 || !support.length)
            continue;
        const rare = (keys, n) => keys.filter((k) => (freq.get(k) ?? Infinity) < n).length;
        const verb = title.split(' ').slice(0, 2).join(' ');
        const simple = hit.score >= 100 &&
            !/\b(?:hang loat|roi|sau do|quyen)\b/.test(q) &&
            rare(anchors, 200) >= (i || hit.relatedOnly ? 3 : 2) &&
            rare(support, 350) > 0 &&
            !actions.some((re) => (re.test(q) && !re.test(source)) || (re.test(verb) && !re.test(q))) &&
            workflowObservation(doc.questionVi, doc.answerVi, query);
        if (!simple) {
            const specific = rare(anchors, 250);
            if (!specific || (specific === 1 && rare(support, 100) < 3))
                continue;
            if (/\b(?:bo qua|khong can|nhung van)\b/.test(q) || extra.some((a) => !source.includes(' ' + a + ' ')))
                continue;
            if (!processFact(doc.questionVi, doc.answerVi, query))
                continue;
        }
        const weight = shared.reduce((sum, k) => sum + Math.log(1 + 1000 / (freq.get(k) ?? 1000)), 0);
        matches.push({ hit, weight });
    }
    matches.sort((a, b) => b.weight - a.weight);
    const best = matches[0];
    if (!best || best.weight < 10 || (matches[1] && best.weight < 1.3 * matches[1].weight))
        return;
    return { ...best.hit, relatedOnly: false };
}
